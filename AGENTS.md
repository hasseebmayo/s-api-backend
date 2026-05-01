# Project Agent Instructions

## Error Handling

Always throw errors using the custom `HttpError` class — never use plain `Error` or send error responses manually inside handlers/services.

```ts
import { HttpError } from "~/middleware/error-handler";

throw new HttpError("Resource not found", 404);
throw new HttpError("Unauthorized", 401);
throw new HttpError("Bad request", 400);
```

The global error handler in `src/middleware/error-handler.ts` will catch these and respond with the correct status code and message automatically.

---

## Module Structure

Every feature lives in its own folder under `src/`. Each module contains exactly three files:

```
src/
  auth/
    auth.handlers.ts
    auth.service.ts
    auth.router.ts
    auth.schema.ts
```

### `auth.schema.ts` — Zod Validation Schemas

Define Zod schemas for request body validation here. Import them in the router.

```ts
// auth.schema.ts
import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});
```

---

### `auth.service.ts` — Business Logic

All database calls and business logic go here. Export a single const object named `<MODULE>_SERVICE`.

```ts
// auth.service.ts
import { prisma } from "~/lib/prisma";
import { HttpError } from "~/middleware/error-handler";

export const AUTH_SERVICE = {
  login: async (email: string, password: string) => {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) throw new HttpError("Invalid credentials", 401);
    // ...
    return user;
  },
};
```

### `auth.handlers.ts` — Route Handlers

Handlers call service methods and send responses. Wrap every handler with `asyncHandler`. Export a single const object named `<MODULE>_HANDLERS`.

```ts
// auth.handlers.ts
import { asyncHandler } from "~/lib/async-handler";
import { AUTH_SERVICE } from "./auth.service";

export const AUTH_HANDLERS = {
  login: asyncHandler(async (req, res) => {
    const result = await AUTH_SERVICE.login(req.body.email, req.body.password);
    return res.status(200).json({ data: result });
  }),
};
```

### `auth.router.ts` — Route Definitions

Define routes here. Use `schemaParseMiddleWare` from `~/middleware/zodValidator` for request body validation on POST/PUT/PATCH routes.

```ts
// auth.router.ts
import { Router } from "express";
import { schemaParseMiddleWare } from "~/middleware/zodValidator";
import { AUTH_HANDLERS } from "./auth.handlers";
import { loginSchema } from "./auth.schema"; // zod schema

const AUTH_ROUTER = Router();

// GET — no validation needed
AUTH_ROUTER.get("/me", AUTH_HANDLERS.me);

// POST — validate body with a Zod schema before the handler
AUTH_ROUTER.post(
  "/login",
  schemaParseMiddleWare(loginSchema),
  AUTH_HANDLERS.login,
);

export default AUTH_ROUTER;
```

---

## Registering a Module Router

Mount the module router in `src/routes/index.ts`:

```ts
import { Router } from "express";
import AUTH_ROUTER from "~/auth/auth.router";

const MAIN_ROUTER = Router();

MAIN_ROUTER.use("/auth", AUTH_ROUTER);

export default MAIN_ROUTER;
```

---

## Naming Conventions

| Artifact | Convention | Example |
|---|---|---|
| Service object | `<MODULE>_SERVICE` | `AUTH_SERVICE` |
| Handlers object | `<MODULE>_HANDLERS` | `AUTH_HANDLERS` |
| Router const | `<MODULE>_ROUTER` | `AUTH_ROUTER` |
| Zod schema file | `<module>.schema.ts` | `auth.schema.ts` |

---

## Key Utilities

| Utility | Path | Purpose |
|---|---|---|
| `asyncHandler` | `~/lib/async-handler` | Wraps async route handlers, forwards errors to the global error handler |
| `schemaParseMiddleWare` | `~/middleware/zodValidator` | Validates `req.body` against a Zod schema — returns `400` on failure |
| `HttpError` | `~/middleware/error-handler` | Custom error class with a `statusCode` — caught by the global error handler |
| `logger` | `~/lib/logger` | Structured logger — use instead of `console.log` |
| `prisma` | `~/lib/prisma` | Shared Prisma client instance |
