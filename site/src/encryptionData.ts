// A made-up app for the encryption demos. It makes five
// recovery codes at a time.
import { componentText } from "@glimstone/core";

export const KEY_TEXT = componentText("en").encryptionCard;

export const KEY_APP = "Bravo";

const CODES = ["7K2M9-QW4XR-B6TNH", "H3T8N-PZ6CV-M4RKD", "R9D2F-K7MBX-W3QJP", "W5Y3J-T8QNA-C9ZVF", "C6V4P-M2HRZ-X7BKT"];

export function demoCodes(): Promise<readonly string[]> {
  return new Promise((done) => setTimeout(() => done(CODES), 300));
}
