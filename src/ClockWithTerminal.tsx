import { useEffect, useRef, useState } from "react";
import FlipClock from "./FlipClock";
import { Terminal } from "xterm";
import "xterm/css/xterm.css";

export default function ClockWithTerminal() {
  const terminalRef = useRef<HTMLDivElement>(null);
  const [resetSignal, setResetSignal] = useState(false); // changes to trigger reset
  const [remainingSeconds, setRemainingSeconds] = useState(9999);

  const code = "4 8 15 16 23 42";

  const ENTER_KEY_CODE = 13;
  const BACKSPACE_KEY_CODE = 127;

  useEffect(() => {
    if (!terminalRef.current) return;

    const term = new Terminal({
      cursorBlink: true,
      theme: {
        background: "black",
        foreground: "lightgreen",
        cursor: "lightgreen",
        cursorAccent: "lightgreen",
      },
    });
    term.open(terminalRef.current);

    const prompt = () => term.write(">: ");
    prompt();

    let inputBuffer = "";

    term.onData((data) => {
      if (remainingSeconds > 4 * 60) {
        // Ignore input
        return;
      }

      const charCode = data.charCodeAt(0);

      if (charCode === ENTER_KEY_CODE) {
        // Enter pressed
        if (inputBuffer.trim() === code) {
          setResetSignal((prev) => !prev); // trigger reset
        }
        term.reset();
        inputBuffer = "";
        prompt();
      } else if (charCode === BACKSPACE_KEY_CODE) {
        // Backspace
        if (inputBuffer.length > 0) {
          inputBuffer = inputBuffer.slice(0, -1);
          term.write("\b \b");
        }
      } else {
        // Add character to buffer
        inputBuffer += data;
        term.write(data);
      }
    });

    return () => {
      term.dispose();
    };
  }, []);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "50%",
          width: "100%",
        }}
      >
        <FlipClock
          resetSignal={resetSignal}
          onTimeUpdate={(seconds) => setRemainingSeconds(seconds)}
        />
      </div>
      <div
        ref={terminalRef}
        style={{
          width: "100%",
          height: "25%",
          background: "black",
          textAlign: "left",
        }}
      />
    </div>
  );
}
