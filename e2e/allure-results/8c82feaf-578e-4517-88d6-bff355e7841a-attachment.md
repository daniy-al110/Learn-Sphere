# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 04-fees-attendance-lms.spec.ts >> Modules 6-10: Attendance, Fees, LMS, Live, Messaging & Subscriptions >> [FEE-010] Reject invalid payment submission
- Location: tests\04-fees-attendance-lms.spec.ts:288:3

# Error details

```
Test timeout of 45000ms exceeded.
```

```
Error: locator.click: Test timeout of 45000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: /pay now/i }).first()

```

# Page snapshot

```yaml
- generic [active] [ref=f1e1]:
  - generic [ref=f1e2]:
    - complementary [ref=f1e3]:
      - link "LearnSphere LMS Academy Portal" [ref=f1e5] [cursor=pointer]:
        - /url: /
        - generic [ref=f1e10]:
          - generic [ref=f1e11]:
            - generic [ref=f1e12]: LearnSphere
            - generic [ref=f1e13]: LMS
          - paragraph [ref=f1e14]: Academy Portal
      - generic [ref=f1e15]:
        - generic [ref=f1e16]: I
        - generic [ref=f1e20]:
          - paragraph [ref=f1e22]: InvPay10
          - generic [ref=f1e23]: STUDENT
      - navigation [ref=f1e24]:
        - link "Dashboard" [ref=f1e25] [cursor=pointer]:
          - /url: /student/landing
        - link "Courses" [ref=f1e33] [cursor=pointer]:
          - /url: /student/courses
        - link "Attendance" [ref=f1e38] [cursor=pointer]:
          - /url: /student/attendance
        - link "Quizzes" [ref=f1e43] [cursor=pointer]:
          - /url: /student/quizzes
        - link "Assignments" [ref=f1e48] [cursor=pointer]:
          - /url: /student/assignments
        - link "Lectures" [ref=f1e54] [cursor=pointer]:
          - /url: /student/lectures
        - link "Reviews" [ref=f1e60] [cursor=pointer]:
          - /url: /student/reviews
        - link "Transcript" [ref=f1e65] [cursor=pointer]:
          - /url: /student/transcript
        - link "Schedule" [ref=f1e71] [cursor=pointer]:
          - /url: /student/schedule
        - link "My Meetings" [ref=f1e76] [cursor=pointer]:
          - /url: /student/meetings
        - link "Messages" [ref=f1e82] [cursor=pointer]:
          - /url: /student/messages
        - link "Fee Challans" [ref=f1e87] [cursor=pointer]:
          - /url: /student/fee-challans
        - link "Change Password" [ref=f1e94] [cursor=pointer]:
          - /url: /student/change-password
      - button "Sign Out" [ref=f1e102] [cursor=pointer]
    - generic [ref=f1e107]:
      - banner [ref=f1e108]:
        - generic [ref=f1e109]:
          - generic [ref=f1e110]: LMS Cloud
          - generic [ref=f1e113]: Welcome Student
        - generic [ref=f1e114]:
          - button "Toggle Theme Mode" [ref=f1e115] [cursor=pointer]
          - button "Notifications" [ref=f1e118] [cursor=pointer]
          - generic [ref=f1e123]:
            - button "I" [ref=f1e124] [cursor=pointer]
            - generic:
              - generic:
                - paragraph: InvPay10
                - generic: student
              - link "Change Password":
                - /url: /student/change-password
              - button "Sign Out"
      - main [ref=f1e125]:
        - generic [ref=f1e126]:
          - generic [ref=f1e127]:
            - generic [ref=f1e128]:
              - heading "Fee Challans" [level=2] [ref=f1e129]
              - paragraph [ref=f1e130]: View, print, and pay your academy fee challans.
            - button "Refresh" [ref=f1e131] [cursor=pointer]
          - generic [ref=f1e137]: "invalid input syntax for type integer: \"undefined\""
  - alert [ref=f1e139]
```

# Test source

```ts
  202 | 
  203 |   test("[FEE-005] Apply custom student fee amount", async ({ request }) => {
  204 |     const ws = await createWorkspaceAdmin(request, "fee005");
  205 |     const s = await (
  206 |       await apiPost(request, "/api/admin/add-student", { name: "Custom Fee Stu", email: uniqueEmail("cf5"), degree_program: "O-Level" }, ws.admin)
  207 |     ).json();
  208 |     const gen = await apiPost(
  209 |       request,
  210 |       "/api/admin/fee-challans/generate",
  211 |       { student_id: s.student_id, billing_period: "Dec 2026", due_date: "2026-12-25", custom_amount: 14500 },
  212 |       ws.admin,
  213 |     );
  214 |     expect(gen.status()).toBe(200);
  215 |     const body = await gen.json();
  216 |     expect(body.challan.amount).toBe(14500);
  217 |   });
  218 | 
  219 |   test("[FEE-006] Update academy branding", async ({ request }) => {
  220 |     const ws = await createWorkspaceAdmin(request, "fee006");
  221 |     await apiPost(
  222 |       request,
  223 |       "/api/admin/fee-challans/settings",
  224 |       { organization_name: "Starlight Coaching Center" },
  225 |       ws.admin,
  226 |     );
  227 |     const get = await (await apiGet(request, "/api/admin/fee-challans/settings", ws.admin)).json();
  228 |     expect(get.settings.organization_name).toBe("Starlight Coaching Center");
  229 |   });
  230 | 
  231 |   test("[FEE-007] Download challan PDF", async ({ page, request }) => {
  232 |     const ws = await createWorkspaceAdmin(request, "fee007");
  233 |     const s = await (
  234 |       await apiPost(request, "/api/admin/add-student", { name: "PDF Stu", email: uniqueEmail("pdf7"), degree_program: "O-Level" }, ws.admin)
  235 |     ).json();
  236 |     await apiPost(
  237 |       request,
  238 |       "/api/admin/fee-challans/generate",
  239 |       { student_id: s.student_id, billing_period: "Dec 2026", due_date: "2026-12-25", custom_amount: 7000 },
  240 |       ws.admin,
  241 |     );
  242 |     await seedSessionInBrowser(page, ws.admin);
  243 |     await page.goto("/admin/fee-challans");
  244 |     await expect(page.getByRole("button", { name: "PDF" }).first()).toBeVisible({ timeout: 10_000 });
  245 |   });
  246 | 
  247 |   test("[FEE-008] Submit transaction reference", async ({ request }) => {
  248 |     const ws = await createWorkspaceAdmin(request, "fee008");
  249 |     const s = await (
  250 |       await apiPost(request, "/api/admin/add-student", { name: "Ref Stu", email: uniqueEmail("ref8"), degree_program: "O-Level" }, ws.admin)
  251 |     ).json();
  252 |     const gen = await (
  253 |       await apiPost(
  254 |         request,
  255 |         "/api/admin/fee-challans/generate",
  256 |         { student_id: s.student_id, billing_period: "Dec 2026", due_date: "2026-12-25", custom_amount: 5000 },
  257 |         ws.admin,
  258 |       )
  259 |     ).json();
  260 | 
  261 |     const payRes = await apiPost(request, `/api/student/fee-challans/${gen.challan.challan_id}/pay`, {
  262 |       amount: 5000,
  263 |       payment_method: "Raast",
  264 |       transaction_ref: "RAAST-998877",
  265 |     });
  266 |     expect(payRes.status()).toBe(200);
  267 |   });
  268 | 
  269 |   test("[FEE-009] Admin reviews payment submission", async ({ request }) => {
  270 |     const ws = await createWorkspaceAdmin(request, "fee009");
  271 |     const s = await (
  272 |       await apiPost(request, "/api/admin/add-student", { name: "Rev Stu", email: uniqueEmail("rev9"), degree_program: "O-Level" }, ws.admin)
  273 |     ).json();
  274 |     const gen = await (
  275 |       await apiPost(
  276 |         request,
  277 |         "/api/admin/fee-challans/generate",
  278 |         { student_id: s.student_id, billing_period: "Dec 2026", due_date: "2026-12-25", custom_amount: 5000 },
  279 |         ws.admin,
  280 |       )
  281 |     ).json();
  282 |     const patchRes = await request.patch(`${BACKEND_URL}/api/admin/fee-challans/${gen.challan.challan_id}/status`, {
  283 |       data: { status: "Paid" },
  284 |     });
  285 |     expect(patchRes.status()).toBe(200);
  286 |   });
  287 | 
  288 |   test("[FEE-010] Reject invalid payment submission", async ({ page, request }) => {
  289 |     const ws = await createWorkspaceAdmin(request, "fee010");
  290 |     const email = uniqueEmail("invpay10");
  291 |     const s = await (
  292 |       await apiPost(request, "/api/admin/add-student", { name: "InvPay10", email, degree_program: "O-Level" }, ws.admin)
  293 |     ).json();
  294 |     await apiPost(
  295 |       request,
  296 |       "/api/admin/fee-challans/generate",
  297 |       { student_id: s.student_id, billing_period: "Dec 2026", due_date: "2026-12-25", custom_amount: 5000 },
  298 |       ws.admin,
  299 |     );
  300 |     await seedSessionInBrowser(page, { userId: s.student_id, email, role: "student", name: "InvPay10" });
  301 |     await page.goto("/student/fee-challans");
> 302 |     await page.getByRole("button", { name: /pay now/i }).first().click();
      |                                                                  ^ Error: locator.click: Test timeout of 45000ms exceeded.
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
  401 |     expect(res.status()).toBe(200);
  402 |   });
```