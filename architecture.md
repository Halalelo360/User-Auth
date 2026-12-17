# Architecture and design

## Architecture

The project is a FastAPI authentication API backed by PostgreSQL through SQLAlchemy. Passwords are hashed before persistence, JWT bearer tokens authenticate protected user-management routes, and the application exposes interactive OpenAPI documentation at `/docs`.

The application entrypoint is `app.main:app`. Database configuration is read from `DATABASE_URL`, while JWT signing uses `SECRET_KEY`. The deployment container listens on port 8000 and runs Uvicorn.

## API surface

- `POST /register` — create a user
- `POST /login` — authenticate and issue a JWT bearer token
- `GET /users` — list users (protected)
- `GET /user/{user_id}` — retrieve one user (protected)
- `DELETE /delete/{user_id}` — delete one user (protected)

## Source layout

- `app/main.py` — FastAPI routes and application object
- `app/database.py` — SQLAlchemy engine, session, and base
- `app/models.py` — user persistence model
- `app/schemas.py` — request and response schemas
- `app/auth.py` — password hashing, login, and JWT helpers
- `app/access.py` — bearer-token dependency
- `migrations/001_init.sql` — database initialization SQL
