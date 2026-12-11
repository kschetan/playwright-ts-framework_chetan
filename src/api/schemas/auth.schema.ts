import { z } from 'zod';

export const tokenSchema = z.object({ token: z.string().min(1) });
export const authFailureSchema = z.object({ reason: z.literal('Bad credentials') });

export type TokenResponse = z.infer<typeof tokenSchema>;
export type AuthFailure = z.infer<typeof authFailureSchema>;
export interface Credentials {
  username: string;
  password: string;
}
