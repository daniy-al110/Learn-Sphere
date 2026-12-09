# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 04-fees-attendance-lms.spec.ts >> Modules 6-10: Attendance, Fees, LMS, Live, Messaging & Subscriptions >> [ATT-010] Edit previously submitted attendance
- Location: tests\04-fees-attendance-lms.spec.ts:116:3

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 400
```

# Test source

```ts
  28  |       attendance: [{ studentId: s.student_id, date: "2026-12-09", status: "Present" }],
  29  |     });
  30  |     expect(res.status()).toBe(200);
  31  |   });
  32  | 
  33  |   test("[ATT-003] Mark student absent", async ({ request }) => {
  34  |     const ws = await createWorkspaceAdmin(request, "att003");
  35  |     const s = await (
  36  |       await apiPost(request, "/api/admin/add-student", { name: "S-Att3", email: uniqueEmail("satt3"), degree_program: "O-Level" }, ws.admin)
  37  |     ).json();
  38  |     const res = await apiPost(request, "/api/teacher/attendance", {
  39  |       courseId: ws.courseId,
  40  |       attendance: [{ studentId: s.student_id, date: "2026-12-09", status: "Absent" }],
  41  |     });
  42  |     expect(res.status()).toBe(200);
  43  |   });
  44  | 
  45  |   test("[ATT-004] Mark multiple students simultaneously", async ({ request }) => {
  46  |     const ws = await createWorkspaceAdmin(request, "att004");
  47  |     const s1 = await (
  48  |       await apiPost(request, "/api/admin/add-student", { name: "S1", email: uniqueEmail("att4a"), degree_program: "O-Level" }, ws.admin)
  49  |     ).json();
  50  |     const s2 = await (
  51  |       await apiPost(request, "/api/admin/add-student", { name: "S2", email: uniqueEmail("att4b"), degree_program: "O-Level" }, ws.admin)
  52  |     ).json();
  53  |     const res = await apiPost(request, "/api/teacher/attendance", {
  54  |       courseId: ws.courseId,
  55  |       attendance: [
  56  |         { studentId: s1.student_id, date: "2026-12-09", status: "Present" },
  57  |         { studentId: s2.student_id, date: "2026-12-09", status: "Absent" },
  58  |       ],
  59  |     });
  60  |     expect(res.status()).toBe(200);
  61  |   });
  62  | 
  63  |   test("[ATT-005] Submit attendance twice", async ({ request }) => {
  64  |     const ws = await createWorkspaceAdmin(request, "att005");
  65  |     const s = await (
  66  |       await apiPost(request, "/api/admin/add-student", { name: "S5", email: uniqueEmail("att5"), degree_program: "O-Level" }, ws.admin)
  67  |     ).json();
  68  |     await apiPost(request, "/api/teacher/attendance", {
  69  |       courseId: ws.courseId,
  70  |       attendance: [{ studentId: s.student_id, date: "2026-12-09", status: "Present" }],
  71  |     });
  72  |     const r2 = await apiPost(request, "/api/teacher/attendance", {
  73  |       courseId: ws.courseId,
  74  |       attendance: [{ studentId: s.student_id, date: "2026-12-09", status: "Absent" }],
  75  |     });
  76  |     expect([200, 409]).toContain(r2.status());
  77  |   });
  78  | 
  79  |   test("[ATT-006] Teacher attempts attendance for unassigned course", async ({ request }) => {
  80  |     const ws = await createWorkspaceAdmin(request, "att006");
  81  |     const res = await apiPost(
  82  |       request,
  83  |       "/api/teacher/attendance",
  84  |       { courseId: ws.courseId, attendance: [] },
  85  |       { userId: 999999, email: "stranger@qa.test", role: "teacher" },
  86  |     );
  87  |     expect([400, 401, 403]).toContain(res.status());
  88  |   });
  89  | 
  90  |   test("[ATT-007] View student attendance history", async ({ request }) => {
  91  |     const ws = await createWorkspaceAdmin(request, "att007");
  92  |     const s = await (
  93  |       await apiPost(request, "/api/admin/add-student", { name: "S7", email: uniqueEmail("att7"), degree_program: "O-Level" }, ws.admin)
  94  |     ).json();
  95  |     const res = await apiGet(request, `/api/student/attendance/${s.student_id}`);
  96  |     expect(res.status()).toBe(200);
  97  |   });
  98  | 
  99  |   test("[ATT-008] Generate attendance report", async ({ request }) => {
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
> 128 |     expect(patchRes.status()).toBe(200);
      |                               ^ Error: expect(received).toBe(expected) // Object.is equality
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
```