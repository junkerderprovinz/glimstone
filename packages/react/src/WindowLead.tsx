import type { ReactNode } from "react";
import { InfoBubble } from "./InfoBubble.tsx";

// The head of a window that asks: the picture on its band, the question under
// it with its (i), and one quieter line.
export function WindowLead({ id, subId, picture, title, sub, hint }: { id: string; subId?: string; picture: ReactNode; title: ReactNode; sub?: string; hint?: string }) {
  return (
    <>
      <div className="glim-window-picture" aria-hidden="true">
        {picture}
      </div>
      <div className="glim-window-ask">
        <div className="glim-window-question-row">
          <h2 id={id} className="glim-window-question">
            {title}
          </h2>
          {hint && <InfoBubble tip={hint} />}
        </div>
        {sub && (
          <p id={subId} className="glim-window-sub">
            {sub}
          </p>
        )}
      </div>
    </>
  );
}
