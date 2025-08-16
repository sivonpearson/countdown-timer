// import { useState } from "react";
import "./App.css";
import ClockWithTerminal from "./ClockWithTerminal";

// 4mins-1min: calm alarm sounding every 2.5 seconds
// 1min-10s: loud alarm sounding every 2.5 seconds
// 10s-0s: loud alarm sounding every tick

// also make reset animation for clock

function App() {
  return (
    <>
      <ClockWithTerminal />
    </>
  );
}

export default App;
