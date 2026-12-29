import { createSignal } from "solid-js";
import { TextButton } from "@glimstone/solid";

export default function TextButtonBasic() {
  const [shown, setShown] = createSignal(0);
  return (
    <>
      <TextButton label="Show the log" onClick={() => setShown((n) => n + 1)} />
      <TextButton label="Read the manual" href="https://github.com/junkerderprovinz/glimstone" newTab />
      <TextButton label="Fetching the log" busy />
      <span data-hook="shown">Shown {shown()} times</span>
    </>
  );
}
