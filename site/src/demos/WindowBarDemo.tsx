import { useState } from "react";
import { Card, WindowBar } from "@glimstone/react";

export default function WindowBarDemo() {
  const [maximised, setMaximised] = useState(false);
  const [last, setLast] = useState("Nothing yet");
  return (
    <div className="demo-window">
      <WindowBar
        appName="Example"
        maximised={maximised}
        text={{ minimise: "Minimise", maximise: "Maximise", restore: "Restore", close: "Close" }}
        onMinimise={() => setLast("Minimised")}
        onToggleMaximise={() => {
          setMaximised(!maximised);
          setLast(maximised ? "Restored" : "Maximised");
        }}
        onClose={() => setLast("Closed")}
        onDragStart={() => setLast("Moving the window")}
      />
      <div className="demo-shell">
        <div className="demo-shell-rail" />
        <div className="demo-shell-page">
          <Card title="Window">
            <p role="status">{last}</p>
          </Card>
        </div>
      </div>
    </div>
  );
}
