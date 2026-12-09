# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 01-auth.spec.ts >> Module 2: Authentication & Account Management >> [AUTH-001] Register a new user with valid details
- Location: tests\01-auth.spec.ts:5:3

# Error details

```
Error: page.goto: net::ERR_CONNECTION_REFUSED at http://localhost:4000/
Call log:
  - navigating to "http://localhost:4000/", waiting until "load"

```

# Test source

```ts
  1   | import { test, expect } from "@playwright/test";
  2   | import { BACKEND_URL, LoginPage, apiPost, createWorkspaceAdmin, uniqueEmail } from "./helpers/api";
  3   | 
  4   | test.describe("Module 2: Authentication & Account Management", () => {
  5   |   test("[AUTH-001] Register a new user with valid details", async ({ page }) => {
  6   |     const email = uniqueEmail("auth001");
  7   |     await test.step("Open landing page and launch Quick Start Class modal", async () => {
> 8   |       await page.goto("/");
      |                  ^ Error: page.goto: net::ERR_CONNECTION_REFUSED at http://localhost:4000/
  9   |       await page.getByRole("button", { name: /Register Academy & Start Class/i }).first().click();
  10  |     });
  11  | 
  12  |     await test.step("Fill academy signup details and submit", async () => {
  13  |       await page.getByPlaceholder("e.g. Apex Tuition Center").fill("QA Horizon Academy");
  14  |       await page.getByPlaceholder("e.g. Muhammad Daniyal").fill("QA Founder");
  15  |       await page.getByPlaceholder("admin@academy.edu.pk").fill(email);
  16  |       await page.getByPlaceholder("••••••••").fill("StrongPass123!");
  17  |       await page.getByPlaceholder(/Matric Mathematics/i).fill("Physics O-Level");
  18  |       await page.getByRole("button", { name: /Create Account & Launch Workspace/i }).click();
  19  |     });
  20  | 
  21  |     await test.step("Verify account and workspace created", async () => {
  22  |       await page.waitForTimeout(1500);
  23  |       const loginRes = await page.request.post(`${BACKEND_URL}/api/admin/login`, {
  24  |         data: { email, password: "StrongPass123!" },
  25  |       });
  26  |       expect(loginRes.status()).toBe(200);
  27  |       const body = await loginRes.json();
  28  |       expect(body.success).toBe(true);
  29  |     });
  30  |   });
  31  | 
  32  |   test("[AUTH-002] Register using an existing email", async ({ request }) => {
  33  |     const ws = await createWorkspaceAdmin(request, "auth002");
  34  |     await test.step("Attempt duplicate signup with existing admin email", async () => {
  35  |       const dup = await apiPost(request, "/api/admin/signup", {
  36  |         name: "Duplicate Admin",
  37  |         email: ws.admin.email,
  38  |         password: "Password123!",
  39  |         academy_name: "Dup Academy",
  40  |       });
  41  |       expect(dup.status()).toBe(409);
  42  |       const body = await dup.json();
  43  |       expect(body.success).toBe(false);
  44  |     });
  45  |   });
  46  | 
  47  |   test("[AUTH-003] Login with valid credentials", async ({ page, request }) => {
  48  |     const ws = await createWorkspaceAdmin(request, "auth003");
  49  |     const loginPage = new LoginPage(page);
  50  | 
  51  |     await test.step("Navigate to /login and sign in with valid credentials", async () => {
  52  |       await loginPage.goto();
  53  |       await loginPage.login(ws.admin.email, ws.password);
  54  |     });
  55  | 
  56  |     await test.step("Verify redirect to /admin dashboard", async () => {
  57  |       await page.waitForURL(/\/admin/, { timeout: 15_000 });
  58  |       expect(page.url()).toContain("/admin");
  59  |     });
  60  |   });
  61  | 
  62  |   test("[AUTH-004] Login with incorrect password", async ({ page, request }) => {
  63  |     const ws = await createWorkspaceAdmin(request, "auth004");
  64  |     const loginPage = new LoginPage(page);
  65  | 
  66  |     await test.step("Submit login with wrong password", async () => {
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
```