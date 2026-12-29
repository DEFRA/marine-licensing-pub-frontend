# AGENTS.md

Guidance for AI coding agents working in **marine-licensing-pub-frontend**, the
public-facing frontend for the marine licensing public register. It is a
server-rendered Hapi application using Nunjucks and the GOV.UK Design System.
Register data is held by the `marine-licensing-public-register` service.

This file records conventions and gotchas. For things the source can tell you
(npm scripts, env vars, defaults, versions), read the source.

## Code Standards

- Don't add code comments unless there's complex logic to explain.
- Use vanilla JavaScript (no TypeScript files), with JSDoc for type annotations.
- Use ES Modules with named exports.
- Use constants instead of magic strings and numbers.
- Import project files with the `#/` alias, which maps to `src/`
  (e.g. `#/config/config.js`). `#/test-helpers/` maps to `test-helpers/`.

## Layout

- `src/client/` — browser JavaScript and SCSS.
- `src/config/` — convict config and Nunjucks setup (context, filters, globals).
- `src/server/common/` — shared components, constants, helpers and templates.
- `src/server/plugins/` — Hapi plugins, including `router.js`, which registers
  every route.
- `src/server/routes/{feature}/` — `index.js` (route definitions, exported as a
  Hapi plugin), `controller.js`, `controller.test.js` and `index.njk`.

To add a page, create a feature folder and register its plugin in `router.js`.

## Controllers and configuration

- Export named controllers with a `handler(request, h)`.
- Let unexpected errors propagate: `catchAll` in
  `src/server/common/helpers/errors.js` logs them and renders the error page.
- Add settings to the convict schema in `src/config/config.js` and read them
  with `config.get()`, not `process.env`.

## Code Quality (SonarCloud rules)

- **Always brace control-structure bodies.** Never `if (cond) return x` —
  always `if (cond) { return x }`. Same for `else`, `for`, `while`,
  `do-while`. (S121)
- **Keep functions small.** Cyclomatic ≤ 10, cognitive ≤ 15, length ≤ 75 lines.
  When a function grows past these, extract per-responsibility helpers
  rather than commenting or splitting later. (S3776, S1541, max-lines)
- **Don't nest control flow more than 3 deep.** Extract a helper when an
  `if`/`for`/`while` lands at depth 4+. (S134)
- **Don't reuse variable names across nested scopes.** Rename one or extract a
  helper. (S1117)
- **`if … else if` chains must end with `else`** (or be split into independent
  `if`s). (S126)
- **At most one `break`/`continue` per loop.** Refactor multiple `continue`s
  into early `return`s in extracted helpers. (S2208 family)
- **Don't assign `undefined`.** Use `null`.
- **Function names are camelCase**, matching `^[a-z][a-zA-Z0-9]*$`.

## Templates

- Extend `layouts/page.njk` and put page content in the `content` block. Set
  `pageTitle` in the view context; the layout renders the title from it.
- Use search path imports (`{% extends "layouts/page.njk" %}`), never relative
  paths.
- Use the govuk-frontend Nunjucks macros and follow GOV.UK Design System
  patterns rather than writing component HTML by hand.
- Prefix custom component classes and macros with `app`, using BEM-style class
  names (`app-heading`).
- Give each custom filter its own file in `src/config/nunjucks/filters/` and
  export it from `filters.js`.
- Add navigation links in `buildNavigation`
  (`src/config/nunjucks/context/build-navigation.js`).

## Client assets

- Vite builds `src/client` into `.public`. In development the Hapi server runs
  Vite as middleware, so there is no separate watch process.
- Reference assets in templates with `getAssetPath('<source path>')`, which
  resolves the hashed filename from the Vite manifest in production.
- The content security policy is in
  `src/server/plugins/content-security-policy.js`. New third-party origins and
  inline scripts are blocked until they are added there.

## Forms

- `@hapi/crumb` rejects any POST without a valid token. Include
  `<input type="hidden" name="crumb" value="{{ crumb }}">` in every form.

## Logging

- CDP silently drops log fields outside its streamlined ECS schema. The
  `local/cdp-logging-validator` ESLint rule enforces the allowed fields. Put
  useful context in the `message` string.
- Don't write `event.category` from log calls. ECS constrains it to a fixed
  allowlist. Use `event.action` for domain-specific markers, or prefix the
  `message`.
- Never log tokens, passwords or personal data.
- Don't put unbounded user input into a process-global Set/Map keyed on
  request data — bound it (FIFO eviction is fine). This service's routes are
  reachable without authentication.

## Testing

- Tests are colocated (`thing.js` + `thing.test.js`). Single file:
  `npm test -- path/to/file.test.js`.
- Prefer `vi.mocked()` over `vi.spyOn()` for module-level mocks.
- `clearMocks` is on in `vitest.config.js` — don't call `vi.clearAllMocks()` in
  test files.
- `.vite/setup-files.js` replaces global `fetch` with `vitest-fetch-mock` and
  mocks `ioredis`.
- Test routes with `server.inject()` and assert on the rendered output, not
  only that `h.view` was called.

## Before finishing

Run `npm run format`, `npm run lint` and `npm test`, and fix any failures. The
optional pre-commit hook (`npm run setup:husky`) runs the same checks plus the
security audit.
