import { jsonResponse } from '../_security.js';

const KV_STORE_KEY = 'lms_store_v1';

function getMemoryStore() {
  if (!globalThis.__EXAMCRAFT_LMS_STORE__) {
    globalThis.__EXAMCRAFT_LMS_STORE__ = {
      users: [],
      classrooms: [],
      tests: [],
      submissions: []
    };
  }
  return globalThis.__EXAMCRAFT_LMS_STORE__;
}

function normalizeStore(parsed) {
  return {
    users: Array.isArray(parsed?.users) ? parsed.users : [],
    classrooms: Array.isArray(parsed?.classrooms) ? parsed.classrooms : [],
    tests: Array.isArray(parsed?.tests) ? parsed.tests : [],
    submissions: Array.isArray(parsed?.submissions) ? parsed.submissions : []
  };
}

async function readStore(env) {
  if (env?.LMS_KV) {
    try {
      const raw = await env.LMS_KV.get(KV_STORE_KEY, 'json');
      if (raw) return normalizeStore(raw);
    } catch {
      // Fallback to memory store if KV read fails
    }
  }
  return normalizeStore(getMemoryStore());
}

async function writeStore(env, store) {
  const normalized = normalizeStore(store);
  globalThis.__EXAMCRAFT_LMS_STORE__ = normalized;
  if (env?.LMS_KV) {
    try {
      await env.LMS_KV.put(KV_STORE_KEY, JSON.stringify(normalized));
    } catch {
      // Keep memory store updated even if KV put fails
    }
  }
}

function lmsJson(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-school-token',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'SAMEORIGIN'
    }
  });
}

async function hashPassword(pw) {
  const data = new TextEncoder().encode(String(pw));
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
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

async function parseJsonBody(request) {
  try {
    return await request.json();
  } catch {
    return {};
  }
}

export async function onRequest(context) {
  const { request, env, params } = context;
  const method = request.method.toUpperCase();

  if (method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-school-token'
      }
    });
  }

  const url = new URL(request.url);
  const routeParts = Array.isArray(params?.route)
    ? params.route
    : typeof params?.route === 'string'
      ? params.route.split('/').filter(Boolean)
      : url.pathname.replace(/^\/api\/lms\/?/, '').split('/').filter(Boolean);

  const subPath = '/' + routeParts.join('/');

  try {
    // 1. POST /api/lms/auth
    if (method === 'POST' && subPath === '/auth') {
      const {
        mode = 'login',
        orgToken,
        orgName,
        role,
        username,
        password,
        fullName
      } = await parseJsonBody(request);

      if (!orgToken || !['teacher', 'student'].includes(role) || !username || !password) {
        return lmsJson(
          { success: false, error: 'Organisation, role, username, and password are required.' },
          400
        );
      }

      const cleanUser = String(username).trim().toLowerCase();
      const store = await readStore(env);
      const existing = store.users.find(
        (u) => u.orgToken === orgToken && u.role === role && u.username === cleanUser
      );

      if (mode === 'register') {
        if (existing) {
          return lmsJson(
            { success: false, error: `A ${role} with username "${cleanUser}" already exists in this organisation.` },
            409
          );
        }
        const user = {
          id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          orgToken,
          orgName: orgName || orgToken,
          role,
          username: cleanUser,
          fullName: (fullName || cleanUser).trim(),
          passwordHash: await hashPassword(password),
          createdAt: new Date().toISOString()
        };
        store.users.push(user);
        await writeStore(env, store);
        const { passwordHash: _omit, ...safeUser } = user;
        return lmsJson({ success: true, user: safeUser });
      }

      if (!existing) {
        return lmsJson(
          { success: false, error: `No ${role} account found for "${cleanUser}" in this organisation. Please register first.` },
          401
        );
      }

      if (existing.passwordHash !== (await hashPassword(password))) {
        return lmsJson({ success: false, error: 'Incorrect password.' }, 401);
      }

      const { passwordHash: _omit, ...safeUser } = existing;
      return lmsJson({ success: true, user: safeUser });
    }

    // 2. POST /api/lms/classrooms
    if (method === 'POST' && subPath === '/classrooms') {
      const { orgToken, teacherId, teacherName, name, subject, classLevel } = await parseJsonBody(request);
      if (!orgToken || !teacherId || !name) {
        return lmsJson(
          { success: false, error: 'Organisation, teacher, and classroom name are required.' },
          400
        );
      }

      const store = await readStore(env);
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
      await writeStore(env, store);
      return lmsJson({ success: true, classroom });
    }

    // 3. GET /api/lms/classrooms/search
    if (method === 'GET' && subPath === '/classrooms/search') {
      const code = String(url.searchParams.get('code') || '').trim().toUpperCase();
      const orgToken = String(url.searchParams.get('orgToken') || '').trim();
      if (!code) {
        return lmsJson({ success: false, error: 'Classroom code is required.' }, 400);
      }

      const store = await readStore(env);
      const classroom = store.classrooms.find(
        (c) => c.code.toUpperCase() === code && (!orgToken || c.orgToken === orgToken)
      );

      if (!classroom) {
        return lmsJson(
          { success: false, error: `No classroom found with code "${code}" in your organisation.` },
          404
        );
      }

      return lmsJson({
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
    }

    // 4. GET /api/lms/classrooms/teacher/:teacherId
    if (method === 'GET' && routeParts.length === 3 && routeParts[0] === 'classrooms' && routeParts[1] === 'teacher') {
      const teacherId = decodeURIComponent(routeParts[2]);
      const orgToken = url.searchParams.get('orgToken');
      const store = await readStore(env);
      const classrooms = store.classrooms.filter(
        (c) => c.teacherId === teacherId && (!orgToken || c.orgToken === orgToken)
      );
      return lmsJson({ success: true, classrooms });
    }

    // 5. DELETE /api/lms/classrooms/:classroomId
    if (method === 'DELETE' && routeParts.length === 2 && routeParts[0] === 'classrooms') {
      const classroomId = decodeURIComponent(routeParts[1]);
      const store = await readStore(env);
      store.classrooms = store.classrooms.filter((c) => c.id !== classroomId);
      const removedTestIds = new Set(store.tests.filter((t) => t.classroomId === classroomId).map((t) => t.id));
      store.tests = store.tests.filter((t) => t.classroomId !== classroomId);
      store.submissions = store.submissions.filter((s) => !removedTestIds.has(s.testId));
      await writeStore(env, store);
      return lmsJson({ success: true });
    }

    // 6. DELETE /api/lms/classrooms/:classroomId/students/:studentId
    if (
      method === 'DELETE' &&
      routeParts.length === 4 &&
      routeParts[0] === 'classrooms' &&
      routeParts[2] === 'students'
    ) {
      const classroomId = decodeURIComponent(routeParts[1]);
      const studentId = decodeURIComponent(routeParts[3]);
      const store = await readStore(env);
      const classroom = store.classrooms.find((c) => c.id === classroomId);
      if (!classroom) return lmsJson({ success: false, error: 'Classroom not found.' }, 404);
      classroom.acceptedStudents = classroom.acceptedStudents.filter((s) => s.studentId !== studentId);
      await writeStore(env, store);
      return lmsJson({ success: true, classroom });
    }

    // 7. POST /api/lms/classrooms/:classroomId/join
    if (
      method === 'POST' &&
      routeParts.length === 3 &&
      routeParts[0] === 'classrooms' &&
      routeParts[2] === 'join'
    ) {
      const classroomId = decodeURIComponent(routeParts[1]);
      const { studentId, username, fullName } = await parseJsonBody(request);
      if (!studentId || !username) {
        return lmsJson({ success: false, error: 'Student ID and username are required.' }, 400);
      }

      const store = await readStore(env);
      const classroom = store.classrooms.find((c) => c.id === classroomId);
      if (!classroom) return lmsJson({ success: false, error: 'Classroom not found.' }, 404);

      if (classroom.acceptedStudents.some((s) => s.studentId === studentId)) {
        return lmsJson({ success: true, status: 'accepted', message: 'You are already in this classroom.' });
      }
      if (classroom.pendingStudents.some((s) => s.studentId === studentId)) {
        return lmsJson({
          success: true,
          status: 'pending',
          message: 'Join request already sent. Waiting for teacher approval.'
        });
      }

      classroom.pendingStudents.push({
        studentId,
        username,
        fullName: fullName || username,
        requestedAt: new Date().toISOString()
      });
      await writeStore(env, store);
      return lmsJson({
        success: true,
        status: 'pending',
        message: 'Join request sent! Waiting for teacher approval.'
      });
    }

    // 8. POST /api/lms/classrooms/:classroomId/respond
    if (
      method === 'POST' &&
      routeParts.length === 3 &&
      routeParts[0] === 'classrooms' &&
      routeParts[2] === 'respond'
    ) {
      const classroomId = decodeURIComponent(routeParts[1]);
      const { studentId, action } = await parseJsonBody(request);
      const store = await readStore(env);
      const classroom = store.classrooms.find((c) => c.id === classroomId);
      if (!classroom) return lmsJson({ success: false, error: 'Classroom not found.' }, 404);

      const pendingIdx = classroom.pendingStudents.findIndex((s) => s.studentId === studentId);
      if (pendingIdx === -1) {
        return lmsJson({ success: false, error: 'Pending student request not found.' }, 404);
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

      await writeStore(env, store);
      return lmsJson({ success: true, classroom });
    }

    // 9. GET /api/lms/classrooms/:classroomId/tests
    if (
      method === 'GET' &&
      routeParts.length === 3 &&
      routeParts[0] === 'classrooms' &&
      routeParts[2] === 'tests'
    ) {
      const classroomId = decodeURIComponent(routeParts[1]);
      const store = await readStore(env);
      const tests = store.tests
        .filter((t) => t.classroomId === classroomId)
        .map((t) => ({ ...t, status: computeTestStatus(t) }));
      const testIds = new Set(tests.map((t) => t.id));
      const submissions = store.submissions.filter((s) => testIds.has(s.testId));
      return lmsJson({ success: true, tests, submissions });
    }

    // 10. GET /api/lms/student/:studentId/dashboard
    if (
      method === 'GET' &&
      routeParts.length === 3 &&
      routeParts[0] === 'student' &&
      routeParts[2] === 'dashboard'
    ) {
      const studentId = decodeURIComponent(routeParts[1]);
      const orgToken = url.searchParams.get('orgToken');
      const store = await readStore(env);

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

      return lmsJson({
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
    }

    // 11. POST /api/lms/tests
    if (method === 'POST' && subPath === '/tests') {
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
      } = await parseJsonBody(request);

      if (!classroomId || !teacherId || !Array.isArray(questions) || questions.length === 0) {
        return lmsJson({ success: false, error: 'Classroom, teacher, and questions are required.' }, 400);
      }

      const store = await readStore(env);
      const classroom = store.classrooms.find((c) => c.id === classroomId);
      if (!classroom) return lmsJson({ success: false, error: 'Classroom not found.' }, 404);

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
      await writeStore(env, store);
      return lmsJson({ success: true, test });
    }

    // 12. PATCH /api/lms/tests/:testId
    if (method === 'PATCH' && routeParts.length === 2 && routeParts[0] === 'tests') {
      const testId = decodeURIComponent(routeParts[1]);
      const { isClosed } = await parseJsonBody(request);
      const store = await readStore(env);
      const test = store.tests.find((t) => t.id === testId);
      if (!test) return lmsJson({ success: false, error: 'Test not found.' }, 404);
      if (typeof isClosed === 'boolean') test.isClosed = isClosed;
      await writeStore(env, store);
      return lmsJson({ success: true, test });
    }

    // 13. DELETE /api/lms/tests/:testId
    if (method === 'DELETE' && routeParts.length === 2 && routeParts[0] === 'tests') {
      const testId = decodeURIComponent(routeParts[1]);
      const store = await readStore(env);
      store.tests = store.tests.filter((t) => t.id !== testId);
      store.submissions = store.submissions.filter((s) => s.testId !== testId);
      await writeStore(env, store);
      return lmsJson({ success: true });
    }

    // 14. POST /api/lms/tests/:testId/submit
    if (method === 'POST' && routeParts.length === 3 && routeParts[0] === 'tests' && routeParts[2] === 'submit') {
      const testId = decodeURIComponent(routeParts[1]);
      const { studentId, studentName, username, answers = {} } = await parseJsonBody(request);
      if (!studentId) {
        return lmsJson({ success: false, error: 'Student ID is required.' }, 400);
      }

      const store = await readStore(env);
      const test = store.tests.find((t) => t.id === testId);
      if (!test) return lmsJson({ success: false, error: 'Test not found.' }, 404);

      const status = computeTestStatus(test);
      if (status === 'closed') {
        return lmsJson(
          { success: false, error: 'This test is closed and no longer accepting submissions.' },
          403
        );
      }

      const existing = store.submissions.find((s) => s.testId === testId && s.studentId === studentId);
      if (existing) {
        return lmsJson({ success: true, submission: existing, alreadySubmitted: true });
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
      await writeStore(env, store);
      return lmsJson({ success: true, submission });
    }

    return jsonResponse({ success: false, error: `Unknown LMS endpoint: ${method} ${subPath}` }, 404);
  } catch (err) {
    return lmsJson({ success: false, error: err?.message || 'Internal LMS error' }, 500);
  }
}
