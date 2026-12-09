# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 03-onboarding-courses.spec.ts >> Module 4 & 5: Onboarding, Courses & Scheduling >> [ONB-002] Academy Admin directly adds an existing teacher
- Location: tests\03-onboarding-courses.spec.ts:22:3

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined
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
> 35  |     expect(r2.linked_existing).toBe(true);
      |                                ^ Error: expect(received).toBe(expected) // Object.is equality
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
  98  |     expect(body.token).toContain(`LS-tok-${ws.courseId}-`);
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
```