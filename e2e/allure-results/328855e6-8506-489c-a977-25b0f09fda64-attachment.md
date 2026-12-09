# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 04-fees-attendance-lms.spec.ts >> Modules 6-10: Attendance, Fees, LMS, Live, Messaging & Subscriptions >> [FEE-007] Download challan PDF
- Location: tests\04-fees-attendance-lms.spec.ts:231:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('button', { name: 'PDF' }).first()
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('button', { name: 'PDF' }).first() with timeout 10000ms
  - waiting for getByRole('button', { name: 'PDF' }).first()

```

```yaml
- complementary:
  - link "LearnSphere LMS Academy Portal":
    - /url: /
    - text: LearnSphere LMS
    - paragraph: Academy Portal
  - text: A
  - paragraph: Admin fee007
  - text: WORKSPACE ADMIN
  - navigation:
    - link "Dashboard":
      - /url: /admin/dashboard
    - link "Academy Plan (10+)":
      - /url: /admin/plan
    - link "Messages":
      - /url: /admin/messages
  - button "Sign Out"
- banner:
  - text: LMS Cloud Welcome
  - button "Toggle Theme Mode"
  - button "Notifications"
  - button "AF"
  - paragraph: Admin fee007
  - text: SUPER ADMIN
  - link "Change Password":
    - /url: /admin/change-password
  - button "Sign Out"
- main:
  - heading "Access Restricted" [level=2]
  - paragraph:
    - text: Your account does not have the designated database permission (
    - code: MANAGE_FINANCE
    - text: ) to access this administrative module.
- alert
```

# Test source

```ts
  144 |   });
  145 | 
  146 |   test("[FEE-002] Configure flat monthly fee mode", async ({ request }) => {
  147 |     const ws = await createWorkspaceAdmin(request, "fee002");
  148 |     const res = await apiPost(
  149 |       request,
  150 |       "/api/admin/fee-challans/settings",
  151 |       { organization_name: "Beta Coaching", fee_mode: "flat_monthly", default_fee_pkr: 12000 },
  152 |       ws.admin,
  153 |     );
  154 |     expect(res.status()).toBe(200);
  155 |     const body = await res.json();
  156 |     expect(body.settings.fee_mode).toBe("flat_monthly");
  157 |   });
  158 | 
  159 |   test("[FEE-003] Generate individual student challan", async ({ request }) => {
  160 |     const ws = await createWorkspaceAdmin(request, "fee003");
  161 |     await apiPost(
  162 |       request,
  163 |       "/api/admin/fee-challans/settings",
  164 |       { organization_name: "Prime O-Level Academy", fee_mode: "flat_monthly", default_fee_pkr: 8500, payment_method: "Raast" },
  165 |       ws.admin,
  166 |     );
  167 |     const s = await (
  168 |       await apiPost(request, "/api/admin/add-student", { name: "Fee Stu 3", email: uniqueEmail("fee3"), degree_program: "O-Level" }, ws.admin)
  169 |     ).json();
  170 | 
  171 |     const gen = await apiPost(
  172 |       request,
  173 |       "/api/admin/fee-challans/generate",
  174 |       { student_id: s.student_id, billing_period: "Monthly Fee - Dec 2026", due_date: "2026-12-25" },
  175 |       ws.admin,
  176 |     );
  177 |     expect(gen.status()).toBe(200);
  178 |     const body = await gen.json();
  179 |     expect(body.challan.organization_name).toBe("Prime O-Level Academy");
  180 |     expect(body.challan.amount).toBe(8500);
  181 |   });
  182 | 
  183 |   test("[FEE-004] Generate bulk student challans", async ({ request }) => {
  184 |     const ws = await createWorkspaceAdmin(request, "fee004");
  185 |     await apiPost(
  186 |       request,
  187 |       "/api/admin/fee-challans/settings",
  188 |       { organization_name: "Bulk Academy", fee_mode: "flat_monthly", default_fee_pkr: 6000 },
  189 |       ws.admin,
  190 |     );
  191 |     await apiPost(request, "/api/admin/add-student", { name: "Bulk S1", email: uniqueEmail("bs1"), degree_program: "O-Level" }, ws.admin);
  192 |     const res = await apiPost(
  193 |       request,
  194 |       "/api/admin/fee-challans/generate-bulk",
  195 |       { billing_period: "Monthly Fee - Dec 2026", due_date: "2026-12-25" },
  196 |       ws.admin,
  197 |     );
  198 |     expect(res.status()).toBe(200);
  199 |     const body = await res.json();
  200 |     expect(body.issued.length).toBeGreaterThanOrEqual(1);
  201 |   });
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
> 244 |     await expect(page.getByRole("button", { name: "PDF" }).first()).toBeVisible({ timeout: 10_000 });
      |                                                                     ^ Error: expect(locator).toBeVisible() failed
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
```