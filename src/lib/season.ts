/**
 * Client-side seasonal check (returns true strictly during Jan 1-7, 2027).
 * Always call inside useEffect/useState after mount so SSR hydration never mismatches.
 */
export function isNewYear2027Window(date: Date = new Date()): boolean {
  return (
    date.getFullYear() === 2027 &&
    date.getMonth() === 0 &&
    date.getDate() >= 1 &&
    date.getDate() <= 7
  );
}
