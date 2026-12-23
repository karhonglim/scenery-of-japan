'use client';
import { useEffect } from 'react';

// The place, season and planner pages: visit counting, the full-screen viewer and the menu, started once
// React has taken over the page (as on the home page, see Behaviour.tsx).
export function SubBehaviour() {
  useEffect(() => {
    import('../../behaviour/count').then(m => m.start());
    import('../../behaviour/viewer').then(m => m.start());
    import('../../behaviour/menu').then(m => m.start());
  }, []);
  return null;
}
