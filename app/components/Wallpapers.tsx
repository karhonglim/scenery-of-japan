// Phone wallpapers, with the box to ask for a different photo. Behaviour: app/behaviour/extras.js.

export function Wallpapers() {
  return (
    <section className="band walls" id="wallpapers" aria-labelledby="wph" hidden>
      <div className="wrap">
        <h2 id="wph">Phone wallpapers</h2>
        {' '}
        <p className="lead">One for each season, free for your phone. Tap to save.</p>
        {' '}
        <div className="wgrid">
          <a className="wall" href="wallpapers/spring-skytree-sakura.jpg" download="lim-karhong-spring-skytree-sakura.jpg" data-wall="spring-skytree-sakura">
            <span className="wscreen">
              <img data-near="wallpapers/spring-skytree-sakura-preview.jpg" alt="Tokyo Skytree framed by pink cherry blossom" loading="lazy" width="360" height="780" />
              <span className="wclock" aria-hidden="true" />
            </span>
            <span className="wname">Spring</span>
          </a>
          <a className="wall" href="wallpapers/summer-torii-in-the-waves.jpg" download="lim-karhong-summer-torii-in-the-waves.jpg" data-wall="summer-torii-in-the-waves">
            <span className="wscreen">
              <img data-near="wallpapers/summer-torii-in-the-waves-preview.jpg" alt="A stone torii standing in rough, misty sea" loading="lazy" width="360" height="780" />
              <span className="wclock" aria-hidden="true" />
            </span>
            <span className="wname">Summer</span>
          </a>
          <a className="wall" href="wallpapers/autumn-moon-tokyo-tower.jpg" download="lim-karhong-autumn-moon-tokyo-tower.jpg" data-wall="autumn-moon-tokyo-tower">
            <span className="wscreen">
              <img data-near="wallpapers/autumn-moon-tokyo-tower-preview.jpg" alt="A full moon resting on the tip of Tokyo Tower" loading="lazy" width="360" height="780" />
              <span className="wclock" aria-hidden="true" />
            </span>
            <span className="wname">Autumn</span>
          </a>
          <a className="wall" href="wallpapers/winter-torii-snowfall.jpg" download="lim-karhong-winter-torii-snowfall.jpg" data-wall="winter-torii-snowfall">
            <span className="wscreen">
              <img data-near="wallpapers/winter-torii-snowfall-preview.jpg" alt="A red torii gate in heavy snowfall" loading="lazy" width="360" height="780" />
              <span className="wclock" aria-hidden="true" />
            </span>
            <span className="wname">Winter</span>
          </a>
        </div>
        {' '}
        <p className="wnote">For personal use, please.</p>
        {' '}
        {/* the request box stays folded until asked for */}
        <details className="wreqd" id="wreqd">
          <summary>Want a different photo?</summary>
        <form className="wreq" id="wreq" noValidate>
          <label htmlFor="wreqt">Tell me which one and I’ll make it into a wallpaper.</label>
          {' '}
          <textarea id="wreqt" rows={2} maxLength={300} placeholder="For example: Fuji under the stars" />
          {' '}
          <button type="submit">Send on Instagram</button>
          {' '}
          <p className="wreq-sub wreq-how">Opens a chat with @lim.karhong. Your message is copied, so just paste it.</p>
        </form>
        </details>
      </div>
    </section>
  );
}
