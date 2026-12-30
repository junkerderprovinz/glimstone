import type { SignInMark } from "@glimstone/core";
import logo from "../../.github/assets/logo.svg?raw";

// The logo's three parts, the stone, the ring and the star, as sheets of paper.
let sheet = 0;

export const GLIMSTONE_MARK: SignInMark = {
  svg: logo.replace(/^ {4}<g>/gm, () => `<g data-sheet="${sheet++}">`),
  colours: ["#17181b", "#3a3d42", "#72767d", "#b4b8b9", "#e6bc59"],
};
