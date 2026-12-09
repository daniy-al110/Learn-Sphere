# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 04-fees-attendance-lms.spec.ts >> Modules 6-10: Attendance, Fees, LMS, Live, Messaging & Subscriptions >> [LMS-001] Upload recorded lecture
- Location: tests\04-fees-attendance-lms.spec.ts:387:3

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
```

# Test source

```ts
  301 |     await page.goto("/student/fee-challans");
  302 |     await page.getByRole("button", { name: /pay now/i }).first().click();
  303 |     await page.getByRole("button", { name: /pay now/i }).last().click();
  304 |     await expect(page.getByText(/pending/i).first()).toBeVisible();
  305 |   });
  306 | 
  307 |   test("[FEE-011] Verify payment status after approval", async ({ request }) => {
  308 |     const ws = await createWorkspaceAdmin(request, "fee011");
  309 |     const s = await (
  310 |       await apiPost(request, "/api/admin/add-student", { name: "PaidStu11", email: uniqueEmail("paid11"), degree_program: "O-Level" }, ws.admin)
  311 |     ).json();
  312 |     const gen = await (
  313 |       await apiPost(
  314 |         request,
  315 |         "/api/admin/fee-challans/generate",
  316 |         { student_id: s.student_id, billing_period: "Dec 2026", due_date: "2026-12-25", custom_amount: 5000 },
  317 |         ws.admin,
  318 |       )
  319 |     ).json();
  320 |     await request.patch(`${BACKEND_URL}/api/admin/fee-challans/${gen.challan.challan_id}/status`, { data: { status: "Paid" } });
  321 |     const stuCh = await (await apiGet(request, `/api/student/${s.student_id}/fee-challans`)).json();
  322 |     expect(stuCh.challans[0].status).toBe("Paid");
  323 |   });
  324 | 
  325 |   test("[FEE-012] Student attempts to view another student's challan", async ({ request }) => {
  326 |     const ws = await createWorkspaceAdmin(request, "fee012");
  327 |     const s1 = await (
  328 |       await apiPost(request, "/api/admin/add-student", { name: "FS1", email: uniqueEmail("fs1"), degree_program: "O-Level" }, ws.admin)
  329 |     ).json();
  330 |     const s2 = await (
  331 |       await apiPost(request, "/api/admin/add-student", { name: "FS2", email: uniqueEmail("fs2"), degree_program: "O-Level" }, ws.admin)
  332 |     ).json();
  333 |     const res = await apiGet(request, `/api/student/${s2.student_id}/fee-challans`, {
  334 |       userId: s1.student_id,
  335 |       email: "fs1@qa.test",
  336 |       role: "student",
  337 |     });
  338 |     expect([401, 403]).toContain(res.status());
  339 |   });
  340 | 
  341 |   test("[FEE-013] Change payment instructions", async ({ request }) => {
  342 |     const ws = await createWorkspaceAdmin(request, "fee013");
  343 |     await apiPost(
  344 |       request,
  345 |       "/api/admin/fee-challans/settings",
  346 |       {
  347 |         payment_method: "Easypaisa / JazzCash",
  348 |         bank_name: "Easypaisa",
  349 |         account_title: "Academy Account",
  350 |         account_number: "0300-1234567",
  351 |         payment_instructions: "Send receipt on WhatsApp",
  352 |       },
  353 |       ws.admin,
  354 |     );
  355 |     const get = await (await apiGet(request, "/api/admin/fee-challans/settings", ws.admin)).json();
  356 |     expect(get.settings.payment_instructions).toBe("Send receipt on WhatsApp");
  357 |   });
  358 | 
  359 |   test("[FEE-014] Generate duplicate bulk challans for same billing period", async ({ request }) => {
  360 |     const ws = await createWorkspaceAdmin(request, "fee014");
  361 |     await apiPost(request, "/api/admin/add-student", { name: "DupBulk", email: uniqueEmail("db14"), degree_program: "O-Level" }, ws.admin);
  362 |     await apiPost(
  363 |       request,
  364 |       "/api/admin/fee-challans/generate-bulk",
  365 |       { billing_period: "Dec 2026", due_date: "2026-12-25", custom_amount: 5000 },
  366 |       ws.admin,
  367 |     );
  368 |     const second = await (
  369 |       await apiPost(
  370 |         request,
  371 |         "/api/admin/fee-challans/generate-bulk",
  372 |         { billing_period: "Dec 2026", due_date: "2026-12-25", custom_amount: 5000, reissue: false },
  373 |         ws.admin,
  374 |       )
  375 |     ).json();
  376 |     expect(second.issued.length).toBe(0);
  377 |     expect(second.skipped.length).toBeGreaterThanOrEqual(1);
  378 |   });
  379 | 
  380 |   test("[FEE-015] Verify fee report", async ({ request }) => {
  381 |     const ws = await createWorkspaceAdmin(request, "fee015");
  382 |     const res = await apiGet(request, "/api/admin/fee-challans", ws.admin);
  383 |     expect(res.status()).toBe(200);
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
> 401 |     expect(res.status()).toBe(200);
      |                          ^ Error: expect(received).toBe(expected) // Object.is equality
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
  484 |     const qid = qs.quiz.questions[0].question_id;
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
```