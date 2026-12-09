# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 04-fees-attendance-lms.spec.ts >> Modules 6-10: Attendance, Fees, LMS, Live, Messaging & Subscriptions >> [FEE-004] Generate bulk student challans
- Location: tests\04-fees-attendance-lms.spec.ts:183:3

# Error details

```
Error: expect(received).toBeGreaterThanOrEqual(expected)

Expected: >= 1
Received:    0
```

# Test source

```ts
  100 |     const ws = await createWorkspaceAdmin(request, "att008");
  101 |     const res = await apiGet(request, `/api/teacher/courses/${ws.courseId}/students`);
  102 |     expect(res.status()).toBe(200);
  103 |   });
  104 | 
  105 |   test("[ATT-009] Attempt attendance outside authorized workspace", async ({ request }) => {
  106 |     const wsB = await createWorkspaceAdmin(request, "att009B");
  107 |     const res = await apiPost(
  108 |       request,
  109 |       "/api/teacher/attendance",
  110 |       { courseId: wsB.courseId, attendance: [] },
  111 |       { userId: 999998, email: "other@qa.test", role: "teacher" },
  112 |     );
  113 |     expect([400, 401, 403]).toContain(res.status());
  114 |   });
  115 | 
  116 |   test("[ATT-010] Edit previously submitted attendance", async ({ request }) => {
  117 |     const ws = await createWorkspaceAdmin(request, "att010");
  118 |     const s = await (
  119 |       await apiPost(request, "/api/admin/add-student", { name: "S10", email: uniqueEmail("att10"), degree_program: "O-Level" }, ws.admin)
  120 |     ).json();
  121 |     await apiPost(request, "/api/teacher/attendance", {
  122 |       courseId: ws.courseId,
  123 |       attendance: [{ studentId: s.student_id, date: "2026-12-09", status: "Present" }],
  124 |     });
  125 |     const patchRes = await request.patch(`${BACKEND_URL}/api/teacher/attendance`, {
  126 |       data: { courseId: ws.courseId, studentId: s.student_id, date: "2026-12-09", status: "Absent" },
  127 |     });
  128 |     expect(patchRes.status()).toBe(200);
  129 |   });
  130 | 
  131 |   // ── 7. Fee Challans & Payments (FEE-001..FEE-015) ──
  132 |   test("[FEE-001] Configure per-course fee mode", async ({ request }) => {
  133 |     const ws = await createWorkspaceAdmin(request, "fee001");
  134 |     const res = await apiPost(
  135 |       request,
  136 |       "/api/admin/fee-challans/settings",
  137 |       { organization_name: "Alpha Tuition", fee_mode: "per_course", default_fee_pkr: 4500 },
  138 |       ws.admin,
  139 |     );
  140 |     expect(res.status()).toBe(200);
  141 |     const body = await res.json();
  142 |     expect(body.settings.fee_mode).toBe("per_course");
  143 |     expect(body.settings.default_fee_pkr).toBe(4500);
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
> 200 |     expect(body.issued.length).toBeGreaterThanOrEqual(1);
      |                                ^ Error: expect(received).toBeGreaterThanOrEqual(expected)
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
```