const BASE = '/scenery-of-japan';

export const metadata = { title: 'Not found · Lim Kar Hong', robots: { index: false } };

export default function NotFound() {
  return (
    <div className="lost">
      <style>{`
html,html body{margin:0;height:100%}
html body{background:#222 url(${BASE}/photos/winter/4-torii-snowfall-1080.jpg) center/cover;background-image:image-set(url(${BASE}/photos/winter/4-torii-snowfall-1080.avif) type('image/avif'),url(${BASE}/photos/winter/4-torii-snowfall-1080.jpg) type('image/jpeg'))}
.lost{position:fixed;inset:0;display:grid;place-items:end start;padding:max(6vw,24px);box-sizing:border-box;color:#fff;font-family:var(--mplus),system-ui,sans-serif;z-index:100}
.lost::before{content:"";position:fixed;inset:0;background:linear-gradient(to top,rgba(0,0,0,.7),rgba(0,0,0,.1) 60%)}
.lost main{position:relative;max-width:30ch}
.lost h1{font:500 clamp(34px,6vw,60px)/1.1 var(--mincho,serif);margin:0 0 12px;color:#e6ebf4;text-shadow:0 0 14px #262b3a}
.lost p{margin:0 0 28px;font-size:17px;opacity:.85}
.lost a{display:inline-block;background:#e6ebf4;color:#262b3a;text-decoration:none;font-weight:700;padding:13px 26px;border-radius:999px}
`}</style>
      <main>
        <h1>This page is lost in the snow.</h1>
        <p>The link may be old or mistyped.</p>
        <a href={`${BASE}/`}>Back to the photos</a>
      </main>
    </div>
  );
}
