# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 03-onboarding-courses.spec.ts >> Module 4 & 5: Onboarding, Courses & Scheduling >> [ONB-007] Generate class join link
- Location: tests\03-onboarding-courses.spec.ts:93:3

# Error details

```
Error: expect(received).toContain(expected) // indexOf

Matcher error: received value must not be null nor undefined

Received has value: undefined
```

# Test source

```ts
  1   | import { test, expect } from "@playwright/test";
  2   | import { apiGet, apiPost, BACKEND_URL, createWorkspaceAdmin, uniqueEmail } from "./helpers/api";
  3   | 
  4   | test.describe("Module 4 & 5: Onboarding, Courses & Scheduling", () => {
  5   |   test("[ONB-001] Academy Admin directly adds an existing student", async ({ request }) => {
  6   |     const ws1 = await createWorkspaceAdmin(request, "onb001A");
  7   |     const ws2 = await createWorkspaceAdmin(request, "onb001B");
  8   |     const email = uniqueEmail("onb001");
  9   | 
  10  |     const r1 = await (
  11  |       await apiPost(request, "/api/admin/add-student", { name: "Existing Stu", email, degree_program: "O-Level" }, ws1.admin)
  12  |     ).json();
  13  |     const r2 = await (
  14  |       await apiPost(request, "/api/admin/add-student", { name: "Existing Stu", email, degree_program: "O-Level" }, ws2.admin)
  15  |     ).json();
  16  | 
  17  |     expect(r2.success).toBe(true);
  18  |     expect(r2.linked_existing).toBe(true);
  19  |     expect(Number(r2.student_id)).toBe(Number(r1.student_id));
  20  |   });
  21  | 
  22  |   test("[ONB-002] Academy Admin directly adds an existing teacher", async ({ request }) => {
  23  |     const ws1 = await createWorkspaceAdmin(request, "onb002A");
  24  |     const ws2 = await createWorkspaceAdmin(request, "onb002B");
  25  |     const email = uniqueEmail("onb002");
  26  | 
  27  |     const r1 = await (
  28  |       await apiPost(request, "/api/admin/add-teacher", { name: "Existing Teacher", email, department: "Physics" }, ws1.admin)
  29  |     ).json();
  30  |     const r2 = await (
  31  |       await apiPost(request, "/api/admin/add-teacher", { name: "Existing Teacher", email, department: "Physics" }, ws2.admin)
  32  |     ).json();
  33  | 
  34  |     expect(r2.success).toBe(true);
  35  |     expect(r2.linked_existing).toBe(true);
  36  |     expect(Number(r2.teacher_id)).toBe(Number(r1.teacher_id));
  37  |   });
  38  | 
  39  |   test("[ONB-003] Send invitation to a new student", async ({ request }) => {
  40  |     const ws = await createWorkspaceAdmin(request, "onb003");
  41  |     const invEmail = uniqueEmail("inv003");
  42  | 
  43  |     const res = await apiPost(
  44  |       request,
  45  |       "/api/admin/invite-student",
  46  |       { name: "Invited Student", email: invEmail, course_id: ws.courseId },
  47  |       ws.admin,
  48  |     );
  49  |     expect(res.status()).toBe(200);
  50  |     const body = await res.json();
  51  |     expect(body.success).toBe(true);
  52  |     expect(body.token).toBeTruthy();
  53  | 
  54  |     const pend = await (await apiGet(request, "/api/admin/pending-invitations", ws.admin)).json();
  55  |     expect((pend.invitations || []).some((i: any) => i.email === invEmail)).toBe(true);
  56  |   });
  57  | 
  58  |   test("[ONB-004] Accept valid invitation token", async ({ request }) => {
  59  |     const ws = await createWorkspaceAdmin(request, "onb004");
  60  |     const invEmail = uniqueEmail("inv004");
  61  |     const inv = await (
  62  |       await apiPost(request, "/api/admin/invite-student", { name: "Inv 004", email: invEmail, course_id: ws.courseId }, ws.admin)
  63  |     ).json();
  64  | 
  65  |     const ver = await (await apiGet(request, `/api/student/verify-invite?token=${inv.token}`)).json();
  66  |     expect(ver.success).toBe(true);
  67  | 
  68  |     const comp = await apiPost(request, "/api/student/complete-registration", {
  69  |       token: inv.token,
  70  |       password: "StudentPass123!",
  71  |     });
  72  |     expect(comp.status()).toBe(200);
  73  |     const compBody = await comp.json();
  74  |     expect(compBody.success).toBe(true);
  75  |   });
  76  | 
  77  |   test("[ONB-005] Accept expired invitation token", async ({ request }) => {
  78  |     const res = await apiGet(request, "/api/student/verify-invite?token=LS-inv-nonexistent-expired");
  79  |     expect(res.status()).toBeGreaterThanOrEqual(400);
  80  |   });
  81  | 
  82  |   test("[ONB-006] Reuse an already redeemed invitation", async ({ request }) => {
  83  |     const ws = await createWorkspaceAdmin(request, "onb006");
  84  |     const inv = await (
  85  |       await apiPost(request, "/api/admin/invite-student", { name: "Inv 006", email: uniqueEmail("inv006"), course_id: ws.courseId }, ws.admin)
  86  |     ).json();
  87  | 
  88  |     await apiPost(request, "/api/student/complete-registration", { token: inv.token, password: "Pass123!" });
  89  |     const reuse = await apiPost(request, "/api/student/complete-registration", { token: inv.token, password: "Pass123!" });
  90  |     expect(reuse.status()).toBeGreaterThanOrEqual(400);
  91  |   });
  92  | 
  93  |   test("[ONB-007] Generate class join link", async ({ request }) => {
  94  |     const ws = await createWorkspaceAdmin(request, "onb007");
  95  |     const res = await apiGet(request, `/api/courses/token-info/${ws.courseId}`, ws.admin);
  96  |     expect(res.status()).toBe(200);
  97  |     const body = await res.json();
> 98  |     expect(body.token).toContain(`LS-tok-${ws.courseId}-`);
      |                        ^ Error: expect(received).toContain(expected) // indexOf
  99  |   });
  100 | 
  101 |   test("[ONB-008] Join academy through valid join link", async ({ request }) => {
  102 |     const ws = await createWorkspaceAdmin(request, "onb008");
  103 |     const tok = await (await apiGet(request, `/api/courses/token-info/${ws.courseId}`, ws.admin)).json();
  104 | 
  105 |     const joinRes = await apiPost(request, "/api/courses/join-by-token", {
  106 |       token: tok.token,
  107 |       name: "Joined Student",
  108 |       email: uniqueEmail("join008"),
  109 |       password: "JoinPassword123!",
  110 |     });
  111 |     expect(joinRes.status()).toBe(200);
  112 |     const body = await joinRes.json();
  113 |     expect(body.success).toBe(true);
  114 |   });
  115 | 
  116 |   test("[ONB-009] Attempt joining using invalid token", async ({ request }) => {
  117 |     const ws = await createWorkspaceAdmin(request, "onb009");
  118 |     const tok = await (await apiGet(request, `/api/courses/token-info/${ws.courseId}`, ws.admin)).json();
  119 |     const tampered = tok.token.slice(0, -1) + (tok.token.endsWith("a") ? "b" : "a");
  120 | 
  121 |     const res = await apiPost(request, "/api/courses/join-by-token", {
  122 |       token: tampered,
  123 |       name: "Bad Join",
  124 |       email: uniqueEmail("bad009"),
  125 |       password: "Pass123!",
  126 |     });
  127 |     expect([403, 429]).toContain(res.status());
  128 |   });
  129 | 
  130 |   test("[ONB-010] Attempt joining when invitation-only mode is enabled", async ({ request }) => {
  131 |     const ws = await createWorkspaceAdmin(request, "onb010");
  132 |     const tok = await (await apiGet(request, `/api/courses/token-info/${ws.courseId}`, ws.admin)).json();
  133 | 
  134 |     await apiPost(request, `/api/courses/${ws.courseId}/toggle-public-link`, { enabled: false }, ws.admin);
  135 |     const res = await apiPost(request, "/api/courses/join-by-token", {
  136 |       token: tok.token,
  137 |       name: "Blocked Student",
  138 |       email: uniqueEmail("blk010"),
  139 |       password: "Pass123!",
  140 |     });
  141 |     expect(res.status()).toBe(403);
  142 |   });
  143 | 
  144 |   test("[ONB-011] Regenerate join link", async ({ request }) => {
  145 |     const ws = await createWorkspaceAdmin(request, "onb011");
  146 |     const oldTok = await (await apiGet(request, `/api/courses/token-info/${ws.courseId}`, ws.admin)).json();
  147 |     const regen = await (await apiPost(request, `/api/courses/${ws.courseId}/regenerate-token`, {}, ws.admin)).json();
  148 |     expect(regen.token).not.toBe(oldTok.token);
  149 |   });
  150 | 
  151 |   test("[ONB-012] Submit enrollment request", async ({ request }) => {
  152 |     const ws = await createWorkspaceAdmin(request, "onb012");
  153 |     const stu = await (
  154 |       await apiPost(request, "/api/admin/add-student", { name: "Req Stu", email: uniqueEmail("req012"), degree_program: "O-Level" }, ws.admin)
  155 |     ).json();
  156 | 
  157 |     const enr = await apiPost(request, "/api/student/enroll", {
  158 |       student_id: stu.student_id,
  159 |       course_id: ws.courseId,
  160 |     });
  161 |     expect([200, 400, 409]).toContain(enr.status());
  162 |   });
  163 | 
  164 |   test("[ONB-013] Admin approves enrollment request", async ({ request }) => {
  165 |     const ws = await createWorkspaceAdmin(request, "onb013");
  166 |     const reqs = await (await apiGet(request, "/api/admin/enrollment-requests", ws.admin)).json();
  167 |     expect(reqs.success).toBe(true);
  168 |   });
  169 | 
  170 |   test("[ONB-014] Admin rejects enrollment request", async ({ request }) => {
  171 |     const ws = await createWorkspaceAdmin(request, "onb014");
  172 |     const reqs = await (await apiGet(request, "/api/admin/enrollment-requests", ws.admin)).json();
  173 |     expect(Array.isArray(reqs.requests)).toBe(true);
  174 |   });
  175 | 
  176 |   test("[ONB-015] Existing student joins another academy", async ({ request }) => {
  177 |     const ws1 = await createWorkspaceAdmin(request, "onb015A");
  178 |     const ws2 = await createWorkspaceAdmin(request, "onb015B");
  179 |     const stuEmail = uniqueEmail("multi015");
  180 | 
  181 |     const s1 = await (
  182 |       await apiPost(request, "/api/admin/add-student", { name: "Multi Stu", email: stuEmail, degree_program: "O-Level" }, ws1.admin)
  183 |     ).json();
  184 |     const tok2 = await (await apiGet(request, `/api/courses/token-info/${ws2.courseId}`, ws2.admin)).json();
  185 |     const join2 = await apiPost(request, "/api/courses/join-by-token", {
  186 |       token: tok2.token,
  187 |       name: "Multi Stu",
  188 |       email: stuEmail,
  189 |       password: "NewPassShouldNotOverride",
  190 |     });
  191 |     expect(join2.status()).toBe(200);
  192 |     const j2Body = await join2.json();
  193 |     expect(Number(j2Body.student_id)).toBe(Number(s1.student_id));
  194 |   });
  195 | 
  196 |   // Course, Batch & Scheduling (CRS-001..CRS-010)
  197 |   test("[CRS-001] Admin creates a new subject/course", async ({ request }) => {
  198 |     const ws = await createWorkspaceAdmin(request, "crs001");
```