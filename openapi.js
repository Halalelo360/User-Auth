const openapiDocument = {
  openapi: "3.0.3",
  info: {
    title: "FastAPI Auth API",
    description: "Authentication API for registering users, issuing JWT tokens, and managing protected user records.",
    version: "1.0.0",
  },
  servers: [{ url: "/", description: "Current deployment" }],
  tags: [{ name: "Authentication" }, { name: "Users" }],
  components: {
    securitySchemes: {
      BearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
    },
    schemas: {
      UserRegister: {
        type: "object",
        required: ["username", "email", "password"],
        properties: {
          username: { type: "string", minLength: 2, maxLength: 20, example: "halalelo" },
          email: { type: "string", format: "email", example: "user@example.com" },
          password: { type: "string", minLength: 6, format: "password", example: "secret123" },
        },
      },
      Login: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: { type: "string", format: "email", example: "user@example.com" },
          password: { type: "string", format: "password", example: "secret123" },
        },
      },
      UserOut: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          username: { type: "string", example: "halalelo" },
          email: { type: "string", format: "email", example: "user@example.com" },
          created_at: { type: "string", format: "date-time" },
        },
      },
    },
  },
  paths: {
    "/register": {
      post: {
        tags: ["Authentication"], summary: "Register a user", operationId: "user_register",
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/UserRegister" } } } },
        responses: { "201": { description: "User created" }, "409": { description: "Email or username already exists" }, "422": { description: "Validation error" } },
      },
    },
    "/login": {
      post: {
        tags: ["Authentication"], summary: "Login and get a JWT", operationId: "login",
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/Login" } } } },
        responses: { "200": { description: "JWT access token" }, "401": { description: "Invalid credentials" }, "422": { description: "Validation error" } },
      },
    },
    "/users": {
      get: {
        tags: ["Users"], summary: "Get all users", operationId: "get_users", security: [{ BearerAuth: [] }],
        responses: { "200": { description: "User list", content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/UserOut" } } } } }, "401": { description: "Authentication required" } },
      },
    },
    "/user/{user_id}": {
      get: {
        tags: ["Users"], summary: "Get a user by ID", operationId: "get_user", security: [{ BearerAuth: [] }],
        parameters: [{ name: "user_id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { "200": { description: "User record", content: { "application/json": { schema: { $ref: "#/components/schemas/UserOut" } } } }, "401": { description: "Authentication required" }, "404": { description: "User not found" } },
      },
    },
    "/delete/{user_id}": {
      delete: {
        tags: ["Users"], summary: "Delete a user", operationId: "delete_user", security: [{ BearerAuth: [] }],
        parameters: [{ name: "user_id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { "200": { description: "User deleted" }, "401": { description: "Authentication required" }, "404": { description: "User not found" } },
      },
    },
  },
};

module.exports = openapiDocument;
