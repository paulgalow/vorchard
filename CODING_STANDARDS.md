# Coding Standards

## TypeScript

- **Type safety:** Full type annotations, no `any` types
- **Imports:** Use `import type` for type-only imports
- **Config:** `tsconfig.json` with `noEmit: true` (type-check only)
- **Package management:** Use `pnpm` not `npm`

## Error Handling

- **Graceful degradation:** Components fail independently
- **Retry logic:** Exponential backoff for transient failures
- **Event emission:** Emit errors for parent handling

## Input Validation

**Parse, don't validate:** Use Zod to transform untyped external data into typed values at system boundaries (API responses, form inputs, environment variables). Prefer `safeParse` over `parse` when you need to handle failures explicitly; where a schema needs fallback logic, let the schema carry it via `.catch()` rather than wrapping call sites in try/catch — but a list schema should throw on a body it cannot parse, so the page's error branch can distinguish a broken response from an empty collection.

**Where to parse in SvelteKit:**

- **Blocking data** (awaited in `load`) → parse server-side, `error()` on failure. The page should not render with malformed critical data.
- **Form inputs** → parse in the action handler, `fail()` with structured errors.
- **Client-side fetch calls** (issued from a component via a `$lib/api` module, not through `load`) → parse inside the fetch wrapper and return the typed value. A malformed body should throw out of the parse, meaning the wrapper itself never needs a try/catch around the parse.

## Environment Variables

- **Required validation:** Fail fast on missing required vars
- **Sensible defaults:** Provide defaults for optional vars
- **Type conversion:** Parse numbers/booleans in `config.ts`

## Interface design

### Deep modules

Prefer deep modules: small interface, deep implementation. A few methods with
simple params hiding complex logic behind them.

Avoid shallow modules: large interface with many methods that just pass through
to thin implementation. When designing, ask: can I reduce the number of methods?
Can I simplify the parameters? Can I hide more complexity inside?

### Design for testability

1. **Accept dependencies, don't create them** — pass external dependencies in rather than constructing them internally.
2. **Return results, don't produce side effects** — a function that returns a value is easier to test than one that mutates state.
3. **Small surface area** — fewer methods = fewer tests needed, fewer params = simpler test setup.

## Testing

Tautological tests considered harmful: Tests verify behavior through public interfaces, not implementation details.
Code can change entirely; tests shouldn't break unless behavior changed.

Mock at **system boundaries** only — external APIs, time and randomness, and the
file system etc. Everything inside the boundary goes in real: never mock your own classes, modules or
internal collaborators. When something is hard to test without mocking an
internal, redesign the interface.

Prefer dependency injection over `vi.mock`: extract logic into a function that takes its dependencies and leave only the wiring in the entry file. A `no-module-mocking` suppression is for virtual modules only (`$app/*`), never for a real package.
