import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
const STORE_PATH = path.join(DATA_DIR, 'lms-store.json');

function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    fs.writeFileSync(
      STORE_PATH,
      JSON.stringify({ users: [], classrooms: [], tests: [], submissions: [] }, null, 2)
    );
  }
}

function readStore() {
  ensureStore();
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      classrooms: Array.isArray(parsed.classrooms) ? parsed.classrooms : [],
      tests: Array.isArray(parsed.tests) ? parsed.tests : [],
      submissions: Array.isArray(parsed.submissions) ? parsed.submissions : []
    };
  } catch {
    return { users: [], classrooms: [], tests: [], submissions: [] };
  }
}

function writeStore(store) {
  ensureStore();
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2));
}

function generateClassCode(existingCodes) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  do {
    let suffix = '';
    for (let i = 0; i < 6; i++) {
      suffix += chars[Math.floor(Math.random() * chars.length)];
    }
    code = `CLS-${suffix}`;
  } while (existingCodes.has(code));
  return code;
}

function hashPassword(pw) {
  return crypto.createHash('sha256').update(String(pw)).digest('hex');
}

function computeTestStatus(test) {
  if (test.isClosed) return 'closed';
  const now = Date.now();
  if (test.scheduledStart) {
    const startMs = new Date(test.scheduledStart).getTime();
    if (!Number.isNaN(startMs) && now < startMs) return 'upcoming';
  }
  if (test.scheduledEnd) {
    const endMs = new Date(test.scheduledEnd).getTime();
    if (!Number.isNaN(endMs) && now > endMs) return 'closed';
  }
  return 'open';
}

export function registerLmsRoutes(app) {
  // Register or Login Teacher / Student scoped to an Organisation
  app.post('/api/lms/auth', (req, res) => {
    const {
      mode = 'login',
      orgToken,
      orgName,
      role,
      username,
      password,
      fullName
    } = req.body || {};

    if (!orgToken || !['teacher', 'student'].includes(role) || !username || !password) {
      return res.status(400).json({ success: false, error: 'Organisation, role, username, and password are required.' });
    }

    const cleanUser = String(username).trim().toLowerCase();
    const store = readStore();
    const existing = store.users.find(
      (u) => u.orgToken === orgToken && u.role === role && u.username === cleanUser
    );

    if (mode === 'register') {
      if (existing) {
        return res.status(409).json({ success: false, error: `A ${role} with username "${cleanUser}" already exists in this organisation.` });
      }
      const user = {
        id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        orgToken,
        orgName: orgName || orgToken,
        role,
        username: cleanUser,
        fullName: (fullName || cleanUser).trim(),
        passwordHash: hashPassword(password),
        createdAt: new Date().toISOString()
      };
      store.users.push(user);
      writeStore(store);
      const { passwordHash: _omit, ...safeUser } = user;
      return res.json({ success: true, user: safeUser });
    }

    if (!existing) {
      return res.status(401).json({ success: false, error: `No ${role} account found for "${cleanUser}" in this organisation. Please register first.` });
    }
    if (existing.passwordHash !== hashPassword(password)) {
      return res.status(401).json({ success: false, error: 'Incorrect password.' });
    }

    const { passwordHash: _omit, ...safeUser } = existing;
    return res.json({ success: true, user: safeUser });
  });

  // Create Classroom (Teacher)
  app.post('/api/lms/classrooms', (req, res) => {
    const { orgToken, teacherId, teacherName, name, subject, classLevel } = req.body || {};
    if (!orgToken || !teacherId || !name) {
      return res.status(400).json({ success: false, error: 'Organisation, teacher, and classroom name are required.' });
    }

    const store = readStore();
    const existingCodes = new Set(store.classrooms.map((c) => c.code));
    const classroom = {
      id: `cls-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      code: generateClassCode(existingCodes),
      orgToken,
      teacherId,
      teacherName: teacherName || 'Teacher',
      name: String(name).trim(),
      subject: (subject || 'General').trim(),
      classLevel: classLevel || 'Class 10',
      pendingStudents: [],
      acceptedStudents: [],
      createdAt: new Date().toISOString()
    };

    store.classrooms.unshift(classroom);
    writeStore(store);
    res.json({ success: true, classroom });
  });

  // Delete Classroom (Teacher)
  app.delete('/api/lms/classrooms/:classroomId', (req, res) => {
    const { classroomId } = req.params;
    const store = readStore();
    store.classrooms = store.classrooms.filter((c) => c.id !== classroomId);
    const removedTestIds = new Set(store.tests.filter((t) => t.classroomId === classroomId).map((t) => t.id));
    store.tests = store.tests.filter((t) => t.classroomId !== classroomId);
    store.submissions = store.submissions.filter((s) => !removedTestIds.has(s.testId));
    writeStore(store);
    res.json({ success: true });
  });

  // Remove Accepted Student from Classroom (Teacher)
  app.delete('/api/lms/classrooms/:classroomId/students/:studentId', (req, res) => {
    const { classroomId, studentId } = req.params;
    const store = readStore();
    const classroom = store.classrooms.find((c) => c.id === classroomId);
    if (!classroom) return res.status(404).json({ success: false, error: 'Classroom not found.' });
    classroom.acceptedStudents = classroom.acceptedStudents.filter((s) => s.studentId !== studentId);
    writeStore(store);
    res.json({ success: true, classroom });
  });

  // List Classrooms for a Teacher
  app.get('/api/lms/classrooms/teacher/:teacherId', (req, res) => {
    const { teacherId } = req.params;
    const { orgToken } = req.query;
    const store = readStore();
    const classrooms = store.classrooms.filter(
      (c) => c.teacherId === teacherId && (!orgToken || c.orgToken === orgToken)
    );
    res.json({ success: true, classrooms });
  });

  // Search Classroom by Unique Code (Student)
  app.get('/api/lms/classrooms/search', (req, res) => {
    const code = String(req.query.code || '').trim().toUpperCase();
    const orgToken = String(req.query.orgToken || '').trim();
    if (!code) {
      return res.status(400).json({ success: false, error: 'Classroom code is required.' });
    }

    const store = readStore();
    const classroom = store.classrooms.find(
      (c) => c.code.toUpperCase() === code && (!orgToken || c.orgToken === orgToken)
    );

    if (!classroom) {
      return res.status(404).json({ success: false, error: `No classroom found with code "${code}" in your organisation.` });
    }

    res.json({
      success: true,
      classroom: {
        id: classroom.id,
        code: classroom.code,
        name: classroom.name,
        subject: classroom.subject,
        classLevel: classroom.classLevel,
        teacherName: classroom.teacherName
      }
    });
  });

  // Request to Join Classroom (Student)
  app.post('/api/lms/classrooms/:classroomId/join', (req, res) => {
    const { classroomId } = req.params;
    const { studentId, username, fullName } = req.body || {};
    if (!studentId || !username) {
      return res.status(400).json({ success: false, error: 'Student ID and username are required.' });
    }

    const store = readStore();
    const classroom = store.classrooms.find((c) => c.id === classroomId);
    if (!classroom) {
      return res.status(404).json({ success: false, error: 'Classroom not found.' });
    }

    if (classroom.acceptedStudents.some((s) => s.studentId === studentId)) {
      return res.json({ success: true, status: 'accepted', message: 'You are already in this classroom.' });
    }
    if (classroom.pendingStudents.some((s) => s.studentId === studentId)) {
      return res.json({ success: true, status: 'pending', message: 'Join request already sent. Waiting for teacher approval.' });
    }

    classroom.pendingStudents.push({
      studentId,
      username,
      fullName: fullName || username,
      requestedAt: new Date().toISOString()
    });
    writeStore(store);
    res.json({ success: true, status: 'pending', message: 'Join request sent! Waiting for teacher approval.' });
  });

  // Accept or Reject Student Join Request (Teacher)
  app.post('/api/lms/classrooms/:classroomId/respond', (req, res) => {
    const { classroomId } = req.params;
    const { studentId, action } = req.body || {};
    const store = readStore();
    const classroom = store.classrooms.find((c) => c.id === classroomId);
    if (!classroom) {
      return res.status(404).json({ success: false, error: 'Classroom not found.' });
    }

    const pendingIdx = classroom.pendingStudents.findIndex((s) => s.studentId === studentId);
    if (pendingIdx === -1) {
      return res.status(404).json({ success: false, error: 'Pending student request not found.' });
    }

    const [student] = classroom.pendingStudents.splice(pendingIdx, 1);
    if (action === 'accept') {
      if (!classroom.acceptedStudents.some((s) => s.studentId === studentId)) {
        classroom.acceptedStudents.push({
          ...student,
          joinedAt: new Date().toISOString()
        });
      }
    }

    writeStore(store);
    res.json({ success: true, classroom });
  });

  // List Joined & Pending Classrooms + Assigned Tests for a Student
  app.get('/api/lms/student/:studentId/dashboard', (req, res) => {
    const { studentId } = req.params;
    const { orgToken } = req.query;
    const store = readStore();

    const joinedClassrooms = store.classrooms.filter(
      (c) => (!orgToken || c.orgToken === orgToken) && c.acceptedStudents.some((s) => s.studentId === studentId)
    );
    const pendingClassrooms = store.classrooms.filter(
      (c) => (!orgToken || c.orgToken === orgToken) && c.pendingStudents.some((s) => s.studentId === studentId)
    );

    const joinedIds = new Set(joinedClassrooms.map((c) => c.id));
    const tests = store.tests
      .filter((t) => joinedIds.has(t.classroomId))
      .map((t) => {
        const submission = store.submissions.find(
          (sub) => sub.testId === t.id && sub.studentId === studentId
        );
        const status = computeTestStatus(t);
        const canRevealAnswers = Boolean(submission && t.showResultsImmediately !== false);
        const safeQuestions = (t.questions || []).map((q) => {
          if (canRevealAnswers) return q;
          const { answer: _ans, ...rest } = q;
          return rest;
        });
        return {
          ...t,
          status,
          questions: safeQuestions,
          submission: submission || null
        };
      });

    res.json({
      success: true,
      joinedClassrooms: joinedClassrooms.map((c) => ({
        id: c.id,
        code: c.code,
        name: c.name,
        subject: c.subject,
        classLevel: c.classLevel,
        teacherName: c.teacherName
      })),
      pendingClassrooms: pendingClassrooms.map((c) => ({
        id: c.id,
        code: c.code,
        name: c.name,
        subject: c.subject,
        classLevel: c.classLevel,
        teacherName: c.teacherName
      })),
      tests
    });
  });

  // Publish Test to a Classroom (Teacher — Zero AI cost for students!)
  app.post('/api/lms/tests', (req, res) => {
    const {
      classroomId,
      teacherId,
      title,
      paperInfo,
      questions,
      timeAllowedMinutes,
      scheduledStart = '',
      scheduledEnd = '',
      shuffleForStudents = true,
      showResultsImmediately = true
    } = req.body || {};

    if (!classroomId || !teacherId || !Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ success: false, error: 'Classroom, teacher, and questions are required.' });
    }

    const store = readStore();
    const classroom = store.classrooms.find((c) => c.id === classroomId);
    if (!classroom) {
      return res.status(404).json({ success: false, error: 'Classroom not found.' });
    }

    const totalMarks = questions.reduce((sum, q) => sum + (Number(q.marks) || 1), 0);
    const test = {
      id: `tst-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      classroomId,
      classroomName: classroom.name,
      classroomCode: classroom.code,
      teacherId,
      title: (title || paperInfo?.examName || 'Classroom Test').trim(),
      paperInfo: paperInfo || {},
      questions,
      totalMarks,
      timeAllowedMinutes: Number(timeAllowedMinutes) || 30,
      scheduledStart,
      scheduledEnd,
      shuffleForStudents: Boolean(shuffleForStudents),
      showResultsImmediately: Boolean(showResultsImmediately),
      isClosed: false,
      publishedAt: new Date().toISOString()
    };

    store.tests.unshift(test);
    writeStore(store);
    res.json({ success: true, test });
  });

  // Toggle Close / Reopen Test (Teacher)
  app.patch('/api/lms/tests/:testId', (req, res) => {
    const { testId } = req.params;
    const { isClosed } = req.body || {};
    const store = readStore();
    const test = store.tests.find((t) => t.id === testId);
    if (!test) return res.status(404).json({ success: false, error: 'Test not found.' });
    if (typeof isClosed === 'boolean') test.isClosed = isClosed;
    writeStore(store);
    res.json({ success: true, test });
  });

  // Delete Test (Teacher)
  app.delete('/api/lms/tests/:testId', (req, res) => {
    const { testId } = req.params;
    const store = readStore();
    store.tests = store.tests.filter((t) => t.id !== testId);
    store.submissions = store.submissions.filter((s) => s.testId !== testId);
    writeStore(store);
    res.json({ success: true });
  });

  // List Tests & Submissions for a Classroom (Teacher)
  app.get('/api/lms/classrooms/:classroomId/tests', (req, res) => {
    const { classroomId } = req.params;
    const store = readStore();
    const tests = store.tests
      .filter((t) => t.classroomId === classroomId)
      .map((t) => ({ ...t, status: computeTestStatus(t) }));
    const testIds = new Set(tests.map((t) => t.id));
    const submissions = store.submissions.filter((s) => testIds.has(s.testId));
    res.json({ success: true, tests, submissions });
  });

  // Submit Test Answers (Student) — Auto-grades objective questions & returns per-question breakdown
  app.post('/api/lms/tests/:testId/submit', (req, res) => {
    const { testId } = req.params;
    const { studentId, studentName, username, answers = {} } = req.body || {};
    if (!studentId) {
      return res.status(400).json({ success: false, error: 'Student ID is required.' });
    }

    const store = readStore();
    const test = store.tests.find((t) => t.id === testId);
    if (!test) {
      return res.status(404).json({ success: false, error: 'Test not found.' });
    }

    const status = computeTestStatus(test);
    if (status === 'closed') {
      return res.status(403).json({ success: false, error: 'This test is closed and no longer accepting submissions.' });
    }

    const existing = store.submissions.find((s) => s.testId === testId && s.studentId === studentId);
    if (existing) {
      return res.json({ success: true, submission: existing, alreadySubmitted: true });
    }

    let autoScore = 0;
    let autoGradableMax = 0;
    const questionResults = {};

    (test.questions || []).forEach((q) => {
      const marks = Number(q.marks) || 1;
      if (['mcq', 'assertion_reason', 'true_false', 'fillups'].includes(q.type)) {
        autoGradableMax += marks;
        const studentAns = String(answers[q.id] || '').trim().toLowerCase();
        const correctAns = String(q.answer || '').trim().toLowerCase();
        const isCorrect = Boolean(
          studentAns &&
          correctAns &&
          (studentAns === correctAns ||
            correctAns.startsWith(studentAns.slice(0, 2)) ||
            studentAns.startsWith(correctAns.slice(0, 2)))
        );
        if (isCorrect) autoScore += marks;
        questionResults[q.id] = { isCorrect, marksEarned: isCorrect ? marks : 0 };
      }
    });

    const submission = {
      id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      testId,
      classroomId: test.classroomId,
      studentId,
      studentName: studentName || username || 'Student',
      username,
      answers,
      questionResults,
      autoScore,
      autoGradableMax,
      totalMarks: test.totalMarks,
      submittedAt: new Date().toISOString()
    };

    store.submissions.unshift(submission);
    writeStore(store);
    res.json({ success: true, submission });
  });
}
