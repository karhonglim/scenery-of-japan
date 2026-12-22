// Read at build time only: when to go and how to get there for each place name (app/data/visit.json).
import raw from './visit.json';

export type Answer = { when: string; how: string; know?: string; src: string[]; checked: string; ok: boolean };

const shown = new Map(Object.entries(raw as Record<string, unknown>)
  .filter((e): e is [string, Answer] => !e[0].startsWith('_') && ((e[1] as Answer).ok || process.env.ASK_DRAFTS === '1')));

export const answers = () => shown;
export const answerFor = (place: string) => shown.get(place);
