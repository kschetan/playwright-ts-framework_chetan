/** Tags drive test selection, e.g. `--grep @smoke` on PRs and full regression nightly. */
export const TAGS = {
  smoke: '@smoke',
  regression: '@regression',
  ui: '@ui',
  api: '@api',
  negative: '@negative',
  e2e: '@e2e',
  external: '@external',
} as const;
