// A small map of Japan zoomed to a set of photos, one dot per place (drawn at build time).
import { LAND, X, Y, MAP_W, MAP_H } from '../../data/land';
import type { Photo } from '../../data/photos';
import { B } from './Shell';

export function MiniMap({ list, label, link, minSpan = 150 }: { list: Photo[]; label: string; link?: { href: string; text: string }; minSpan?: number }) {
  const pts = new Map<string, [number, number]>();
  for (const p of list) if (p.lat != null && p.lon != null) pts.set(`${p.lat.toFixed(2)},${p.lon.toFixed(2)}`, [X(p.lon), Y(p.lat)]);
  const xs = [...pts.values()].map(v => v[0]), ys = [...pts.values()].map(v => v[1]);
  let vb = `0 0 ${MAP_W} ${MAP_H}`;
  if (xs.length) {
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    const span = Math.max(minSpan, (Math.max(...xs) - Math.min(...xs)) * 1.5, (Math.max(...ys) - Math.min(...ys)) * 1.5);
    vb = `${(cx - span / 2).toFixed(1)} ${(cy - span / 2).toFixed(1)} ${span.toFixed(1)} ${span.toFixed(1)}`;
  }
  const r = (+vb.split(' ')[2]) / 70;
  return (
    <div className="pg-map">
      <svg viewBox={vb} role="img" aria-label={label} preserveAspectRatio="xMidYMid slice">
        <path className="land" d={LAND} />
        {[...pts.values()].map(([x, y], i) => <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={r.toFixed(2)} />)}
      </svg>
      {link && <a href={link.href.startsWith('/') ? link.href : `${B}/${link.href}`}>{link.text}</a>}
    </div>
  );
}
