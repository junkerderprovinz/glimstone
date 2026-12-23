// A made-up app for the encryption and password demos. It makes five
// recovery codes at a time and starts without a password.
import { componentText, type AppPasswordAnswer, type EncryptionKey } from "@glimstone/core";

export const KEY_TEXT = componentText("en").encryptionCard;

export const PASSWORD_TEXT = componentText("en").appPasswordCard;

export const KEY_APP = "Bravo";

/** An app with a password and one without. */
export const KEY_STATES: EncryptionKey[] = [
  { sealed: true, readable: false, codes: 3 },
  { sealed: false, readable: false, codes: 0 },
];

const CODES = ["7K2M9-QW4XR-B6TNH", "H3T8N-PZ6CV-M4RKD", "R9D2F-K7MBX-W3QJP", "W5Y3J-T8QNA-C9ZVF", "C6V4P-M2HRZ-X7BKT"];

export function demoCodes(): Promise<readonly string[]> {
  return new Promise((done) => setTimeout(() => done(CODES), 300));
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
