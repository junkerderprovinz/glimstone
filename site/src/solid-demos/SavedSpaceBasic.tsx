import { SavedSpace } from "@glimstone/solid";
import { SERVERS, TOGETHER } from "../savedSpaceData";

export default function SavedSpaceBasic() {
  return (
    <div style={{ width: "100%", "max-width": "480px" }}>
      <SavedSpace parts={SERVERS} together={TOGETHER} />
    </div>
  );
}
