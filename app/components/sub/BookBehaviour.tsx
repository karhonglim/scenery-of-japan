'use client';
import { useEffect } from 'react';

// A season's book: visit counting and turning the pages, started once React has taken over the page.
export function BookBehaviour() {
  useEffect(() => {
    import('../../behaviour/count').then(m => m.start());
    import('../../behaviour/book').then(m => document.querySelectorAll('.bk').forEach(el => m.start(el)));
  }, []);
  return null;
}
