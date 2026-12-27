import { Button, useConfirm } from "@glimstone/react";
import { backupPicture } from "../windowPictureData";

export default function ConfirmPicture() {
  const { confirm, confirmDialog } = useConfirm({ title: "Confirm", cancel: "Cancel", confirm: "Confirm" });
  const remove = () =>
    confirm("Delete the snapshot from 14 October? The archive on the target stays.", {
      confirmLabel: "Delete",
      confirmLabelKey: "delete",
      confirmAsk: { verb: "delete" },
      picture: <span dangerouslySetInnerHTML={{ __html: backupPicture }} />,
    });
  return (
    <>
      <Button label="Delete with a picture" labelKey="delete" onClick={() => void remove()} />
      {confirmDialog}
    </>
  );
}
