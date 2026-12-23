import { useEffect, useState } from 'react';

/**
 * The current time, refreshed every minute, so "upcoming" and "past" stay correct
 * while a page is left open (and render stays pure).
 */
export function useNow(intervalMs = 60_000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);
  return now;
}
