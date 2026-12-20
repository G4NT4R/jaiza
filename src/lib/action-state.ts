export type FormState = {
  error?: string;
  ok?: boolean;
  message?: string;
  fieldErrors?: Record<string, string>;
  /** Optional payload for flows that return data to the client (claim links, demo reset link). */
  data?: Record<string, string>;
};

export const emptyFormState: FormState = {};

export function fieldError(state: FormState | undefined, field: string): string | undefined {
  return state?.fieldErrors?.[field];
}
