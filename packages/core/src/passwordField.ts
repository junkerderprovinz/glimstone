// A new password is typed twice ("The reveal eye" in the design language). Both
// fields stand from the start, and the app sets the password only while they
// agree, so a slip of the finger never becomes the password nobody can sign in
// with.

import { en } from "./componentLocales/en.ts";

export interface PasswordFieldText {
  /** The eye's name and bubble while the secret is hidden, and once it shows. */
  show: string;
  hide: string;
  /** The label of the second field, which asks for the new password again. */
  confirm: string;
  /** The line under the second field while the two differ. */
  mismatch: string;
  /** What the empty second field asks for, in words, so it never reads as a typed secret. */
  again: string;
}

export const PASSWORD_FIELD_TEXT: PasswordFieldText = en.passwordField;

export interface PasswordConfirmView {
  /** The second field holds something other than the first, so its line says so. */
  mismatch: boolean;
  /** Both hold the same password, and the app may go on with it. */
  confirmed: boolean;
}

/** What a field that asks twice says about the password and its repetition. An optional one may stay empty in both. */
export function passwordConfirmView(password: string, repeat: string, optional = false): PasswordConfirmView {
  return { mismatch: repeat !== "" && repeat !== password, confirmed: repeat === password && (optional || password !== "") };
}
