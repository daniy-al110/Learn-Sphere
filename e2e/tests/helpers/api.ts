import { type APIRequestContext, type Page, expect } from "@playwright/test";

export const BACKEND_URL = "http://localhost:3005";

export interface AuthContext {
  userId: number | string;
  email: string;
  role: "admin" | "teacher" | "student";
  name?: string;
}

export function authHeaders(ctx: AuthContext) {
  return {
    "Content-Type": "application/json",
    "x-user-id": String(ctx.userId),
    "x-user-email": ctx.email,
    "x-user-role": ctx.role,
  };
}

export async function apiPost(
  request: APIRequestContext,
  path: string,
  data: unknown,
  ctx?: AuthContext,
) {
  return request.post(`${BACKEND_URL}${path}`, {
    data,
    headers: ctx ? authHeaders(ctx) : { "Content-Type": "application/json" },
  });
}

export async function apiGet(
  request: APIRequestContext,
  path: string,
  ctx?: AuthContext,
) {
  return request.get(`${BACKEND_URL}${path}`, {
    headers: ctx ? authHeaders(ctx) : {},
  });
}

export class LoginPage {
  constructor(readonly page: Page) {}

  async goto() {
    await this.page.goto("/login");
  }

  async login(email: string, password: string) {
    await this.page.locator('input[type="email"], input[name="email"]').first().fill(email);
    await this.page.locator('input[type="password"], input[name="password"]').first().fill(password);
    await this.page.locator('button[type="submit"]').first().click();
  }
}

export async function seedSessionInBrowser(page: Page, ctx: AuthContext) {
  await page.goto("/login");
  await page.evaluate((c) => {
    localStorage.setItem("userId", String(c.userId));
    localStorage.setItem("userEmail", c.email);
    localStorage.setItem("userRole", c.role);
    localStorage.setItem("userName", c.name || "QA User");
    localStorage.setItem("isLoggedIn", "true");
  }, ctx);
}

export function uniqueEmail(prefix: string) {
  return `${prefix}.${Date.now()}.${Math.floor(Math.random() * 10000)}@qa-academy.test`;
}

export async function createWorkspaceAdmin(
  request: APIRequestContext,
  label: string,
) {
  const email = uniqueEmail(`admin_${label}`);
  const password = "QaPassword123!";
  const academyName = `QA Academy ${label} ${Date.now()}`;
  const res = await apiPost(request, "/api/admin/signup", {
    name: `Admin ${label}`,
    email,
    password,
    academy_name: academyName,
    first_class_name: `Mathematics ${label}`,
  });
  expect(res.status()).toBe(200);
  const body = await res.json();
  expect(body.success).toBeTruthy();

  const loginRes = await apiPost(request, "/api/admin/login", { email, password });
  const loginBody = await loginRes.json();
  return {
    admin: {
      userId: loginBody.admin.admin_id,
      email,
      role: "admin" as const,
      name: loginBody.admin.name,
    },
    password,
    academyName,
    courseId: body.course_id || null,
  };
}

