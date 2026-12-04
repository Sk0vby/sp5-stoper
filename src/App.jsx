import { useState, useEffect, useBcf } from 'react';
//import 'bootstrap/dist/css/bootstrap.css'; 
import './App.css';

const STORAGE_KEY = 'stopwatch';

function loadSavedState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return { seconds: 0, laps: [], restored: false };
  }

  try {
    const parsed = JSON.parse(raw);
    const seconds = typeof parsed?.seconds === 'number' ? parsed.seconds : 0;
    const laps = Array.isArray(parsed?.laps) ? parsed.laps : [];
    console.log(`Przywrócono: ${seconds} s, okrążeń: ${laps.length}`);
    return { seconds, laps, restored: true };
  } catch {
    return { seconds: 0, laps: [], restored: false };
  }
}

export default function App() {
  const [initialState] = useState(() => loadSavedState());
  const [seconds, setSeconds] = useState(initialState.seconds);
  const [isRunning, setIsRunning] = useState(false);
  const [laps, setLaps] = useState(initialState.laps);

  useEffect(() => {
    if (!isRunning) {
      return undefined;
    }

    const intervalId = setInterval(() => {
      setSeconds((prevSeconds) => prevSeconds + 1);
    }, 1000);

    return () => clearInterval(intervalId);
  }, [isRunning]);

  function saveToStorage(nextSeconds, nextLaps) {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ seconds: nextSeconds, laps: nextLaps })
    );
  }

  function handleStart() {
    setIsRunning(true);
  }

  function handleStop() {
    setIsRunning(false);
    saveToStorage(seconds, laps);
  }

  function handleReset() {
    setIsRunning(false);
    setSeconds(0);
    setLaps([]);
    console.log([]);
    saveToStorage(0, []);
  }

  function handleLap() {
    const updatedLaps = [...laps, seconds];
    setLaps(updatedLaps);
    console.log(updatedLaps);
    saveToStorage(seconds, updatedLaps);
  }

  function handleClearMemory() {
    setIsRunning(false);
    setSeconds(0);
    setLaps([]);
    localStorage.removeItem(STORAGE_KEY);
    console.log('Pamięć wyczyszczona');
  }

  return (
    <div className="container py-4">
      <h2>Stoper</h2>
      <h1>{seconds} s</h1>

      <div className="btn-group mb-3" role="group" aria-label="Sterowanie stoperem">
        <button
          type="button"
          className="btn btn-success"
          onClick={handleStart}
          disabled={isRunning}
        >
          Start
        </button>
        <button
          type="button"
          className="btn btn-danger"
          onClick={handleStop}
          disabled={!isRunning}
        >
          Stop
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleReset}
        >
          Reset
        </button>
        <button
          type="button"
          className="btn btn-info"
          onClick={handleLap}
        >
          Okrążenie
        </button>
      </div>

      <div className="mb-3">
        <button
          type="button"
          className="btn btn-outline-danger"
          onClick={handleClearMemory}
        >
          Wyczyść pamięć
        </button>
      </div>

      <ol className="list-group list-group-numbered">
        {laps.map((lapTime, index) => (
          <li key={index} className="list-group-item">
            {lapTime} s
          </li>
        ))}
      </ol>
    </div>
  );
}
