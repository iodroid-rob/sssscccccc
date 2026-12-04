// Frontend LMS & Layered Auth API Service

const ORG_SESSION_KEY = 'examcraft_active_org_v1';
const LMS_USER_KEY = 'examcraft_lms_user_v1';

export function getStoredOrgSession() {
  try {
    const raw = localStorage.getItem(ORG_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveOrgSession(org) {
  if (!org) {
    localStorage.removeItem(ORG_SESSION_KEY);
  } else {
    localStorage.setItem(ORG_SESSION_KEY, JSON.stringify(org));
  }
}

export function getStoredLmsUser() {
  try {
    const raw = localStorage.getItem(LMS_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveLmsUser(user) {
  if (!user) {
    localStorage.removeItem(LMS_USER_KEY);
  } else {
    localStorage.setItem(LMS_USER_KEY, JSON.stringify(user));
  }
}

export function logoutAllLms() {
  localStorage.removeItem(LMS_USER_KEY);
}

export function resetOrgAndUser() {
  localStorage.removeItem(ORG_SESSION_KEY);
  localStorage.removeItem(LMS_USER_KEY);
}

async function apiJson(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) {
    throw new Error(data.error || `Request failed (HTTP ${res.status})`);
  }
  return data;
}

export async function authenticateLmsUser({ mode, orgToken, orgName, role, username, password, fullName }) {
  const data = await apiJson('/api/lms/auth', {
    method: 'POST',
    body: JSON.stringify({ mode, orgToken, orgName, role, username, password, fullName })
  });
  saveLmsUser(data.user);
  return data.user;
}

export async function createClassroom({ orgToken, teacherId, teacherName, name, subject, classLevel }) {
  const data = await apiJson('/api/lms/classrooms', {
    method: 'POST',
    body: JSON.stringify({ orgToken, teacherId, teacherName, name, subject, classLevel })
  });
  return data.classroom;
}

export async function listTeacherClassrooms(teacherId, orgToken) {
  const data = await apiJson(`/api/lms/classrooms/teacher/${encodeURIComponent(teacherId)}?orgToken=${encodeURIComponent(orgToken || '')}`);
  return data.classrooms || [];
}

export async function searchClassroomByCode(code, orgToken) {
  const data = await apiJson(`/api/lms/classrooms/search?code=${encodeURIComponent(code)}&orgToken=${encodeURIComponent(orgToken || '')}`);
  return data.classroom;
}

export async function requestJoinClassroom({ classroomId, studentId, username, fullName }) {
  return apiJson(`/api/lms/classrooms/${encodeURIComponent(classroomId)}/join`, {
    method: 'POST',
    body: JSON.stringify({ studentId, username, fullName })
  });
}

export async function respondToJoinRequest({ classroomId, studentId, action }) {
  const data = await apiJson(`/api/lms/classrooms/${encodeURIComponent(classroomId)}/respond`, {
    method: 'POST',
    body: JSON.stringify({ studentId, action })
  });
  return data.classroom;
}

export async function getStudentDashboard(studentId, orgToken) {
  return apiJson(`/api/lms/student/${encodeURIComponent(studentId)}/dashboard?orgToken=${encodeURIComponent(orgToken || '')}`);
}

export async function publishTestToClassroom({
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
}) {
  const data = await apiJson('/api/lms/tests', {
    method: 'POST',
    body: JSON.stringify({
      classroomId,
      teacherId,
      title,
      paperInfo,
      questions,
      timeAllowedMinutes,
      scheduledStart,
      scheduledEnd,
      shuffleForStudents,
      showResultsImmediately
    })
  });
  return data.test;
}

export async function setTestClosedStatus(testId, isClosed) {
  const data = await apiJson(`/api/lms/tests/${encodeURIComponent(testId)}`, {
    method: 'PATCH',
    body: JSON.stringify({ isClosed })
  });
  return data.test;
}

export async function deleteClassroomTest(testId) {
  return apiJson(`/api/lms/tests/${encodeURIComponent(testId)}`, { method: 'DELETE' });
}

export async function deleteClassroom(classroomId) {
  return apiJson(`/api/lms/classrooms/${encodeURIComponent(classroomId)}`, { method: 'DELETE' });
}

export async function removeStudentFromClassroom(classroomId, studentId) {
  const data = await apiJson(
    `/api/lms/classrooms/${encodeURIComponent(classroomId)}/students/${encodeURIComponent(studentId)}`,
    { method: 'DELETE' }
  );
  return data.classroom;
}

export async function listClassroomTests(classroomId) {
  return apiJson(`/api/lms/classrooms/${encodeURIComponent(classroomId)}/tests`);
}

export async function submitStudentTest({ testId, studentId, studentName, username, answers }) {
  const data = await apiJson(`/api/lms/tests/${encodeURIComponent(testId)}/submit`, {
    method: 'POST',
    body: JSON.stringify({ studentId, studentName, username, answers })
  });
  return data.submission;
}
