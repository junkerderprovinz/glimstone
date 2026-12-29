import { Button, ListRow, useConfirm } from "@glimstone/react";
import { LOST_FILES } from "../confirmData";

export default function ConfirmList() {
  const { confirm, confirmDialog } = useConfirm({ title: "Confirm", cancel: "Cancel", confirm: "Confirm" });
  const replace = () =>
    confirm("Replace 3 files? The copies in the target folder are newer.", {
      confirmLabel: "Replace",
      confirmAsk: { question: "Really replace?" },
      size: "large",
      extra: LOST_FILES.map((f) => <ListRow key={f.name} name={f.name} meta={f.meta} mono />),
    });
  return (
    <>
      <Button label="Replace files" labelKey={null} onClick={() => void replace()} />
      {confirmDialog}
    </>
  );
}
