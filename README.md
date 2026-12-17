# FastAPI Auth API

I built this project to create a simple authentication API with FastAPI. Users can register, log in, receive a JWT token, and use that token to access protected user routes.

The project uses PostgreSQL for storing users. Passwords are hashed before they are saved, and the user-management routes require authentication.

## Live documentation

[Open the Swagger docs](https://gitproject-86gyrsbr.manus.space/docs)

The OpenAPI file is available [here](https://gitproject-86gyrsbr.manus.space/openapi.json).

The API paths are:

- `POST /register`
- `POST /login`
- `GET /users`
- `GET /user/{user_id}`
- `DELETE /delete/{user_id}`

The `/users`, `/user/{user_id}`, and `/delete/{user_id}` routes are protected with a JWT bearer token.

## What I used

- FastAPI
- PostgreSQL
- SQLAlchemy
- JWT
- Passlib and bcrypt
- Uvicorn

## Running it locally

From the project folder, I used:

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

export DATABASE_URL="postgresql://user:password@localhost:5432/auth_db"
export SECRET_KEY="use-a-long-random-secret-here"

uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

After starting the app, the Swagger page is at:

[http://localhost:8000/docs](http://localhost:8000/docs)

## My deployment experience

Deploying it was harder than running it locally. The old Replit link stopped working, and I had to figure out how to pass the database URL and secret key to the hosted app.

While testing the protected routes, I found that `get_current_user()` was not returning the database session, the token URL was wrong, `email-validator` was missing, and the Uvicorn command in the README pointed to the wrong file.

I fixed those issues, added Swagger docs and database migrations, and deployed the same API paths on permanent hosting.
