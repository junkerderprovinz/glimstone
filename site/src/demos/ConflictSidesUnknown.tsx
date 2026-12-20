import { ConflictSides } from "@glimstone/react";
import { CONFLICT_DOWNLOAD, CONFLICT_FOLDER, CONFLICT_TEXT } from "../conflictData";

// A download whose size is not known yet against the file already in its
// folder: the unknown size stands quiet and is not marked as differing.
export default function ConflictSidesUnknown() {
  return <ConflictSides left={CONFLICT_FOLDER} right={CONFLICT_DOWNLOAD} text={CONFLICT_TEXT} lang="en" onKeep={() => {}} />;
}
