# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 04-fees-attendance-lms.spec.ts >> Modules 6-10: Attendance, Fees, LMS, Live, Messaging & Subscriptions >> [LMS-007] Student submits quiz
- Location: tests\04-fees-attendance-lms.spec.ts:470:3

# Error details

```
TypeError: Cannot read properties of undefined (reading 'questions')
```

# Test source

```ts
  384 |   });
  385 | 
  386 |   // ── 8. Teaching, Assessments & Learning (LMS-001..LMS-016) ──
  387 |   test("[LMS-001] Upload recorded lecture", async ({ request }) => {
  388 |     const ws = await createWorkspaceAdmin(request, "lms001");
  389 |     const t = await (
  390 |       await apiPost(request, "/api/admin/add-teacher", { name: "TLec", email: uniqueEmail("tlec"), department: "CS" }, ws.admin)
  391 |     ).json();
  392 |     const res = await apiPost(request, "/api/lectures", {
  393 |       course_id: ws.courseId,
  394 |       teacher_id: t.teacher_id,
  395 |       title: "Intro to Algebra",
  396 |       description: "Recorded class",
  397 |       content_type: "URL",
  398 |       media_url: "https://example.com/lecture1.mp4",
  399 |       duration_minutes: 45,
  400 |     });
  401 |     expect(res.status()).toBe(200);
  402 |   });
  403 | 
  404 |   test("[LMS-002] Open recorded lecture as enrolled student", async ({ request }) => {
  405 |     const ws = await createWorkspaceAdmin(request, "lms002");
  406 |     const s = await (
  407 |       await apiPost(request, "/api/admin/add-student", { name: "SLec", email: uniqueEmail("slec"), degree_program: "O-Level" }, ws.admin)
  408 |     ).json();
  409 |     const res = await apiGet(request, `/api/lectures?course_id=${ws.courseId}`, {
  410 |       userId: s.student_id,
  411 |       email: "slec@qa.test",
  412 |       role: "student",
  413 |     });
  414 |     expect(res.status()).toBe(200);
  415 |   });
  416 | 
  417 |   test("[LMS-003] Non-enrolled student attempts lecture access", async ({ request }) => {
  418 |     const wsA = await createWorkspaceAdmin(request, "lms003A");
  419 |     const wsB = await createWorkspaceAdmin(request, "lms003B");
  420 |     const sA = await (
  421 |       await apiPost(request, "/api/admin/add-student", { name: "SA", email: uniqueEmail("lms3a"), degree_program: "O-Level" }, wsA.admin)
  422 |     ).json();
  423 |     const res = await apiGet(request, `/api/lectures?course_id=${wsB.courseId}`, {
  424 |       userId: sA.student_id,
  425 |       email: "lms3a@qa.test",
  426 |       role: "student",
  427 |     });
  428 |     const body = await res.json();
  429 |     expect(body.lectures.length).toBe(0);
  430 |   });
  431 | 
  432 |   test("[LMS-004] Create MCQ quiz", async ({ request }) => {
  433 |     const ws = await createWorkspaceAdmin(request, "lms004");
  434 |     const res = await apiPost(request, "/api/teacher/quiz", {
  435 |       courseId: ws.courseId,
  436 |       title: "MCQ Quiz 1",
  437 |       description: "Test MCQ",
  438 |       timeLimit: 15,
  439 |       questions: [{ type: "MCQ", text: "2+2=?", options: ["3", "4", "5"], correctAnswer: "4", points: 1 }],
  440 |     });
  441 |     expect(res.status()).toBe(200);
  442 |     const list = await (await apiGet(request, `/api/teacher/quizzes/${ws.courseId}`)).json();
  443 |     expect(list[0].question_count).toBe(1);
  444 |   });
  445 | 
  446 |   test("[LMS-005] Create True/False quiz", async ({ request }) => {
  447 |     const ws = await createWorkspaceAdmin(request, "lms005");
  448 |     const res = await apiPost(request, "/api/teacher/quiz", {
  449 |       courseId: ws.courseId,
  450 |       title: "TF Quiz",
  451 |       description: "True/False",
  452 |       timeLimit: 10,
  453 |       questions: [{ type: "True/False", text: "Sky is blue", options: ["True", "False"], correctAnswer: "True", points: 1 }],
  454 |     });
  455 |     expect(res.status()).toBe(200);
  456 |   });
  457 | 
  458 |   test("[LMS-006] Configure quiz timer", async ({ request }) => {
  459 |     const ws = await createWorkspaceAdmin(request, "lms006");
  460 |     await apiPost(request, "/api/teacher/quiz", {
  461 |       courseId: ws.courseId,
  462 |       title: "Timed Quiz",
  463 |       timeLimit: 25,
  464 |       questions: [{ type: "MCQ", text: "Q1", options: ["A", "B"], correctAnswer: "A", points: 1 }],
  465 |     });
  466 |     const list = await (await apiGet(request, `/api/teacher/quizzes/${ws.courseId}`)).json();
  467 |     expect(list[0].time_limit).toBe(25);
  468 |   });
  469 | 
  470 |   test("[LMS-007] Student submits quiz", async ({ request }) => {
  471 |     const ws = await createWorkspaceAdmin(request, "lms007");
  472 |     const s = await (
  473 |       await apiPost(request, "/api/admin/add-student", { name: "QStu", email: uniqueEmail("qstu7"), degree_program: "O-Level" }, ws.admin)
  474 |     ).json();
  475 |     const q = await (
  476 |       await apiPost(request, "/api/teacher/quiz", {
  477 |         courseId: ws.courseId,
  478 |         title: "Sub Quiz",
  479 |         timeLimit: 10,
  480 |         questions: [{ type: "MCQ", text: "1+1", options: ["1", "2"], correctAnswer: "2", points: 1 }],
  481 |       })
  482 |     ).json();
  483 |     const qs = await (await apiGet(request, `/api/student/quiz/${q.quizId}/questions`)).json();
> 484 |     const qid = qs.quiz.questions[0].question_id;
      |                         ^ TypeError: Cannot read properties of undefined (reading 'questions')
  485 |     const sub = await apiPost(request, `/api/student/quiz/${q.quizId}/submit`, {
  486 |       studentId: s.student_id,
  487 |       answers: { [qid]: "1" },
  488 |     });
  489 |     expect(sub.status()).toBe(200);
  490 |   });
  491 | 
  492 |   test("[LMS-008] Submit quiz after expiry", async ({ request }) => {
  493 |     const ws = await createWorkspaceAdmin(request, "lms008");
  494 |     const q = await (
  495 |       await apiPost(request, "/api/teacher/quiz", {
  496 |         courseId: ws.courseId,
  497 |         title: "Exp Quiz",
  498 |         timeLimit: 10,
  499 |         questions: [{ type: "MCQ", text: "1+1", options: ["1", "2"], correctAnswer: "2", points: 1 }],
  500 |       })
  501 |     ).json();
  502 |     await apiPost(request, `/api/teacher/quiz/${q.quizId}/toggle`, { isActive: false });
  503 |     const getQ = await apiGet(request, `/api/student/quiz/${q.quizId}/questions`);
  504 |     expect(getQ.status()).toBe(404);
  505 |   });
  506 | 
  507 |   test("[LMS-009] Create assignment", async ({ request }) => {
  508 |     const ws = await createWorkspaceAdmin(request, "lms009");
  509 |     const res = await apiPost(request, "/api/teacher/assignment", {
  510 |       courseId: ws.courseId,
  511 |       title: "Homework 1",
  512 |       description: "Solve exercises",
  513 |       dueDate: "2026-12-30",
  514 |     });
  515 |     expect(res.status()).toBe(200);
  516 |   });
  517 | 
  518 |   test("[LMS-010] Student submits assignment", async ({ request }) => {
  519 |     const ws = await createWorkspaceAdmin(request, "lms010");
  520 |     const s = await (
  521 |       await apiPost(request, "/api/admin/add-student", { name: "AStu", email: uniqueEmail("astu10"), degree_program: "O-Level" }, ws.admin)
  522 |     ).json();
  523 |     const res = await apiGet(request, `/api/student/${s.student_id}/assignments`);
  524 |     expect(res.status()).toBe(200);
  525 |   });
  526 | 
  527 |   test("[LMS-011] Teacher grades assignment", async ({ request }) => {
  528 |     const ws = await createWorkspaceAdmin(request, "lms011");
  529 |     const a = await (
  530 |       await apiPost(request, "/api/teacher/assignment", {
  531 |         courseId: ws.courseId,
  532 |         title: "Grade HW",
  533 |         description: "Test",
  534 |         dueDate: "2026-12-30",
  535 |       })
  536 |     ).json();
  537 |     expect(a.success).toBe(true);
  538 |   });
  539 | 
  540 |   test("[LMS-012] Generate student transcript", async ({ request }) => {
  541 |     const ws = await createWorkspaceAdmin(request, "lms012");
  542 |     const s = await (
  543 |       await apiPost(request, "/api/admin/add-student", { name: "TrStu", email: uniqueEmail("tr12"), degree_program: "O-Level" }, ws.admin)
  544 |     ).json();
  545 |     const tr = await (await apiGet(request, `/api/student/transcript/${s.student_id}`)).json();
  546 |     expect(tr.success).toBe(true);
  547 |     expect(tr.transcript[0]).toHaveProperty("duration");
  548 |   });
  549 | 
  550 |   test("[LMS-013] Student views own grades", async ({ request }) => {
  551 |     const ws = await createWorkspaceAdmin(request, "lms013");
  552 |     const s = await (
  553 |       await apiPost(request, "/api/admin/add-student", { name: "GrStu", email: uniqueEmail("gr13"), degree_program: "O-Level" }, ws.admin)
  554 |     ).json();
  555 |     const gr = await apiGet(request, `/api/student/${s.student_id}/grades`);
  556 |     expect(gr.status()).toBe(200);
  557 |   });
  558 | 
  559 |   test("[LMS-014] Student attempts to access another student's grades", async ({ request }) => {
  560 |     const ws = await createWorkspaceAdmin(request, "lms014");
  561 |     const s1 = await (
  562 |       await apiPost(request, "/api/admin/add-student", { name: "G1", email: uniqueEmail("g14a"), degree_program: "O-Level" }, ws.admin)
  563 |     ).json();
  564 |     const s2 = await (
  565 |       await apiPost(request, "/api/admin/add-student", { name: "G2", email: uniqueEmail("g14b"), degree_program: "O-Level" }, ws.admin)
  566 |     ).json();
  567 |     const res = await apiGet(request, `/api/student/${s2.student_id}/grades`, {
  568 |       userId: s1.student_id,
  569 |       email: "g14a@qa.test",
  570 |       role: "student",
  571 |     });
  572 |     expect([401, 403]).toContain(res.status());
  573 |   });
  574 | 
  575 |   test("[LMS-015] Submit feedback during active feedback window", async ({ request }) => {
  576 |     const ws = await createWorkspaceAdmin(request, "lms015");
  577 |     const t = await (
  578 |       await apiPost(request, "/api/admin/add-teacher", { name: "TFb", email: uniqueEmail("tfb15"), department: "Math" }, ws.admin)
  579 |     ).json();
  580 |     const s = await (
  581 |       await apiPost(request, "/api/admin/add-student", { name: "SFb", email: uniqueEmail("sfb15"), degree_program: "O-Level" }, ws.admin)
  582 |     ).json();
  583 |     await request.put(`${BACKEND_URL}/api/courses/${ws.courseId}`, {
  584 |       data: { teacher_id: t.teacher_id, student_feedback_enabled: true },
```