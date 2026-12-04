export class ActionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ActionError";
  }
}

export type ActionFieldErrors = Record<string, string[] | undefined>;

export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: ActionFieldErrors };

export function actionErrorMessage(error: unknown) {
  if (error instanceof ActionError) return error.message;

  return "Something went wrong. Please try again.";
}
