import test from 'node:test';
import assert from 'node:assert/strict';
import { onRequest } from '../functions/api/lms/[[route]].js';

function makeContext(method, path, body = null, env = {}) {
  const url = `https://sssscccccc.pages.dev/api/lms${path}`;
  const init = {
    method,
    headers: { 'Content-Type': 'application/json' }
  };
  if (body !== null && method !== 'GET' && method !== 'DELETE') {
    init.body = JSON.stringify(body);
  }
  const route = path
    .split('?')[0]
    .split('/')
    .filter(Boolean);
  return {
    request: new Request(url, init),
    env,
    params: { route }
  };
}

async function callLms(method, path, body = null, env = {}) {
  const res = await onRequest(makeContext(method, path, body, env));
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data, headers: res.headers };
}

test('Cloudflare LMS Function: CORS preflight OPTIONS returns 204', async () => {
  const res = await onRequest(makeContext('OPTIONS', '/auth'));
  assert.equal(res.status, 204);
  assert.ok(res.headers.get('Access-Control-Allow-Methods').includes('POST'));
  assert.ok(res.headers.get('Access-Control-Allow-Methods').includes('DELETE'));
});

test('Cloudflare LMS Function: Auth validation, register, duplicate guard, login, wrong password', async () => {
  globalThis.__EXAMCRAFT_LMS_STORE__ = undefined;

  // Missing fields -> 400
  const bad = await callLms('POST', '/auth', { mode: 'login' });
  assert.equal(bad.status, 400);

  // Register teacher
  const reg = await callLms('POST', '/auth', {
    mode: 'register',
    orgToken: 'SCH-DPS-2026-X9A',
    orgName: 'DPS',
    role: 'teacher',
    username: 'teacher_one',
    password: 'secret123',
    fullName: 'Teacher One'
  });
  assert.equal(reg.status, 200);
  assert.equal(reg.data.success, true);
  assert.equal(reg.data.user.username, 'teacher_one');
  assert.equal(reg.data.user.passwordHash, undefined);

  // Duplicate -> 409
  const dup = await callLms('POST', '/auth', {
    mode: 'register',
    orgToken: 'SCH-DPS-2026-X9A',
    role: 'teacher',
    username: 'teacher_one',
    password: 'secret123'
  });
  assert.equal(dup.status, 409);

  // Wrong password -> 401
  const wrongPw = await callLms('POST', '/auth', {
    mode: 'login',
    orgToken: 'SCH-DPS-2026-X9A',
    role: 'teacher',
    username: 'teacher_one',
    password: 'wrong'
  });
  assert.equal(wrongPw.status, 401);

  // Correct login -> 200
  const login = await callLms('POST', '/auth', {
    mode: 'login',
    orgToken: 'SCH-DPS-2026-X9A',
    role: 'teacher',
    username: 'teacher_one',
    password: 'secret123'
  });
  assert.equal(login.status, 200);
  assert.equal(login.data.success, true);
});

test('Cloudflare LMS Function: Full classroom -> join -> accept -> test -> submit flow', async () => {
  globalThis.__EXAMCRAFT_LMS_STORE__ = undefined;

  // Register teacher & student
  const tReg = await callLms('POST', '/auth', {
    mode: 'register',
    orgToken: 'SCH-DPS-2026-X9A',
    role: 'teacher',
    username: 't_flow',
    password: 'pw',
    fullName: 'Prof Flow'
  });
  const sReg = await callLms('POST', '/auth', {
    mode: 'register',
    orgToken: 'SCH-DPS-2026-X9A',
    role: 'student',
    username: 's_flow',
    password: 'pw',
    fullName: 'Student Flow'
  });
  const teacher = tReg.data.user;
  const student = sReg.data.user;

  // Create classroom
  const clsRes = await callLms('POST', '/classrooms', {
    orgToken: 'SCH-DPS-2026-X9A',
    teacherId: teacher.id,
    teacherName: teacher.fullName,
    name: 'Physics 10A',
    subject: 'Physics',
    classLevel: 'Class 10'
  });
  assert.equal(clsRes.status, 200);
  const classroom = clsRes.data.classroom;
  assert.ok(classroom.code.startsWith('CLS-'));

  // Search classroom by code
  const searchRes = await callLms('GET', `/classrooms/search?code=${classroom.code}&orgToken=SCH-DPS-2026-X9A`);
  assert.equal(searchRes.status, 200);
  assert.equal(searchRes.data.classroom.id, classroom.id);

  // Join request
  const joinRes = await callLms('POST', `/classrooms/${classroom.id}/join`, {
    studentId: student.id,
    username: student.username,
    fullName: student.fullName
  });
  assert.equal(joinRes.status, 200);
  assert.equal(joinRes.data.status, 'pending');

  // Teacher accepts
  const accRes = await callLms('POST', `/classrooms/${classroom.id}/respond`, {
    studentId: student.id,
    action: 'accept'
  });
  assert.equal(accRes.status, 200);
  assert.equal(accRes.data.classroom.acceptedStudents.length, 1);

  // Publish test
  const tstRes = await callLms('POST', '/tests', {
    classroomId: classroom.id,
    teacherId: teacher.id,
    title: 'Unit Test 1',
    questions: [
      { id: 'q1', type: 'mcq', text: '2+2?', options: ['3', '4'], answer: '4', marks: 2 },
      { id: 'q2', type: 'true_false', text: 'Sky is blue', answer: 'True', marks: 1 }
    ],
    timeAllowedMinutes: 15
  });
  assert.equal(tstRes.status, 200);
  const testObj = tstRes.data.test;

  // Student dashboard hides answers before submission
  const dashBefore = await callLms('GET', `/student/${student.id}/dashboard?orgToken=SCH-DPS-2026-X9A`);
  assert.equal(dashBefore.status, 200);
  assert.equal(dashBefore.data.tests.length, 1);
  assert.equal(dashBefore.data.tests[0].questions[0].answer, undefined);

  // Student submits
  const subRes = await callLms('POST', `/tests/${testObj.id}/submit`, {
    studentId: student.id,
    studentName: student.fullName,
    username: student.username,
    answers: { q1: '4', q2: 'True' }
  });
  assert.equal(subRes.status, 200);
  assert.equal(subRes.data.submission.autoScore, 3);
  assert.equal(subRes.data.submission.autoGradableMax, 3);

  // Teacher lists tests & submissions
  const clsTests = await callLms('GET', `/classrooms/${classroom.id}/tests`);
  assert.equal(clsTests.status, 200);
  assert.equal(clsTests.data.submissions.length, 1);

  // Close test
  const patchRes = await callLms('PATCH', `/tests/${testObj.id}`, { isClosed: true });
  assert.equal(patchRes.status, 200);
  assert.equal(patchRes.data.test.isClosed, true);

  // Delete test & classroom
  const delTest = await callLms('DELETE', `/tests/${testObj.id}`);
  assert.equal(delTest.status, 200);
  const delCls = await callLms('DELETE', `/classrooms/${classroom.id}`);
  assert.equal(delCls.status, 200);
});
