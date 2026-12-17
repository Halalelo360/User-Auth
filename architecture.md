# Architecture and design

## Architecture

The hosted project is a small Node.js/Express container with a static browser client and JSON API. It uses `mysql2` against the platform-managed MySQL-compatible database, `bcryptjs` for password hashing, and `jsonwebtoken` for short-lived JWT access tokens. Schema setup is additive and recorded in `schema_migrations`; runtime secrets are injected by the managed hosting platform. The container listens on the platform-provided `PORT` and exposes `/health` for readiness.

The browser client is same-origin with the API. It uses the secure `auth_token` cookie for the UI session, while the JSON login response also returns a bearer token for API clients. Durable user records never live in process memory or the container filesystem.

## Design direction

Three possible styles were considered:

1. **Signal Terminal** (0.05): a dark operator console with electric lime highlights and dense data readouts.
2. **Civic Ledger** (0.03): a warm editorial account desk with paper-like surfaces and formal blue accents.
3. **Nightglass** (0.08): a calm dark-glass workspace with cobalt light, restrained motion, and a clear security posture.

Chosen direction: **Nightglass**.

- **Design Movement:** contemporary dark-mode product interface combining translucent glass surfaces with editorial spacing and high-contrast utility typography.
- **Core Principles:** secure should feel calm; information hierarchy before decoration; one primary action per surface; responsive by default.
- **Color Philosophy:** near-black navy creates focus, while cobalt blue signals trusted actions and soft mint provides a quiet success cue. Muted slate text keeps secondary information legible without competing with actions.
- **Layout Paradigm:** a left-aligned story rail introduces the product, while the auth and workspace panels sit in an offset two-column composition rather than a centered card grid.
- **Signature Elements:** a thin cobalt signal line, oversized numeric section labels, and soft glass panels with hairline borders.
- **Interaction Philosophy:** every state change is acknowledged inline; forms stay short; errors explain the next action; authenticated users land directly in the data workspace.
- **Animation:** use short opacity and translate transitions for panel changes, a quiet pulse on the signal line, and no distracting perpetual motion.
- **Typography System:** Inter for interface text, Space Mono for metadata and route labels. Headlines use tight tracking and a strong weight contrast; body copy stays at a relaxed line height.
- **Brand Essence:** a focused identity and access desk for small teams that want a clear, dependable auth surface. Personality: composed, precise, trustworthy.
- **Brand Voice:** direct and reassuring. Example lines: “Identity, without the noise.” and “Your session is active; your workspace is ready.”
- **Wordmark & Logo:** a compact rounded-square mark containing a split signal beam, paired with the lowercase `gitproject` wordmark.
- **Signature Brand Color:** cobalt `#5b7cff`, used sparingly for the primary action and signal motif.
