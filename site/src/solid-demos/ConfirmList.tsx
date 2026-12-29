import { For, getOwner, runWithOwner } from "solid-js";
import { Button, ListRow, useConfirm } from "@glimstone/solid";
import { LOST_FILES } from "../confirmData";

export default function ConfirmList() {
  const { confirm, confirmDialog } = useConfirm({ title: "Confirm", cancel: "Cancel", confirm: "Confirm" });
  // A press runs outside the component, so the list is made under its owner.
  const owner = getOwner();
  const replace = () =>
    confirm("Replace 3 files? The copies in the target folder are newer.", {
      confirmLabel: "Replace",
      confirmAsk: { question: "Really replace?" },
      size: "large",
      extra: runWithOwner(owner, () => <For each={LOST_FILES}>{(f) => <ListRow name={f.name} meta={f.meta} mono />}</For>),
    });
  return (
    <>
      <Button label="Replace files" labelKey={null} onClick={() => void replace()} />
      {confirmDialog}
    </>
  );
}
