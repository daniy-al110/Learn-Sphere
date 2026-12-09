# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 02-tenancy-security.spec.ts >> Module 3 & 11: Multi-Tenant Workspace Isolation & Security >> [TEN-009] Workspace Admin attempts to access Platform Super Admin controls
- Location: tests\02-tenancy-security.spec.ts:180:3

# Error details

```
AggregateError: apiRequestContext.post: connect ECONNREFUSED ::1:3005
connect ECONNREFUSED 127.0.0.1:3005
Call log:
  - → POST http://localhost:3005/api/admin/signup
    - user-agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.8154.6 Safari/537.36
    - accept: */*
    - accept-encoding: gzip,deflate,br
    - Content-Type: application/json
    - content-length: 198

```