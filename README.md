# FastAPI Auth API

This project is a small authentication API built with FastAPI.

It lets a user create an account, log in, receive a JWT access token, and use that token to access protected user routes. PostgreSQL is used for storage through SQLAlchemy, and passwords are hashed before they are saved.

## API routes

- `POST /register` creates a user.
- `POST /login` checks the login details and returns a JWT token.
- `GET /users` returns all users. This route requires a token.
- `GET /user/{user_id}` returns one user. This route requires a token.
- `DELETE /delete/{user_id}` deletes a user. This route requires a token.

## Running locally

Create and activate a virtual environment, then install the dependencies:

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Set `DATABASE_URL` and `SECRET_KEY` in your environment. Do not commit real database credentials or secret keys to the repository.

```bash
export DATABASE_URL
export SECRET_KEY
```

Start the API with:

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The local Swagger documentation is available at:

```text
http://localhost:8000/docs
```

## Running tests

Tests use PostgreSQL and create/drop the application's tables, so set
`TEST_DATABASE_URL` to a separate disposable test database before running them:

```bash
export TEST_DATABASE_URL="postgresql://user:password@localhost:5432/user_auth_test"
pytest
```

The deployed documentation is available at:

```text
https://gitproject-86gyrsbr.manus.space/docs
```
