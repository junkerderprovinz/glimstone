import { useState } from "react";
import { TextButton } from "@glimstone/react";

export default function TextButtonBasic() {
  const [shown, setShown] = useState(0);
  return (
    <>
      <TextButton label="Show the log" onClick={() => setShown((n) => n + 1)} />
      <TextButton label="Read the manual" href="https://github.com/junkerderprovinz/glimstone" newTab />
      <TextButton label="Fetching the log" busy />
      <span data-hook="shown">Shown {shown} times</span>
    </>
  );
}
