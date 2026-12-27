// The pages that are one pile of prints: /fuji/ and /book/people/. The prints themselves: Prints.tsx. Styles: app/pile.css (the prints)
// and app/pile-page.css (the page).
import type { View } from '../data/piles';
import { altOf } from '../data/photos';
import { hang, Print, tiny, type Style } from './Prints';
import { PileBehaviour } from './sub/PileBehaviour';
import { B, Page, type End } from './sub/Shell';
import { tileData } from './sub/Tiles';
import '../pile-page.css';

/** A page that is one pile. The first print lies there, the others wait outside the page on the side they were taken (app/behaviour/pile.js);
 *  at the end the pile is dealt out as one sheet. id: its paper and the name its end is counted under. still: what never moves. sheet: the words beside the sheet.
 *  next: the other pile, its address and name. deep: the paper of the last page, for a pile that ends at night. */
export function PilePage({ id, title, line, still, sheet, list, end, next, deep }: { id: string; title: string; line: string; still: string; sheet: string; list: View[]; end: End; next: [string, string]; deep?: string }) {
  const first = list[0];
  return (
    <Page season={id} end={end}>
      {/* the paper of the first photo; pile.js sets those of the others */}
      <style>{`.pg[data-now=${id}]{--paper:${first.paper}${deep ? `;--deep:${deep};--pale:#e6ebf4` : ''}}`}</style>
      <div className="pw" data-pile={id} style={{ '--n': list.length } as Style}>
        <div className="pw-stage pile-box">
          <header style={hang(first) as Style}><h1>{title}</h1><p>{line} <b>{still}</b></p></header>
          <i className="pw-tick l" /><i className="pw-tick r" /><i className="pw-tick b" />
          <ol className="pile" data-group="pile">
            {list.map((v, n) => (
              <li key={v.p.id} className={n ? 'pl' : 'pl in top'} data-big={v.big} data-place={v.place} data-line={v.line} data-paper={v.paper} data-night={v.night ? '' : undefined}
                style={{ ...hang(v), '--i': n, '--dx': +Math.sin(v.to).toFixed(3), '--dy': +(-Math.cos(v.to)).toFixed(3), '--turn': `${(n % 2 ? -1 : 1) * (7 + n % 3 * 3)}deg` } as Style}>
                <button type="button" {...tileData(v.p)} tabIndex={n ? -1 : 0} aria-label={`${v.big}, ${v.place}. ${v.line}`} style={{ '--c': v.p.sw, ...(n ? {} : { '--first': tiny(v.p) }) } as Style}>
                  <Print p={v.p} now={!n} sizes="(min-aspect-ratio: 1/1) 42vh, 80vw" alt={altOf(v.p)} />
                </button>
              </li>
            ))}
          </ol>
          <div className="pw-say" aria-live="polite">
            <b className="pw-big">{first.big}</b>
            <p><b>{first.place}</b> <span>{first.line}</span></p>
          </div>
          <span className="pw-cue" aria-hidden="true">Scroll<svg viewBox="0 0 12 16"><path d="M6 1v13M1 9.5 6 14.5 11 9.5" /></svg></span>
          <p className="pw-all">{sheet}<a href={`${B}/${next[0]}/`}>Next: {next[1]}</a></p>
        </div>
      </div>
      <PileBehaviour />
    </Page>
  );
}
