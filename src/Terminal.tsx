import { useEffect, useRef } from "react";
import { Terminal } from "xterm";
import "xterm/css/xterm.css";

type TerminalProps = {
  inputAllowed: boolean;
  resetSignal: () => void;
  resetCode: string;
};

export default function ClockWithTerminal({
  inputAllowed,
  resetSignal,
  resetCode,
}: TerminalProps) {
  const terminalRef = useRef<HTMLDivElement>(null);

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
      if (inputAllowed) {
        // Ignore input
        return;
      }

      const charCode = data.charCodeAt(0);

      if (charCode === ENTER_KEY_CODE) {
        // Enter pressed
        if (inputBuffer.trim() === resetCode) {
          resetSignal(); // trigger reset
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
      ref={terminalRef}
      style={{
        width: "100%",
        height: "25%",
        background: "black",
        textAlign: "left",
      }}
    />
  );
}
