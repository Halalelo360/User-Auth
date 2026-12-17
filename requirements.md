# Requirements

## Product

Turn the Git Project authentication API into a permanent, publicly reachable web application with a browser interface and a compatible JSON API.

## Required behavior

- Register users with username, email, and password validation.
- Authenticate users with email/password login and issue JWT access tokens.
- Protect user-management operations so only authenticated users can list, retrieve, or delete users.
- Persist users in the managed PostgreSQL-compatible database.
- Keep the original API endpoint names available for compatibility: `/register`, `/login`, `/users`, `/user/:id`, and `/delete/:id`.
- Expose an unauthenticated health endpoint for deployment readiness.
- Do not require external connectors or third-party hosted services.

## Delivery

- Publish through managed permanent hosting with a stable HTTPS URL.
- Keep application secrets in managed server-side secret storage.
- Keep the GitHub source repository unchanged; the managed project is the permanent hosted version.
