# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 01-auth.spec.ts >> Module 2: Authentication & Account Management >> [AUTH-009] Access system using expired session
- Location: tests\01-auth.spec.ts:165:3

# Error details

```
Error: page.goto: net::ERR_CONNECTION_REFUSED at http://localhost:4000/login
Call log:
  - navigating to "http://localhost:4000/login", waiting until "load"

```

# Test source

```ts
  67  |       await loginPage.goto();
  68  |       await loginPage.login(ws.admin.email, "WrongPassword999!");
  69  |     });
  70  | 
  71  |     await test.step("Verify authentication rejected and user stays on /login", async () => {
  72  |       await page.waitForTimeout(1000);
  73  |       expect(page.url()).toContain("/login");
  74  |       const res = await apiPost(request, "/api/user/login", {
  75  |         email: ws.admin.email,
  76  |         password: "WrongPassword999!",
  77  |       });
  78  |       expect(res.status()).toBe(401);
  79  |     });
  80  |   });
  81  | 
  82  |   test("[AUTH-005] Login using unregistered email", async ({ request }) => {
  83  |     await test.step("Attempt login with unregistered email", async () => {
  84  |       const res = await apiPost(request, "/api/user/login", {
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
  152 |       const confirmBtn = page.getByRole("button", { name: /^(sign out|confirm|yes)$/i }).last();
  153 |       if (await confirmBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
  154 |         await confirmBtn.click();
  155 |       }
  156 |     });
  157 | 
  158 |     await test.step("Verify session cleared and redirected to /login", async () => {
  159 |       await page.waitForURL(/\/login/, { timeout: 10_000 });
  160 |       const loggedIn = await page.evaluate(() => localStorage.getItem("isLoggedIn"));
  161 |       expect(loggedIn).toBeNull();
  162 |     });
  163 |   });
  164 | 
  165 |   test("[AUTH-009] Access system using expired session", async ({ page }) => {
  166 |     await test.step("Simulate expired/missing session and reload /student/courses", async () => {
> 167 |       await page.goto("/login");
      |                  ^ Error: page.goto: net::ERR_CONNECTION_REFUSED at http://localhost:4000/login
  168 |       await page.evaluate(() => {
  169 |         localStorage.clear();
  170 |         sessionStorage.clear();
  171 |       });
  172 |       await page.goto("/student/courses");
  173 |       await page.waitForURL(/\/login/, { timeout: 10_000 });
  174 |       expect(page.url()).toContain("/login");
  175 |     });
  176 |   });
  177 | 
  178 |   test("[AUTH-010] Change password", async ({ request }) => {
  179 |     const ws = await createWorkspaceAdmin(request, "auth010");
  180 |     const newPassword = "NewQaPassword456!";
  181 | 
  182 |     await test.step("Change password via /api/user/change-password", async () => {
  183 |       const res = await apiPost(request, "/api/user/change-password", {
  184 |         role: "admin",
  185 |         userId: ws.admin.userId,
  186 |         oldPassword: ws.password,
  187 |         newPassword,
  188 |       });
  189 |       expect(res.status()).toBe(200);
  190 |       const body = await res.json();
  191 |       expect(body.success).toBe(true);
  192 |     });
  193 | 
  194 |     await test.step("Verify new password works and old password fails", async () => {
  195 |       const ok = await apiPost(request, "/api/admin/login", {
  196 |         email: ws.admin.email,
  197 |         password: newPassword,
  198 |       });
  199 |       expect(ok.status()).toBe(200);
  200 | 
  201 |       const bad = await apiPost(request, "/api/admin/login", {
  202 |         email: ws.admin.email,
  203 |         password: ws.password,
  204 |       });
  205 |       expect(bad.status()).toBe(401);
  206 |     });
  207 |   });
  208 | });
  209 | 
  210 | 
```