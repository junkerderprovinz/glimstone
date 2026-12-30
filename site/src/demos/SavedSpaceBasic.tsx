import { SavedSpace } from "@glimstone/react";
import { SERVERS, TOGETHER } from "../savedSpaceData";

export default function SavedSpaceBasic() {
  return (
    <div style={{ width: "100%", maxWidth: 480 }}>
      <SavedSpace parts={SERVERS} together={TOGETHER} />
    </div>
  );
}
