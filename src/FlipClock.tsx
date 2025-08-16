import { useState, useEffect } from "react";
import "./FlipClock.css";

function getFlipDuration() {
  // get the value of --flip-duration from the root element
  const root = document.documentElement;
  const duration = getComputedStyle(root)
    .getPropertyValue("--flip-duration")
    .trim();

  if (duration.endsWith("ms")) {
    return parseFloat(duration);
  } else if (duration.endsWith("s")) {
    return parseFloat(duration) * 1000;
  }
  return 400; // fallback
}

type FlipUnitProps = {
  digit: string;
  prevDigit: string;
  type: "seconds" | "minutes";
};

function FlipUnit({ digit, prevDigit, type }: FlipUnitProps) {
  const [flipping, setFlipping] = useState(false);
  const [bottomDigit, setBottomDigit] = useState(prevDigit);

  useEffect(() => {
    if (digit !== prevDigit) {
      setFlipping(true);
      const flipTime = getFlipDuration() * 2;
      const timeout = setTimeout(() => {
        setBottomDigit(digit);
        setFlipping(false);
      }, flipTime); // matches CSS transition
      return () => clearTimeout(timeout);
    }
  }, [digit, prevDigit]);

  return (
    <div className={`flip-unit-container ${type}`}>
      <div className={`upper-card`}>
        <div className="upper-card-text">{digit}</div>
      </div>
      <div className={`lower-card`}>
        <div className="lower-card-text">{bottomDigit}</div>
      </div>
      {flipping && (
        <>
          <div className="flip-card first">
            <p>{prevDigit}</p>
          </div>
          <div className="flip-card second">
            <p>{digit}</p>
          </div>
        </>
      )}
    </div>
  );
}

type FlipClockProps = {
  resetSignal?: boolean;
  onTimeUpdate?: (remainingSeconds: number) => void;
};

export default function FlipClock({
  resetSignal,
  onTimeUpdate,
}: FlipClockProps) {
  const MAX_TIME: number = 108 * 60;
  const MAX_MINUTE_BOXES: number = String(Math.floor(MAX_TIME / 60)).length;
  const MAX_SECOND_BOXES: number = 2;
  const [time, setTime] = useState(MAX_TIME);
  const [prevTime, setPrevTime] = useState(MAX_TIME);

  useEffect(() => {
    setTime(MAX_TIME);
  }, [resetSignal, MAX_TIME]);

  useEffect(() => {
    const timer = setInterval(() => {
      setPrevTime(time);
      setTime((prev) => {
        const newTime = prev - 1;
        onTimeUpdate?.(newTime);
        return newTime;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [time, onTimeUpdate]);

  const formatDigits = (value: number, padding: number) =>
    value.toString().padStart(padding, "0").split("");

  const [...m] = formatDigits(Math.floor(time / 60), MAX_MINUTE_BOXES);
  const [...pm] = formatDigits(Math.floor(prevTime / 60), MAX_MINUTE_BOXES);

  const [...s] = formatDigits(time % 60, MAX_SECOND_BOXES);
  const [...ps] = formatDigits(prevTime % 60, MAX_SECOND_BOXES);

  return (
    <div className="flip-clock">
      {m.map((value, index) => {
        return (
          <FlipUnit digit={value} prevDigit={pm[index]} type={"minutes"} />
        );
      })}
      <span className="colon"></span>
      {s.map((value, index) => {
        return (
          <FlipUnit digit={value} prevDigit={ps[index]} type={"seconds"} />
        );
      })}
    </div>
  );
}
