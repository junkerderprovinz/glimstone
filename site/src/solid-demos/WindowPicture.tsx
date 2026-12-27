import { createSignal, Show } from "solid-js";
import { Button, Checkbox, Window } from "@glimstone/solid";
import { glyph } from "../solid/glyph";
import { backupPicture, PICTURE_HINT, PICTURE_SUB, PICTURE_TEXT, PICTURE_TITLE } from "../windowPictureData";

export default function WindowPicture() {
  const [open, setOpen] = createSignal(false);
  const [quiet, setQuiet] = createSignal(false);
  return (
    <>
      <Button label="Delete the backup" labelKey="delete" onClick={() => setOpen(true)} />
      <Show when={open()}>
        <Window
          title={PICTURE_TITLE}
          sub={PICTURE_SUB}
          hint={PICTURE_HINT}
          picture={<span innerHTML={backupPicture} />}
          start={<Checkbox label="Don't ask again" checked={quiet()} onChange={setQuiet} />}
          text={PICTURE_TEXT}
          actions={[{ label: "Delete", labelKey: "delete", glyph: glyph("IconTrash"), primary: true }]}
          onClose={() => setOpen(false)}
        >
          {null}
        </Window>
      </Show>
    </>
  );
}
