# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 02-tenancy-security.spec.ts >> Module 3 & 11: Multi-Tenant Workspace Isolation & Security >> [SEC-002] Use invalid JWT
- Location: tests\02-tenancy-security.spec.ts:237:3

# Error details

```
AggregateError: apiRequestContext.get: connect ECONNREFUSED ::1:3005
connect ECONNREFUSED 127.0.0.1:3005
Call log:
  - → GET http://localhost:3005/api/super-admin/platform/overview
    - user-agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.8154.6 Safari/537.36
    - accept: */*
    - accept-encoding: gzip,deflate,br
    - Authorization: Bearer invalid.jwt.token

```