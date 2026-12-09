# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 01-auth.spec.ts >> Module 2: Authentication & Account Management >> [AUTH-004] Login with incorrect password
- Location: tests\01-auth.spec.ts:62:3

# Error details

```
Test timeout of 45000ms exceeded.
```

```
Error: locator.click: Test timeout of 45000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: /sign in|login/i }).first()

```

# Page snapshot

```yaml
- generic [ref=e1]:
  - generic [ref=e2]:
    - banner [ref=e3]:
      - link "Back to Landing Page" [ref=e4] [cursor=pointer]:
        - /url: /
      - link "LearnSphere" [ref=e8] [cursor=pointer]:
        - /url: /
    - main [ref=e14]:
      - generic [ref=e15]:
        - generic [ref=e16]:
          - generic [ref=e17]: INSTITUTIONAL ACCESS
          - generic [ref=e22]: Server Online
        - generic [ref=e25]:
          - heading "Sign In to Portal" [level=2] [ref=e26]
          - paragraph [ref=e28]: Unified auto-detection for Students, Faculty & Administrators.
        - generic [ref=e30]:
          - generic [ref=e31]:
            - generic [ref=e32]: Institutional Email
            - textbox "Institutional Email" [ref=e34]:
              - /placeholder: name@learnsphere.com
              - text: admin_auth004.1796808186998.2633@qa-academy.test
          - generic [ref=e35]:
            - generic [ref=e36]:
              - generic [ref=e37]: Password
              - button "Forgot Password?" [ref=e38]
            - generic [ref=e39]:
              - textbox "Password" [active] [ref=e40]:
                - /placeholder: ••••••••
                - text: WrongPassword999!
              - button "Show password" [ref=e41] [cursor=pointer]
          - button "Access Dashboard" [ref=e45] [cursor=pointer]
        - generic [ref=e49]:
          - generic [ref=e50]: 256-Bit TLS Encrypted
          - generic [ref=e54]: Campus Support
    - contentinfo [ref=e58]: LearnSphere LMS Cloud • Secure Institutional Single Sign-On
  - alert [ref=e59]
```

# Test source

```ts
  1   | import { type APIRequestContext, type Page, expect } from "@playwright/test";
  2   | 
  3   | export const BACKEND_URL = "http://localhost:3005";
  4   | 
  5   | export interface AuthContext {
  6   |   userId: number | string;
  7   |   email: string;
  8   |   role: "admin" | "teacher" | "student";
  9   |   name?: string;
  10  | }
  11  | 
  12  | export function authHeaders(ctx: AuthContext) {
  13  |   return {
  14  |     "Content-Type": "application/json",
  15  |     "x-user-id": String(ctx.userId),
  16  |     "x-user-email": ctx.email,
  17  |     "x-user-role": ctx.role,
  18  |   };
  19  | }
  20  | 
  21  | export async function apiPost(
  22  |   request: APIRequestContext,
  23  |   path: string,
  24  |   data: unknown,
  25  |   ctx?: AuthContext,
  26  | ) {
  27  |   return request.post(`${BACKEND_URL}${path}`, {
  28  |     data,
  29  |     headers: ctx ? authHeaders(ctx) : { "Content-Type": "application/json" },
  30  |   });
  31  | }
  32  | 
  33  | export async function apiGet(
  34  |   request: APIRequestContext,
  35  |   path: string,
  36  |   ctx?: AuthContext,
  37  | ) {
  38  |   return request.get(`${BACKEND_URL}${path}`, {
  39  |     headers: ctx ? authHeaders(ctx) : {},
  40  |   });
  41  | }
  42  | 
  43  | export class LoginPage {
  44  |   constructor(readonly page: Page) {}
  45  | 
  46  |   async goto() {
  47  |     await this.page.goto("/login");
  48  |   }
  49  | 
  50  |   async login(email: string, password: string) {
  51  |     await this.page.locator('input[type="email"], input[name="email"]').first().fill(email);
  52  |     await this.page.locator('input[type="password"], input[name="password"]').first().fill(password);
> 53  |     await this.page.getByRole("button", { name: /sign in|login/i }).first().click();
      |                                                                             ^ Error: locator.click: Test timeout of 45000ms exceeded.
  54  |   }
  55  | }
  56  | 
  57  | export async function seedSessionInBrowser(page: Page, ctx: AuthContext) {
  58  |   await page.goto("/login");
  59  |   await page.evaluate((c) => {
  60  |     localStorage.setItem("userId", String(c.userId));
  61  |     localStorage.setItem("userEmail", c.email);
  62  |     localStorage.setItem("userRole", c.role);
  63  |     localStorage.setItem("userName", c.name || "QA User");
  64  |     localStorage.setItem("isLoggedIn", "true");
  65  |   }, ctx);
  66  | }
  67  | 
  68  | export function uniqueEmail(prefix: string) {
  69  |   return `${prefix}.${Date.now()}.${Math.floor(Math.random() * 10000)}@qa-academy.test`;
  70  | }
  71  | 
  72  | export async function createWorkspaceAdmin(
  73  |   request: APIRequestContext,
  74  |   label: string,
  75  | ) {
  76  |   const email = uniqueEmail(`admin_${label}`);
  77  |   const password = "QaPassword123!";
  78  |   const academyName = `QA Academy ${label} ${Date.now()}`;
  79  |   const res = await apiPost(request, "/api/admin/signup", {
  80  |     name: `Admin ${label}`,
  81  |     email,
  82  |     password,
  83  |     academy_name: academyName,
  84  |     first_class_name: `Mathematics ${label}`,
  85  |   });
  86  |   expect(res.status()).toBe(200);
  87  |   const body = await res.json();
  88  |   expect(body.success).toBeTruthy();
  89  | 
  90  |   const loginRes = await apiPost(request, "/api/admin/login", { email, password });
  91  |   const loginBody = await loginRes.json();
  92  |   return {
  93  |     admin: {
  94  |       userId: loginBody.admin.admin_id,
  95  |       email,
  96  |       role: "admin" as const,
  97  |       name: loginBody.admin.name,
  98  |     },
  99  |     password,
  100 |     academyName,
  101 |     courseId: body.course_id || null,
  102 |   };
  103 | }
  104 | 
  105 | 
```