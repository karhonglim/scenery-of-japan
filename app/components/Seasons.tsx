// The seasons collage that opens /album/. Behaviour: app/behaviour/seasons.js.
import type React from 'react';

// Four seasons in one statement, with photos drifting around it at different speeds (seasons.js). Each photo opens full screen. To swap one, change its data-id and the two file names.
export function Collage() {
  return (
    <section className="band collage" id="collage" aria-labelledby="clh">
      <div className="cl-stage">
        <div className="cl-say">
          <h1 id="clh">Chasing sakura in spring, hydrangeas in summer, red leaves in autumn and snow in winter.</h1>
          {' '}
          <p className="cl-by">
            Photographed across Japan by Kar Hong, 2024–2026.{' '}
            <a className="cl-follow" data-where="collage" href="https://www.instagram.com/lim.karhong/">
              Follow @lim.karhong
            </a>
          </p>
        </div>
        {' '}
        <figure className="cl-ph" data-speed="-.1" style={{ "--x": "3%", "--y": "5%", "--w": "20vw", "--px": "0%", "--py": "0%", "--pw": "58%", "--ar": "1.5" } as React.CSSProperties}>
          <button type="button" data-id="pmxuhk08ikhg6x" aria-label="Open the photo: Cherry blossom over the red gate of Senso-ji">
            <picture>
              <source type="image/avif" media="(min-width: 641px)" data-srcset="/scenery-of-japan/gallery/mid/pmxuhk08ikhg6x.avif" />
              <source media="(min-width: 641px)" data-srcset="/scenery-of-japan/gallery/mid/pmxuhk08ikhg6x.jpg" />
              <source type="image/avif" data-srcset="/scenery-of-japan/gallery/thumb/pmxuhk08ikhg6x.avif" />
              <img data-src="/scenery-of-japan/gallery/thumb/pmxuhk08ikhg6x.jpg" alt="Cherry blossom over the red gate of Senso-ji" decoding="async" />
            </picture>
          </button>
          <figcaption>
            Asakusa{' '}
            <time>Mar 2026</time>
          </figcaption>
        </figure>
        {' '}
        <figure className="cl-ph" data-speed="-.05" style={{ "--x": "69%", "--y": "8%", "--w": "11.5vw", "--px": "64%", "--py": "4.8%", "--pw": "36%", "--ar": "0.75" } as React.CSSProperties}>
          <button type="button" data-id="pmxuhl5ehp4vs0" aria-label="Open the photo: Mount Fuji above a hill of pink cherry blossom">
            <picture>
              <source type="image/avif" media="(min-width: 641px)" data-srcset="/scenery-of-japan/gallery/mid/pmxuhl5ehp4vs0.avif" />
              <source media="(min-width: 641px)" data-srcset="/scenery-of-japan/gallery/mid/pmxuhl5ehp4vs0.jpg" />
              <source type="image/avif" data-srcset="/scenery-of-japan/gallery/thumb/pmxuhl5ehp4vs0.avif" />
              <img data-src="/scenery-of-japan/gallery/thumb/pmxuhl5ehp4vs0.jpg" alt="Mount Fuji above a hill of pink cherry blossom" decoding="async" />
            </picture>
          </button>
          <figcaption>
            Matsuda{' '}
            <time>Feb 2026</time>
          </figcaption>
        </figure>
        {' '}
        <figure className="cl-ph" data-speed="-.14" style={{ "--x": "37%", "--y": "0%", "--w": "15vw", "--px": "8%", "--py": "15.2%", "--pw": "50%", "--ar": "1.5" } as React.CSSProperties}>
          <button type="button" data-id="pmxuhl8yig8a7w" aria-label="Open the photo: Red lanterns lining the stone steps of Kifune Shrine">
            <picture>
              <source type="image/avif" media="(min-width: 641px)" data-srcset="/scenery-of-japan/gallery/mid/pmxuhl8yig8a7w.avif" />
              <source media="(min-width: 641px)" data-srcset="/scenery-of-japan/gallery/mid/pmxuhl8yig8a7w.jpg" />
              <source type="image/avif" data-srcset="/scenery-of-japan/gallery/thumb/pmxuhl8yig8a7w.avif" />
              <img data-src="/scenery-of-japan/gallery/thumb/pmxuhl8yig8a7w.jpg" alt="Red lanterns lining the stone steps of Kifune Shrine" decoding="async" />
            </picture>
          </button>
          <figcaption>
            Kyoto{' '}
            <time>Aug 2026</time>
          </figcaption>
        </figure>
        {' '}
        <figure className="cl-ph" data-speed=".06" style={{ "--x": "87%", "--y": "38%", "--w": "10vw", "--px": "66%", "--py": "22.2%", "--pw": "30%", "--ar": "0.75" } as React.CSSProperties}>
          <button type="button" data-id="pmxuhipca902lu" aria-label="Open the photo: Blue hydrangeas along the steps of Meigetsu-in">
            <picture>
              <source type="image/avif" media="(min-width: 641px)" data-srcset="/scenery-of-japan/gallery/mid/pmxuhipca902lu.avif" />
              <source media="(min-width: 641px)" data-srcset="/scenery-of-japan/gallery/mid/pmxuhipca902lu.jpg" />
              <source type="image/avif" data-srcset="/scenery-of-japan/gallery/thumb/pmxuhipca902lu.avif" />
              <img data-src="/scenery-of-japan/gallery/thumb/pmxuhipca902lu.jpg" alt="Blue hydrangeas along the steps of Meigetsu-in" decoding="async" />
            </picture>
          </button>
          <figcaption>
            Kamakura{' '}
            <time>Jun 2026</time>
          </figcaption>
        </figure>
        {' '}
        <figure className="cl-ph" data-speed=".04" style={{ "--x": "3%", "--y": "42%", "--w": "10vw", "--px": "2%", "--py": "65.6%", "--pw": "32%", "--ar": "0.75" } as React.CSSProperties}>
          <button type="button" data-id="pmxuhls14d0ukl" aria-label="Open the photo: Hills of red kochia at Hitachi Seaside Park">
            <picture>
              <source type="image/avif" media="(min-width: 641px)" data-srcset="/scenery-of-japan/gallery/mid/pmxuhls14d0ukl.avif" />
              <source media="(min-width: 641px)" data-srcset="/scenery-of-japan/gallery/mid/pmxuhls14d0ukl.jpg" />
              <source type="image/avif" data-srcset="/scenery-of-japan/gallery/thumb/pmxuhls14d0ukl.avif" />
              <img data-src="/scenery-of-japan/gallery/thumb/pmxuhls14d0ukl.jpg" alt="Hills of red kochia at Hitachi Seaside Park" decoding="async" />
            </picture>
          </button>
          <figcaption>
            Ibaraki{' '}
            <time>Oct 2025</time>
          </figcaption>
        </figure>
        {' '}
        <figure className="cl-ph" data-speed="-.12" style={{ "--x": "13%", "--y": "74%", "--w": "18vw", "--px": "40%", "--py": "68%", "--pw": "60%", "--ar": "1.5" } as React.CSSProperties}>
          <button type="button" data-id="pmxuhkz8x0vp3x" aria-label="Open the photo: Mount Fuji through a red torii and autumn leaves">
            <picture>
              <source type="image/avif" media="(min-width: 641px)" data-srcset="/scenery-of-japan/gallery/mid/pmxuhkz8x0vp3x.avif" />
              <source media="(min-width: 641px)" data-srcset="/scenery-of-japan/gallery/mid/pmxuhkz8x0vp3x.jpg" />
              <source type="image/avif" data-srcset="/scenery-of-japan/gallery/thumb/pmxuhkz8x0vp3x.avif" />
              <img data-src="/scenery-of-japan/gallery/thumb/pmxuhkz8x0vp3x.jpg" alt="Mount Fuji through a red torii and autumn leaves" decoding="async" />
            </picture>
          </button>
          <figcaption>
            Fujiyoshida{' '}
            <time>Nov 2025</time>
          </figcaption>
        </figure>
        {' '}
        <figure className="cl-ph" data-speed="-.06" style={{ "--x": "57%", "--y": "79%", "--w": "16vw", "--px": "6%", "--py": "81.8%", "--pw": "52%", "--ar": "1.5" } as React.CSSProperties}>
          <button type="button" data-id="pmxuhma50bnp0m" aria-label="Open the photo: Snow falling on the lit inns of Ginzan Onsen">
            <picture>
              <source type="image/avif" media="(min-width: 641px)" data-srcset="/scenery-of-japan/gallery/mid/pmxuhma50bnp0m.avif" />
              <source media="(min-width: 641px)" data-srcset="/scenery-of-japan/gallery/mid/pmxuhma50bnp0m.jpg" />
              <source type="image/avif" data-srcset="/scenery-of-japan/gallery/thumb/pmxuhma50bnp0m.avif" />
              <img data-src="/scenery-of-japan/gallery/thumb/pmxuhma50bnp0m.jpg" alt="Snow falling on the lit inns of Ginzan Onsen" decoding="async" />
            </picture>
          </button>
          <figcaption>
            Yamagata{' '}
            <time>Jan 2026</time>
          </figcaption>
        </figure>
        {' '}
        <figure className="cl-ph" data-speed="-.09" style={{ "--x": "80%", "--y": "68%", "--w": "11vw", "--px": "64%", "--py": "83.4%", "--pw": "34%", "--ar": "0.75" } as React.CSSProperties}>
          <button type="button" data-id="pmxuhjsbx4kohg" aria-label="Open the photo: A snow monkey sitting in falling snow">
            <picture>
              <source type="image/avif" media="(min-width: 641px)" data-srcset="/scenery-of-japan/gallery/mid/pmxuhjsbx4kohg.avif" />
              <source media="(min-width: 641px)" data-srcset="/scenery-of-japan/gallery/mid/pmxuhjsbx4kohg.jpg" />
              <source type="image/avif" data-srcset="/scenery-of-japan/gallery/thumb/pmxuhjsbx4kohg.avif" />
              <img data-src="/scenery-of-japan/gallery/thumb/pmxuhjsbx4kohg.jpg" alt="A snow monkey sitting in falling snow" decoding="async" />
            </picture>
          </button>
          <figcaption>
            Nagano{' '}
            <time>Jan 2025</time>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
