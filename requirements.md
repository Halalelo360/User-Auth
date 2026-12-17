# Requirements

## Runtime

- Python 3.12+
- FastAPI and Uvicorn
- PostgreSQL database
- SQLAlchemy
- JWT signing secret

## Configuration

Set these server-side environment variables before starting the API:

```bash
DATABASE_URL="postgresql://user:password@localhost:5432/auth_db"
SECRET_KEY="use-a-long-random-secret-here"
```

## API behavior

The API provides registration, email/password login, JWT bearer authentication, and protected user listing, retrieval, and deletion. Swagger UI is available at `/docs` and the OpenAPI document at `/openapi.json`.
