// A made-up app for the encryption and password demos. It makes five
// recovery codes at a time and starts without a password.
import { componentText, type AppPasswordAnswer, type EncryptionCodesAnswer, type EncryptionKey } from "@glimstone/core";

export const KEY_TEXT = componentText("en").encryptionCard;

export const PASSWORD_TEXT = componentText("en").appPasswordCard;

export const KEY_APP = "Bravo";

/** An app with a password and one without. */
export const KEY_STATES: EncryptionKey[] = [
  { sealed: true, readable: false, codes: 3 },
  { sealed: false, readable: false, codes: 0 },
];

const CODES = ["7k2m9-qw4xr-b6tnh-e3fga", "h3t8n-pz6cv-m4rkd-y2jws", "r9d2f-k7mbx-w3qjp-c8tne", "w5y3j-t8qna-c9zvf-g4hkp", "c6v4p-m2hrz-x7bkt-d9wfn"];

/** One of those codes, which also turns two-factor off where both cards share them. */
export const KEY_CODE = CODES[0]!;

export function demoCodes(): Promise<readonly string[]> {
  return new Promise((done) => setTimeout(() => done(CODES), 300));
}

/** The password of the demo whose sign-in is off. */
export const KEY_PASSWORD = "bravo";

/** Codes behind the password while the sign-in is off. From the third wrong try on the app asks for a wait. */
export function demoCodesSignedOff(): (password?: string) => Promise<EncryptionCodesAnswer> {
  let wrong = 0;
  return (password) =>
    new Promise((done) =>
      setTimeout(() => {
        if (password === KEY_PASSWORD) {
          wrong = 0;
          done(CODES);
          return;
        }
        wrong += 1;
        done(wrong >= 3 ? "throttled" : "wrongPassword");
      }, 300),
    );
}

/** An app that keeps one password and answers as its own route would. */
export function demoPassword(): (current: string, next: string) => Promise<AppPasswordAnswer> {
  let password = "";
  return (current, next) =>
    new Promise((done) =>
      setTimeout(() => {
        if (current !== password) return done("wrongPassword");
        password = next;
        done();
      }, 300),
    );
}
