import { useEffect, useRef } from 'react';

// Calls fn now and then every `ms` milliseconds (paused while the tab is hidden).
export default function usePolling(fn, ms = 5000, deps = []) {
  const saved = useRef(fn);
  saved.current = fn;
  useEffect(() => {
    const run = () => { if (!document.hidden) saved.current(); };
    run();
    const id = setInterval(run, ms);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
