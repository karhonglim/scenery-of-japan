'use client';
import { useEffect } from 'react';

// /forecast/: the bar and the page take the paper of the season being read, so that no strip of another season stands beside it.
export function Papers() {
  useEffect(() => {
    const pg = document.querySelector<HTMLElement>('.pg')!;
    const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) pg.dataset.now = (e.target as HTMLElement).dataset.now; }, { rootMargin: '-50% 0px -50% 0px' });
    document.querySelectorAll('.fc-part').forEach(s => io.observe(s));
    return () => io.disconnect();
  }, []);
  return null;
}
