# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 02-tenancy-security.spec.ts >> Module 3 & 11: Multi-Tenant Workspace Isolation & Security >> [SEC-014] Attempt duplicate payment processing
- Location: tests\02-tenancy-security.spec.ts:398:3

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 400
```

# Test source

```ts
  311 |         ws.admin,
  312 |       );
  313 |       expect(res.status()).toBe(200);
  314 |     });
  315 |   });
  316 | 
  317 |   test("[SEC-008] Upload unsupported file type", async ({ request }) => {
  318 |     await test.step("Attempt invalid file upload on assignment submit", async () => {
  319 |       const res = await request.post(`${BACKEND_URL}/api/student/assignment/999999/submit`, {
  320 |         multipart: {
  321 |           student_id: "1",
  322 |           assignment_file: {
  323 |             name: "malware.exe",
  324 |             mimeType: "application/x-msdownload",
  325 |             buffer: Buffer.from("MZ-fake-exe"),
  326 |           },
  327 |         },
  328 |       });
  329 |       expect([400, 404, 415, 500]).toContain(res.status());
  330 |     });
  331 |   });
  332 | 
  333 |   test("[SEC-009] Upload file exceeding size limit", async ({ request }) => {
  334 |     await test.step("Verify server rejects >10MB upload", async () => {
  335 |       const bigBuf = Buffer.alloc(11 * 1024 * 1024, "a");
  336 |       const res = await request.post(`${BACKEND_URL}/api/student/assignment/999999/submit`, {
  337 |         multipart: {
  338 |           student_id: "1",
  339 |           assignment_file: {
  340 |             name: "huge.pdf",
  341 |             mimeType: "application/pdf",
  342 |             buffer: bigBuf,
  343 |           },
  344 |         },
  345 |       });
  346 |       expect(res.status()).toBeGreaterThanOrEqual(400);
  347 |     });
  348 |   });
  349 | 
  350 |   test("[SEC-010] Repeated login attempts", async ({ request }) => {
  351 |     await test.step("Send 5 rapid failed logins", async () => {
  352 |       let lastStatus = 0;
  353 |       for (let i = 0; i < 5; i++) {
  354 |         const res = await apiPost(request, "/api/user/login", {
  355 |           email: "nonexistent-rate@qa-academy.test",
  356 |           password: "wrong",
  357 |         });
  358 |         lastStatus = res.status();
  359 |       }
  360 |       expect([401, 429]).toContain(lastStatus);
  361 |     });
  362 |   });
  363 | 
  364 |   test("[SEC-011] Repeated invitation token attempts", async ({ request }) => {
  365 |     const ws = await createWorkspaceAdmin(request, "sec011");
  366 |     await test.step("Send 4 invalid token join attempts from same IP", async () => {
  367 |       let statuses: number[] = [];
  368 |       for (let i = 0; i < 4; i++) {
  369 |         const res = await apiPost(request, "/api/courses/join-by-token", {
  370 |           token: `LS-tok-${ws.courseId}-invalid${i}`,
  371 |           name: "Attacker",
  372 |           email: uniqueEmail("atk"),
  373 |           password: "Password123!",
  374 |         });
  375 |         statuses.push(res.status());
  376 |       }
  377 |       expect(statuses.some((s) => s === 403 || s === 429)).toBe(true);
  378 |     });
  379 |   });
  380 | 
  381 |   test("[SEC-012] Access private file without authorization", async ({ request }) => {
  382 |     await test.step("Verify unauthenticated file/submission lookup is rejected", async () => {
  383 |       const res = await request.get(`${BACKEND_URL}/api/teacher/assignment/999999/submissions`);
  384 |       expect([401, 403, 404, 500]).toContain(res.status());
  385 |     });
  386 |   });
  387 | 
  388 |   test("[SEC-013] Verify workspace data isolation at database level", async ({ request }) => {
  389 |     const wsA = await createWorkspaceAdmin(request, "sec013A");
  390 |     const wsB = await createWorkspaceAdmin(request, "sec013B");
  391 |     await test.step("Verify enrollments and challans do not leak between workspaces", async () => {
  392 |       const eA = await (await apiGet(request, "/api/admin/enrollments", wsA.admin)).json();
  393 |       const idsA = (eA.enrollments || []).map((e: any) => Number(e.course_id));
  394 |       expect(idsA).not.toContain(Number(wsB.courseId));
  395 |     });
  396 |   });
  397 | 
  398 |   test("[SEC-014] Attempt duplicate payment processing", async ({ request }) => {
  399 |     const ws = await createWorkspaceAdmin(request, "sec014");
  400 |     const stu = await (
  401 |       await apiPost(request, "/api/admin/add-student", { name: "PayStu", email: uniqueEmail("paystu"), degree_program: "O-Level" }, ws.admin)
  402 |     ).json();
  403 | 
  404 |     await test.step("Generate challan and attempt duplicate generation for same period", async () => {
  405 |       const g1 = await apiPost(
  406 |         request,
  407 |         "/api/admin/fee-challans/generate",
  408 |         { student_id: stu.student_id, billing_period: "Monthly Fee - Dec 2026", due_date: "2026-12-20", custom_amount: 5000 },
  409 |         ws.admin,
  410 |       );
> 411 |       expect(g1.status()).toBe(200);
      |                           ^ Error: expect(received).toBe(expected) // Object.is equality
  412 | 
  413 |       const g2 = await apiPost(
  414 |         request,
  415 |         "/api/admin/fee-challans/generate",
  416 |         { student_id: stu.student_id, billing_period: "Monthly Fee - Dec 2026", due_date: "2026-12-20", custom_amount: 5000, reissue: false },
  417 |         ws.admin,
  418 |       );
  419 |       expect(g2.status()).toBe(409);
  420 |     });
  421 |   });
  422 | 
  423 |   test("[SEC-015] Verify sensitive credentials in frontend bundle", async ({ page }) => {
  424 |     await test.step("Load /login and check HTML does not expose service_role or SMTP secrets", async () => {
  425 |       const res = await page.goto("/login");
  426 |       const html = await res?.text();
  427 |       expect(html).not.toContain("SUPABASE_SERVICE_ROLE_KEY");
  428 |       expect(html).not.toContain("SMTP_PASS");
  429 |     });
  430 |   });
  431 | });
  432 | 
```