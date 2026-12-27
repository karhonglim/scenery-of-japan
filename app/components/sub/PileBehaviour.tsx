'use client';
import { useEffect } from 'react';

// The pile of prints (Pile.tsx), started once React has taken over the page (as SubBehaviour.tsx does for the rest).
export function PileBehaviour() {
  useEffect(() => { import('../../behaviour/pile').then(m => m.start()); }, []);
  return null;
}
