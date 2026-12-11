# Playwright + TypeScript Framework (UI + API)

A production-style test automation framework built on **Playwright Test** and **TypeScript (strict)**.

| Layer | Application under test                                                                                 |
| ----- | ------------------------------------------------------------------------------------------------------ |
| UI    | [Sauce Demo](https://www.saucedemo.com) – e-commerce: login, inventory, cart, checkout                 |
| API   | [Restful-Booker](https://restful-booker.herokuapp.com/apidoc/index.html) – hotel bookings: auth + CRUD |

**40 tests** (20 UI + 20 API) plus an authentication setup step.

## Prerequisites

Node.js LTS (v20+) and Git. Everything else installs per project.

## Getting started

```bash
npm install                 # dependencies (also sets up the git pre-commit hook)
npx playwright install      # browsers (add --with-deps on Linux CI machines)
npm test                    # API + Chromium UI
```

## Commands

| Command                                               | What it runs                                     |
| ----------------------------------------------------- | ------------------------------------------------ |
| `npm test`                                            | API + UI on Chromium                             |
| `npm run test:api`                                    | API tests only                                   |
| `npm run test:ui`                                     | UI tests on Chromium                             |
| `npm run test:cross-browser`                          | UI on Chromium, Firefox and WebKit               |
| `npm run test:smoke`                                  | Only tests tagged `@smoke`                       |
| `npm run test:headed` / `test:debug` / `test:ui-mode` | Watch, step through, or use Playwright's UI mode |
| `npm run report`                                      | Open the last HTML report                        |
| `npm run typecheck` / `lint` / `format`               | Code quality                                     |

Filter by any tag: `npx playwright test --grep @negative`, exclude with `--grep-invert @external`.
Switch environment: `TEST_ENV=staging npm test` (reads `config/env/.env.staging`).
Allure (optional): `ALLURE=true npm test` writes `allure-results/`; view with the Allure CLI.
Verbose API logging: `LOG_LEVEL=debug npm run test:api`.

## Structure

```
config/
  env/.env.qa             environment values (public demo creds; real secrets come from CI)
  env.config.ts           loads + validates env with zod, fails fast on bad config
src/
  api/core/               ApiClient (logging, report steps, attachments), ApiResponse wrapper
  api/services/           AuthService, BookingService, HealthService – one per domain
  api/schemas/            zod schemas = runtime contract checks + TypeScript types
  ui/pages/               BasePage + one page object per screen
  ui/components/          Header, SideMenu, Footer – reused across pages
  fixtures/               ui.fixtures, api.fixtures, merged into one `test` in index.ts
  data/factories/         faker-based builders (unique data per test)
  data/static/            users, products, expected messages
  utils/                  custom expect matchers, logger, price helpers
  constants/              tags, storage-state paths
tests/
  setup/                  logs in once, saves storageState for UI projects
  api/                    20 API specs
  ui/                     20 UI specs
.github/workflows/        CI: quality gate → API + sharded UI → merged HTML report
```

## Design decisions

- **Fixtures over inheritance.** Tests declare what they need (`async ({ cartPage, checkoutData }) => …`); fixtures create it lazily and clean up after.
- **Assertions live in tests**, not page objects, so page objects stay reusable for positive and negative cases.
- **Locators**: role and `data-test` first (`testIdAttribute: 'data-test'`), no XPath, no hard waits.
- **Authenticate once.** The `setup` project logs in and saves storage state; UI tests start logged in.
- **One token per worker** for the API (worker-scoped fixture).
- **Automatic data cleanup.** `BookingService` tracks what a test creates and deletes it in teardown, even when the test fails.
- **Custom matchers** (`toMatchSchema`, `toHaveStatus`, `toRespondWithin`) give failure messages that include the response body.
- **Artifacts only on failure**: trace on first retry, screenshot and video on failure.

## Playwright feature coverage

| Area                                                | Where                                                                      |
| --------------------------------------------------- | -------------------------------------------------------------------------- |
| Page Object Model + component objects               | `src/ui/pages`, `src/ui/components`                                        |
| Custom fixtures (test + worker scope), `mergeTests` | `src/fixtures`                                                             |
| Auth reuse via setup project + `storageState`       | `tests/setup/auth.setup.ts`, `playwright.config.ts`                        |
| Opting out of saved auth                            | `tests/ui/login.spec.ts`                                                   |
| Web-first assertions, auto-waiting                  | all UI specs                                                               |
| Data-driven tests                                   | `login.spec.ts`, `inventory.spec.ts` (sorting), `booking-advanced.spec.ts` |
| `test.step` for readable reports                    | `checkout.spec.ts`, `booking-advanced.spec.ts`                             |
| Network interception (`page.route`, abort)          | `browser-features.spec.ts`                                                 |
| Multiple tabs / new page events                     | `browser-features.spec.ts`                                                 |
| API testing with `APIRequestContext`                | `src/api`, `tests/api`                                                     |
| Schema / contract validation                        | `src/api/schemas`, `toMatchSchema`                                         |
| Token and Basic auth, negative auth                 | `booking-crud`, `booking-negative`, `booking-advanced` specs               |
| Response-time SLA check                             | `booking-advanced.spec.ts`                                                 |
| Custom `expect` matchers                            | `src/utils/custom-matchers.ts`                                             |
| Tags + grep                                         | `src/constants/tags.ts`, npm scripts, CI                                   |
| Multi-browser projects                              | `playwright.config.ts`                                                     |
| Parallelism, retries, sharding, blob-report merge   | `playwright.config.ts`, CI workflow                                        |
| Env config with validation                          | `config/env.config.ts`                                                     |

## Known limitations of the demo apps

- **Restful-Booker is shared and public.** It resets periodically and other people write to it, so tests only assert on data they created themselves. It also has quirks the tests document in comments: `/ping` and `DELETE` return 201, bad login returns 200 with a `reason`, invalid payloads return 500.
- **The two apps are unrelated**, so there's no "seed via API, verify via UI" hybrid test. With your own application, that pattern drops straight in: request `bookingService` and `inventoryPage` in the same test.
- **Not covered by these apps**: iframes, file upload/download, JS dialogs, visual and accessibility testing. A good next step is a spec file against a practice site that has them (e.g. the-internet.herokuapp.com).
- The new-tab test visits an external social site and is tagged `@external`; skip it with `--grep-invert @external` on restricted networks.
