# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 01-auth.spec.ts >> Module 2: Authentication & Account Management >> [AUTH-010] Change password
- Location: tests\01-auth.spec.ts:174:3

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 404
```

# Test source

```ts
  85  |         email: uniqueEmail("nonexistent"),
  86  |         password: "AnyPassword123!",
  87  |       });
  88  |       expect(res.status()).toBe(401);
  89  |       const body = await res.json();
  90  |       expect(body.success).toBe(false);
  91  |     });
  92  |   });
  93  | 
  94  |   test("[AUTH-006] Verify automatic role detection", async ({ request }) => {
  95  |     const ws = await createWorkspaceAdmin(request, "auth006");
  96  |     const teacherEmail = uniqueEmail("teacher006");
  97  |     const studentEmail = uniqueEmail("student006");
  98  | 
  99  |     await test.step("Add teacher and student to workspace", async () => {
  100 |       const tRes = await apiPost(
  101 |         request,
  102 |         "/api/admin/add-teacher",
  103 |         { name: "Teacher 006", email: teacherEmail, department: "Science" },
  104 |         ws.admin,
  105 |       );
  106 |       expect(tRes.status()).toBe(200);
  107 |       const sRes = await apiPost(
  108 |         request,
  109 |         "/api/admin/add-student",
  110 |         { name: "Student 006", email: studentEmail, degree_program: "O-Level" },
  111 |         ws.admin,
  112 |       );
  113 |       expect(sRes.status()).toBe(200);
  114 |     });
  115 | 
  116 |     await test.step("Verify /api/user/login detects admin role automatically", async () => {
  117 |       const r = await apiPost(request, "/api/user/login", {
  118 |         email: ws.admin.email,
  119 |         password: ws.password,
  120 |       });
  121 |       expect(r.status()).toBe(200);
  122 |       const b = await r.json();
  123 |       expect(b.role).toBe("admin");
  124 |     });
  125 |   });
  126 | 
  127 |   test("[AUTH-007] Access protected dashboard without login", async ({ page }) => {
  128 |     await test.step("Clear storage and visit /admin/students", async () => {
  129 |       await page.goto("/login");
  130 |       await page.evaluate(() => {
  131 |         localStorage.clear();
  132 |         sessionStorage.clear();
  133 |       });
  134 |       await page.goto("/admin/students");
  135 |     });
  136 | 
  137 |     await test.step("Verify redirect to /login", async () => {
  138 |       await page.waitForURL(/\/login/, { timeout: 10_000 });
  139 |       expect(page.url()).toContain("/login");
  140 |     });
  141 |   });
  142 | 
  143 |   test("[AUTH-008] Logout from account", async ({ page, request }) => {
  144 |     const ws = await createWorkspaceAdmin(request, "auth008");
  145 |     const loginPage = new LoginPage(page);
  146 | 
  147 |     await test.step("Log in and click Sign Out", async () => {
  148 |       await loginPage.goto();
  149 |       await loginPage.login(ws.admin.email, ws.password);
  150 |       await page.waitForURL(/\/admin/);
  151 |       await page.getByRole("button", { name: /sign out/i }).first().click();
  152 |     });
  153 | 
  154 |     await test.step("Verify session cleared and redirected to /login", async () => {
  155 |       await page.waitForURL(/\/login/, { timeout: 10_000 });
  156 |       const loggedIn = await page.evaluate(() => localStorage.getItem("isLoggedIn"));
  157 |       expect(loggedIn).toBeNull();
  158 |     });
  159 |   });
  160 | 
  161 |   test("[AUTH-009] Access system using expired session", async ({ page }) => {
  162 |     await test.step("Simulate expired/missing session and reload /student/courses", async () => {
  163 |       await page.goto("/login");
  164 |       await page.evaluate(() => {
  165 |         localStorage.clear();
  166 |         sessionStorage.clear();
  167 |       });
  168 |       await page.goto("/student/courses");
  169 |       await page.waitForURL(/\/login/, { timeout: 10_000 });
  170 |       expect(page.url()).toContain("/login");
  171 |     });
  172 |   });
  173 | 
  174 |   test("[AUTH-010] Change password", async ({ request }) => {
  175 |     const ws = await createWorkspaceAdmin(request, "auth010");
  176 |     const newPassword = "NewQaPassword456!";
  177 | 
  178 |     await test.step("Change password via /api/user/change-password", async () => {
  179 |       const res = await apiPost(request, "/api/user/change-password", {
  180 |         role: "admin",
  181 |         userId: ws.admin.userId,
  182 |         oldPassword: ws.password,
  183 |         newPassword,
  184 |       });
> 185 |       expect(res.status()).toBe(200);
      |                            ^ Error: expect(received).toBe(expected) // Object.is equality
  186 |       const body = await res.json();
  187 |       expect(body.success).toBe(true);
  188 |     });
  189 | 
  190 |     await test.step("Verify new password works and old password fails", async () => {
  191 |       const ok = await apiPost(request, "/api/admin/login", {
  192 |         email: ws.admin.email,
  193 |         password: newPassword,
  194 |       });
  195 |       expect(ok.status()).toBe(200);
  196 | 
  197 |       const bad = await apiPost(request, "/api/admin/login", {
  198 |         email: ws.admin.email,
  199 |         password: ws.password,
  200 |       });
  201 |       expect(bad.status()).toBe(401);
  202 |     });
  203 |   });
  204 | });
  205 | 
```