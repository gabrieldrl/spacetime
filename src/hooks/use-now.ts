import { useEffect, useState } from "react";

/** The time now, in ms, updated every `every` ms: for "edited 5 minutes ago". */
export function useNow(every = 30_000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), every);
    return () => clearInterval(timer);
  }, [every]);
  return now;
}
