import path from 'node:path';

/** Storage-state files produced by the `setup` project and reused by UI projects. */
export const STORAGE_STATE = {
  standardUser: path.join(process.cwd(), '.auth', 'standard_user.json'),
} as const;
