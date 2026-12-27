import { useState } from "react";
import { Button, Checkbox, Window } from "@glimstone/react";
import { Glyph } from "../glyph";
import { backupPicture, PICTURE_HINT, PICTURE_SUB, PICTURE_TEXT, PICTURE_TITLE } from "../windowPictureData";

export default function WindowPicture() {
  const [open, setOpen] = useState(false);
  const [quiet, setQuiet] = useState(false);
  return (
    <>
      <Button label="Delete the backup" labelKey="delete" onClick={() => setOpen(true)} />
      {open && (
        <Window
          title={PICTURE_TITLE}
          sub={PICTURE_SUB}
          hint={PICTURE_HINT}
          picture={<span dangerouslySetInnerHTML={{ __html: backupPicture }} />}
          start={<Checkbox label="Don't ask again" checked={quiet} onChange={setQuiet} />}
          text={PICTURE_TEXT}
          actions={[{ label: "Delete", labelKey: "delete", glyph: <Glyph name="IconTrash" />, primary: true }]}
          onClose={() => setOpen(false)}
        >
          {null}
        </Window>
      )}
    </>
  );
}
