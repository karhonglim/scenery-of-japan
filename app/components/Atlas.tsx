// The photo atlas: the site bar, the atlas tool's own cover (hidden on the published site), the map
// with its place search and viewer, colour and mood, the trip chapters, the publish panel,
// the drop zone, the full-screen viewer and the toast. Behaviour: app/behaviour/atlas.js.

export function SiteBar() {
  return (
    <nav className="bar" id="bar" aria-label="Site">
      <a className="bar-name" href="#hero">Lim Kar Hong</a>
      {' '}
      <div className="bar-links">
        <a href="#atlas">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 21s-6.5-5.6-6.5-11A6.5 6.5 0 0 1 18.5 10c0 5.4-6.5 11-6.5 11z" />
            <circle cx="12" cy="10" r="2.4" />
          </svg>
          <span>Map</span>
        </a>
        <a href="#chapters">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3.5" y="5" width="17" height="14" rx="2" />
            <path d="M3.5 15l5-4.5 4 3.5 3-2.5 5 4" />
          </svg>
          <span>Trip</span>
        </a>
        <a href="#months">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3.5" y="5" width="17" height="15" rx="2" />
            <path d="M3.5 10h17M8 3v4M16 3v4" />
          </svg>
          <span>Months</span>
        </a>
        <a href="#mood">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="8.5" />
            <circle cx="12" cy="7.5" r="1.4" />
            <circle cx="8" cy="13.5" r="1.4" />
            <circle cx="16" cy="13.5" r="1.4" />
          </svg>
          <span>Colour</span>
        </a>
        <a className="wide" href="#wallpapers">
          <span>Wallpapers</span>
        </a>
        <a className="wide" href="#about">
          <span>About</span>
        </a>
      </div>
      {' '}
      <a className="bar-follow" data-where="bar" href="https://www.instagram.com/lim.karhong/">Follow</a>
    </nav>
  );
}

export function AtlasCover() {
  return (
    <header className="band">
      <img id="cover" alt="" fetchPriority="high" />
      <p id="ccap" />
      <p className="kanji" lang="ja" aria-hidden="true">
        <span>日</span>
        <span>本</span>
        <span>の</span>
        <span>風</span>
        <span>景</span>
      </p>
      {' '}
      <div className="wrap">
        <div>
          <h1 id="ttl">Scenery of Japan</h1>
          {' '}
          <p id="intro">Your photos pinned where you took them, replayed day by day and sorted by colour and mood.</p>
          {' '}
          <div id="status" role="status">Loading…</div>
        </div>
        {' '}
        <div className="acts">
          <label className="btn solid own" htmlFor="files">
            Add photos
            <input id="files" type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" multiple />
          </label>
          {' '}
          <button id="exp" className="own" type="button" hidden>Publish favourites</button>
          {' '}
          <button id="clear" className="own" type="button" hidden>Remove all</button>
        </div>
      </div>
    </header>
  );
}

export function Atlas() {
  return (
    <section className="band" id="atlas" aria-label="Map and photo">
      <div className="wrap">
        <h2 className="mapsec">Where each photo was taken</h2>
        {' '}
        <div className="psearch" id="psearch" hidden>
          <input type="search" id="pq" placeholder="Search a place: Kyoto, Fuji, Nikko…" aria-label="Search the photos by place" autoComplete="off" enterKeyHint="search" spellCheck="false" />
          {' '}
          <div className="pchips" id="pchips" role="group" aria-label="Places" />
          {' '}
          <p className="pres" id="pres" aria-live="polite" hidden />
          {' '}
          <div className="mstrip pstrip" id="pstrip" hidden />
        </div>
      </div>
      {' '}
      <div className="wrap main">
        <div>
          <div className="mapbox">
            <svg id="map" role="img" aria-label="Map of Japan with a pin for each photo">
              <g id="vp">
                <path className="land" d="M368.0 391.8L366.5 393.3L363.7 392.8L362.1 390.7L362.6 388.3L365.5 386.4L368.3 390.1L368.0 391.8ZM528.9 327.1L525.8 327.2L525.1 326.8L526.9 325.8L527.1 324.2L528.2 321.2L528.2 320.4L525.7 320.2L525.9 316.9L527.7 313.6L532.7 308.3L534.1 307.4L534.3 309.6L532.7 315.0L532.5 317.0L536.4 317.4L533.9 323.8L528.9 327.1ZM418.5 468.5L415.0 471.9L412.0 471.6L410.4 470.1L409.9 468.2L412.8 465.3L415.3 461.1L417.6 459.2L419.4 458.2L420.8 458.2L417.6 464.1L418.5 468.5ZM279.0 629.5L275.3 630.3L273.3 629.4L271.4 624.5L275.0 621.4L279.7 624.4L280.7 625.3L279.0 629.5ZM289.9 624.1L287.1 624.5L287.0 622.2L289.3 617.0L289.5 613.2L291.6 608.3L292.5 607.2L293.2 606.9L293.9 608.4L293.1 614.3L291.0 618.8L289.9 624.1ZM261.6 550.8L259.0 552.2L258.7 550.9L257.6 550.2L259.4 548.3L259.4 547.5L258.2 546.2L259.6 541.2L259.2 539.1L264.3 538.4L265.3 540.3L265.3 546.4L261.6 550.8ZM235.6 475.1L233.5 476.7L232.6 474.2L233.5 467.2L237.4 468.6L237.4 470.8L235.6 475.1ZM239.0 465.9L238.3 467.8L236.2 466.4L235.2 465.2L237.2 459.1L236.9 456.8L237.1 455.7L241.1 452.5L241.8 453.1L242.1 454.0L241.7 455.4L241.9 458.4L238.9 463.3L239.0 465.9ZM215.7 528.6L216.9 529.7L218.8 529.1L220.2 529.0L221.3 529.5L222.6 532.3L223.1 533.9L220.7 534.1L219.7 534.5L218.5 536.6L216.6 535.8L215.4 534.9L215.2 533.5L215.7 528.6ZM271.2 543.1L268.4 543.2L267.2 542.8L266.7 541.5L270.7 538.9L273.8 539.4L272.4 541.7L271.2 543.1ZM617.2 26.7L616.0 29.2L614.3 25.4L613.9 21.4L614.9 21.4L616.7 22.0L617.1 24.0L617.2 26.7ZM624.4 35.2L622.2 35.5L619.6 33.8L619.2 31.8L621.1 30.1L623.0 30.7L624.9 32.9L625.5 34.0L624.4 35.2ZM565.7 156.8L565.0 157.0L564.2 156.6L563.4 153.6L564.1 152.0L566.2 150.9L568.2 150.6L566.5 156.1L565.7 156.8ZM399.7 460.7L399.1 461.4L398.5 461.2L396.5 463.1L396.0 461.3L394.4 460.1L394.2 459.2L398.9 458.6L400.4 459.1L399.7 460.7ZM564.9 450.9L564.6 452.8L562.8 452.4L562.0 451.2L562.1 449.0L563.9 449.0L564.9 450.9ZM229.0 526.4L228.2 526.8L227.2 523.2L226.4 521.9L227.7 521.2L230.1 514.7L230.5 517.3L231.5 519.9L232.4 520.3L231.5 522.2L230.1 522.8L229.0 526.4ZM242.4 511.1L240.2 513.0L238.5 513.0L240.0 510.8L240.2 509.7L241.5 506.8L243.9 505.7L245.0 505.6L243.0 508.6L242.4 511.1ZM252.3 490.0L250.0 491.7L248.4 490.4L249.2 486.8L249.7 485.7L251.6 486.8L252.3 490.0ZM342.3 475.4L341.4 477.0L338.5 476.5L339.7 475.1L340.5 473.4L341.2 473.1L341.7 474.9L342.3 475.4ZM332.2 482.2L333.8 483.7L337.5 483.1L338.0 483.5L336.9 484.8L335.3 486.1L332.3 485.1L330.4 485.1L330.1 482.9L330.3 482.1L332.2 482.2ZM249.8 573.7L248.8 574.4L249.4 571.3L252.0 568.5L252.2 570.3L249.8 573.7ZM653.3 775.3L652.7 775.4L650.7 771.1L651.3 770.9L652.4 771.6L653.8 774.0L653.3 775.3ZM706.2 75.3L710.3 75.5L712.1 75.3L715.2 75.9L727.5 82.0L731.2 82.8L735.1 82.9L737.8 82.4L740.1 80.7L747.6 73.4L755.4 66.6L756.3 66.9L756.3 68.7L755.7 70.8L752.2 77.0L748.4 85.2L747.6 89.4L748.8 93.5L751.2 96.9L753.1 101.5L755.3 107.9L758.4 108.7L760.1 108.8L763.2 106.9L766.1 104.4L768.6 104.1L771.3 104.6L767.8 106.3L764.5 108.3L761.7 112.3L760.6 113.0L757.4 112.8L755.5 112.9L751.7 114.6L748.4 116.4L745.2 118.7L741.8 120.0L738.1 120.3L732.3 122.1L728.6 122.3L721.7 120.6L718.3 121.1L710.9 124.7L704.2 130.1L698.4 136.1L693.5 143.2L691.5 147.0L690.3 151.2L690.2 154.0L689.7 156.6L688.6 158.5L687.2 160.0L683.2 159.1L676.5 155.3L663.7 149.7L650.1 141.1L642.4 136.8L628.0 138.1L614.4 146.3L613.2 145.6L608.0 140.0L605.5 137.8L602.5 137.1L600.2 137.2L598.0 137.6L595.0 140.5L593.8 142.6L593.0 145.0L592.7 146.6L593.1 148.3L596.0 152.0L599.6 154.7L601.2 155.3L604.6 155.1L606.2 155.3L612.0 160.9L618.3 166.1L619.7 167.8L617.4 169.6L614.8 170.5L611.9 170.3L608.9 169.6L603.8 167.4L601.7 169.3L598.3 173.1L596.5 177.3L594.9 179.2L591.2 181.8L587.3 183.1L585.2 182.6L583.7 181.0L582.8 179.1L582.3 176.9L583.2 172.2L585.2 167.9L586.0 163.5L584.3 157.3L583.3 156.0L579.1 152.4L577.2 148.9L576.7 144.5L576.9 142.1L578.0 136.7L579.0 134.0L580.9 133.1L583.0 132.6L586.2 130.7L589.7 128.2L593.1 125.3L596.5 121.8L598.2 118.0L595.4 113.3L594.8 110.5L595.2 107.9L598.2 106.5L601.4 107.5L607.8 111.4L609.0 111.8L613.4 112.0L619.3 112.8L622.8 112.6L624.4 112.0L627.0 108.8L628.2 104.7L627.7 99.5L627.7 94.3L629.3 90.1L634.3 83.2L635.7 79.2L636.2 69.5L638.0 65.2L639.5 60.7L640.2 51.3L638.1 42.4L636.1 38.0L633.7 33.8L634.1 29.8L636.0 26.1L636.0 24.9L636.5 23.9L640.0 23.2L641.7 22.4L643.3 20.7L645.2 19.6L646.6 20.7L647.7 22.5L652.8 27.0L660.7 35.0L670.0 47.2L675.8 53.2L682.0 58.6L688.9 64.1L696.1 68.9L700.8 71.1L704.1 74.7L706.2 75.3ZM296.9 495.9L301.3 497.1L303.1 497.2L304.8 496.6L307.4 495.1L310.1 493.9L312.1 494.5L313.8 495.9L314.7 497.8L314.2 499.9L311.2 504.3L308.6 509.0L314.5 509.9L320.3 509.8L318.9 512.7L318.7 515.3L320.5 516.5L322.0 518.1L321.6 519.6L320.7 521.1L323.9 523.2L323.7 524.7L322.9 526.2L314.9 536.3L312.6 541.4L311.0 547.0L309.5 551.1L308.4 555.3L307.6 559.9L306.1 564.7L306.6 568.9L306.1 573.2L302.2 583.8L299.3 583.6L295.8 582.3L293.5 582.5L292.4 584.9L294.4 589.8L288.1 595.5L281.1 599.4L281.0 597.6L281.7 596.2L282.7 595.1L283.4 593.8L284.4 589.2L283.9 584.7L281.8 579.0L281.7 576.9L283.1 576.1L284.1 575.8L284.7 575.0L284.7 573.1L284.0 571.7L282.0 571.3L280.1 571.3L278.7 573.4L276.9 577.5L276.0 581.6L276.4 583.9L277.2 585.9L279.7 589.3L279.0 591.3L277.9 592.9L268.9 589.3L267.0 589.1L265.4 588.3L263.7 583.7L267.3 582.5L268.4 582.0L268.8 580.5L269.3 575.9L267.6 572.1L266.1 570.8L265.0 569.2L265.7 566.0L265.2 562.0L265.2 556.4L265.8 555.4L269.2 554.3L271.7 551.2L273.8 547.8L277.0 541.8L279.6 535.2L277.1 534.9L275.0 533.7L277.3 530.6L276.6 526.7L273.1 521.9L271.2 516.3L268.2 513.8L266.6 512.9L264.6 514.2L263.0 515.8L264.5 519.5L264.3 522.7L264.5 525.9L266.1 526.1L267.9 525.3L269.5 525.9L270.3 527.6L270.6 529.8L269.9 531.9L268.5 533.0L266.8 532.9L265.1 531.7L263.8 530.1L260.6 529.2L257.3 531.1L254.1 535.1L251.4 537.2L252.7 534.2L253.3 531.0L252.0 528.7L248.9 525.0L248.1 522.8L248.0 520.2L248.5 517.6L251.7 520.6L253.3 524.3L255.7 525.9L258.6 525.9L256.4 520.5L255.5 519.1L252.4 516.7L248.0 512.5L245.3 510.5L246.3 506.3L247.9 505.4L249.2 505.6L253.8 507.1L254.3 505.0L253.6 503.8L253.2 502.5L256.3 500.7L261.2 499.1L262.2 498.4L263.1 496.9L264.3 496.1L267.8 496.1L270.7 494.6L273.1 490.6L273.7 488.4L274.5 486.6L280.6 483.4L282.0 482.9L286.1 483.3L289.7 485.1L291.5 489.0L293.1 493.1L296.9 495.9ZM399.9 469.7L404.4 471.4L409.0 470.9L408.9 478.2L409.5 480.7L410.8 482.9L410.2 486.1L412.2 487.2L406.1 490.8L400.5 495.7L398.2 498.9L396.2 502.4L395.0 506.1L394.2 510.1L392.3 508.5L387.0 502.1L383.6 500.3L378.2 499.3L376.4 499.6L365.2 505.6L363.7 510.0L360.7 516.7L359.2 518.9L357.6 519.5L356.5 520.6L355.2 526.3L351.8 529.8L349.6 529.9L346.0 529.0L344.4 529.5L346.6 523.9L343.1 523.2L339.6 523.3L339.5 519.7L337.5 517.6L339.0 514.9L339.0 512.8L340.0 511.5L340.3 509.8L340.2 508.3L338.0 507.8L336.7 506.8L337.0 502.8L335.7 502.6L332.7 503.3L326.4 506.4L324.7 506.4L327.3 504.2L332.9 501.2L335.4 499.5L341.0 494.7L344.4 492.4L346.2 488.4L346.8 485.9L348.0 483.8L349.0 480.3L350.8 479.2L353.9 476.2L355.6 476.5L357.6 480.1L360.3 482.9L362.2 482.7L365.6 481.2L367.3 480.9L371.2 481.1L374.8 479.3L376.2 477.2L376.8 474.6L375.5 470.2L377.2 470.7L378.8 470.5L382.7 467.7L386.7 466.1L390.8 465.7L395.4 467.2L399.9 469.7ZM622.3 185.1L623.5 185.8L629.6 183.8L628.4 190.0L627.8 196.1L628.2 206.4L628.8 211.1L629.8 215.6L632.4 218.8L635.8 221.1L640.6 228.4L643.3 237.3L645.1 241.7L646.5 246.2L646.9 248.3L647.0 250.4L646.5 253.3L647.0 255.6L646.5 262.8L644.3 271.3L644.0 275.5L642.1 276.4L641.0 278.4L640.0 279.3L638.9 280.0L637.3 280.2L636.2 281.0L635.7 283.3L635.0 285.4L633.6 287.3L632.5 289.5L631.6 294.7L631.3 300.1L630.0 303.8L626.8 304.8L623.1 304.7L618.4 306.5L617.4 307.5L613.6 314.0L612.6 317.9L612.5 322.0L613.6 327.1L615.0 332.1L616.0 341.3L614.9 355.4L613.8 359.9L611.5 363.0L609.7 364.4L608.1 366.1L606.1 370.7L602.8 379.9L602.5 382.2L602.5 384.6L601.6 387.7L601.1 390.7L601.6 394.3L602.6 397.6L607.1 406.2L608.8 408.7L610.8 411.0L603.2 413.5L601.8 414.7L597.3 419.6L595.9 424.2L596.0 429.3L595.2 431.2L594.0 432.7L592.7 433.8L587.6 436.1L584.4 438.5L581.2 442.1L579.9 444.0L577.4 443.4L576.0 441.7L577.4 439.6L577.0 437.1L577.7 430.7L576.9 428.1L579.5 426.2L580.7 423.1L583.4 420.6L585.3 418.4L585.6 416.6L583.9 414.7L582.1 413.3L579.6 413.3L577.1 413.7L575.6 415.5L575.1 418.0L575.2 419.2L575.0 420.2L571.2 423.6L571.7 427.2L572.8 429.0L574.2 429.9L573.8 431.1L572.0 434.0L570.7 434.3L568.4 430.3L565.5 428.1L561.9 428.1L558.2 428.9L555.4 431.6L554.5 433.8L553.9 436.1L554.1 441.7L552.9 446.4L550.6 450.6L549.6 452.1L546.8 454.9L544.9 455.2L543.5 454.0L542.4 452.0L543.8 445.0L543.7 441.0L547.0 439.0L544.3 436.2L541.1 435.0L536.4 436.5L535.1 438.2L534.3 440.5L531.8 443.4L529.1 446.1L526.0 450.7L523.9 456.1L517.1 454.4L513.4 454.0L509.6 454.1L503.0 453.4L495.7 454.5L487.4 456.7L487.9 455.1L494.7 451.9L495.0 450.9L494.3 449.1L492.6 449.0L488.5 449.6L486.5 449.4L485.6 447.4L484.2 446.6L483.3 447.4L483.6 451.1L482.6 451.6L481.2 450.7L481.7 447.8L480.8 443.5L480.7 440.9L482.1 438.6L480.6 437.6L479.1 438.0L477.1 439.1L475.4 440.6L471.7 448.4L470.3 452.9L473.0 456.4L480.3 461.4L481.5 462.7L481.6 464.8L480.7 467.0L478.7 468.0L470.7 469.7L463.7 472.9L461.7 476.2L455.4 488.9L450.3 497.5L443.2 500.5L435.3 497.9L433.4 494.8L431.9 491.1L429.0 487.8L426.4 484.1L424.8 479.7L425.1 472.7L423.9 468.5L425.0 467.3L429.3 464.8L430.7 463.3L433.1 460.0L434.0 458.1L434.1 455.3L432.2 453.8L427.1 453.9L422.0 454.8L418.4 453.5L413.7 450.1L412.3 449.4L407.2 449.2L403.6 449.8L400.1 451.1L396.3 451.4L395.1 452.1L390.7 456.3L387.3 458.9L384.3 460.2L377.9 460.6L374.7 461.4L371.3 462.8L370.4 462.7L366.8 464.6L362.8 466.2L360.6 467.9L356.6 466.8L348.7 469.8L344.9 470.2L340.9 468.5L337.2 465.9L333.7 467.0L331.3 470.9L330.1 478.7L328.8 482.2L328.3 486.4L326.5 485.8L315.9 478.2L315.2 477.9L306.7 479.2L304.4 479.9L301.7 481.4L298.8 482.1L296.1 481.0L293.6 479.2L291.1 479.7L288.6 481.0L287.7 469.5L288.1 468.0L289.7 466.0L291.4 464.3L295.5 463.7L299.7 464.3L302.7 463.5L305.2 461.2L307.9 458.0L310.9 455.4L315.0 453.3L318.9 450.9L322.4 447.6L325.7 444.0L328.7 441.3L332.0 439.1L337.0 433.7L343.6 427.7L346.2 423.3L347.8 422.0L353.5 419.5L361.0 417.6L364.6 417.7L368.2 421.6L370.1 421.1L372.0 420.1L375.9 419.5L379.9 420.2L383.8 420.2L387.7 419.7L395.3 418.4L399.2 416.9L403.1 414.9L416.9 413.5L426.3 410.1L427.8 410.4L429.3 411.1L429.4 413.6L428.2 416.3L429.4 418.0L431.3 419.0L440.2 419.3L442.7 419.9L446.4 418.0L449.9 415.7L453.6 412.7L456.1 409.3L453.8 405.0L453.3 400.4L455.2 395.3L458.1 391.1L461.5 388.5L464.7 385.5L471.0 377.1L475.6 370.3L477.3 362.0L476.3 352.1L480.3 344.7L484.2 343.5L491.8 340.1L495.9 339.1L496.5 340.6L496.3 342.5L490.3 348.7L486.9 351.2L484.8 352.0L483.0 353.1L482.2 355.3L485.2 358.9L486.0 361.6L485.8 364.2L486.0 366.5L489.4 369.0L493.4 369.9L495.0 369.8L496.5 369.2L501.0 363.0L502.0 361.9L515.0 357.4L521.3 354.0L524.8 353.1L528.1 351.3L535.5 344.3L538.2 341.1L540.7 337.6L542.7 333.5L544.3 329.0L546.4 326.2L558.1 319.6L561.9 316.0L563.1 314.3L564.6 309.3L565.6 304.0L567.0 299.9L568.9 296.0L571.5 292.1L574.4 288.5L576.1 284.7L578.6 275.8L579.7 270.9L580.5 269.1L581.8 267.6L582.8 265.7L583.7 263.6L584.1 261.5L584.6 255.0L584.3 250.0L582.3 245.8L580.7 244.6L579.0 244.5L576.4 244.9L574.1 243.2L574.6 241.6L576.9 241.4L578.4 240.6L579.5 239.1L581.6 234.5L582.9 229.6L583.0 227.4L581.3 223.4L580.0 218.6L580.0 216.1L581.4 213.1L583.4 210.7L585.3 210.1L587.2 209.9L589.0 209.0L590.7 207.6L591.6 206.2L593.1 202.1L593.6 199.8L592.7 193.6L593.6 191.9L595.0 190.8L596.8 191.6L598.6 191.8L600.7 191.5L602.8 192.2L603.2 193.8L604.5 204.3L605.2 205.7L606.7 206.8L608.4 206.6L609.9 205.0L610.8 202.8L612.8 202.4L618.7 204.7L620.8 203.0L622.1 200.5L623.3 195.9L622.8 191.8L621.3 190.3L619.9 190.5L618.6 191.7L617.1 192.3L608.4 194.4L608.4 189.9L610.3 183.0L611.3 180.8L612.8 179.8L616.5 181.0L618.3 181.8L622.3 185.1ZM74.2 859.4L72.3 865.7L70.7 866.6L69.1 866.1L67.5 862.6L68.6 861.2L70.2 861.9L71.5 861.7L74.5 856.5L75.2 857.3L74.2 859.4ZM61.1 868.8L59.1 869.4L56.6 868.7L54.4 868.5L54.4 867.3L56.7 866.1L56.8 864.3L57.3 863.4L62.6 865.5L62.4 867.1L61.1 868.8ZM111.5 850.3L108.7 851.3L105.8 850.7L106.3 845.1L107.3 845.9L107.9 847.8L110.1 848.9L111.5 850.3ZM202.5 773.9L199.4 775.7L198.3 777.9L195.4 778.7L192.6 781.7L189.9 782.3L189.9 784.8L191.1 786.9L189.3 787.2L187.4 789.8L187.2 791.7L187.9 793.2L187.8 793.9L185.4 796.1L182.9 796.2L182.8 793.8L183.0 792.0L185.3 787.7L185.4 782.6L187.6 782.1L188.4 781.4L191.8 777.8L192.4 776.2L190.6 774.8L190.8 773.0L191.2 772.3L194.0 772.8L195.1 774.1L195.7 774.3L197.3 773.3L198.1 771.5L201.2 768.1L202.4 764.7L204.9 767.5L204.2 771.2L202.5 773.9ZM226.5 731.2L225.1 731.9L223.3 730.9L222.7 726.3L223.5 724.1L225.0 723.6L226.2 727.6L227.1 729.2L226.5 731.2ZM241.2 711.6L238.4 714.9L235.4 712.0L231.9 710.0L233.5 709.5L234.5 708.7L234.6 707.5L237.0 705.6L241.6 704.2L243.0 704.1L244.7 702.8L245.2 701.5L245.9 701.0L248.8 699.3L249.7 701.2L249.5 702.7L247.3 703.5L245.1 705.6L243.1 708.1L241.3 709.1L240.7 709.8L241.2 711.6ZM237.0 715.8L237.2 716.7L234.0 716.0L232.8 712.3L234.9 713.0L235.5 714.2L237.0 715.8ZM577.4 517.8L576.8 518.2L575.2 516.9L575.0 515.7L575.3 515.0L576.3 514.8L578.4 516.3L577.4 517.8Z" />
                <path className="route" id="route" />
                <g id="pins" />
              </g>
            </svg>
            {' '}
            <div className="zoom">
              <button id="zin" type="button" aria-label="Zoom in">+</button>
              <button id="zout" type="button" aria-label="Zoom out">−</button>
              <button id="zfit" type="button" aria-label="Fit all photos" style={{ fontSize: "15px" }}>Fit</button>
            </div>
            {' '}
            <div className="maptip" id="tip" />
            {' '}
            <div className="mhint" id="mhint" aria-hidden="true" />
          </div>
          {' '}
          <div className="time">
            <label htmlFor="day">Trip replay</label>
            {' '}
            <input id="day" type="range" min="0" max="0" defaultValue="0" step="1" />
            {' '}
            <button id="play" className="tbtn" type="button">Play</button>
            {' '}
            <span id="dayl" />
          </div>
        </div>
        {' '}
        <div className="viewer" id="viewer">
          <div className="shot" id="shot">
            <img id="vimg" alt="" loading="lazy" decoding="async" />
            <span className="tag" id="vtag" hidden>Sample</span>
            <span className="stamp" id="vstamp" aria-hidden="true" hidden />
            <button className="vopen" id="vopen" type="button" aria-label="View this photo full screen" />
          </div>
          {' '}
          <div className="vh">
            <h3 id="vplace" />
            <span id="vpos" />
          </div>
          {' '}
          <p className="vcap" id="vcapt" hidden />
          {' '}
          <textarea className="capin own" id="vcap" rows={2} maxLength={280} aria-label="Caption" placeholder="Write a caption (optional, shown on your site)" hidden />
          {' '}
          <div className="pal" id="vpal" aria-label="Colour palette" />
          {' '}
          <dl id="vmeta" />
          {' '}
          <div className="vb">
            <button id="prev" type="button">Earlier</button>
            {' '}
            <button id="next" type="button">Later</button>
            {' '}
            <button id="vtrip" className="tripsave" type="button" aria-pressed="false" hidden>+ Save to trip</button>
            {' '}
            <button id="fav" className="own" type="button" aria-pressed="false">☆ Favourite</button>
            {' '}
            <button id="place" className="own" type="button">Set place</button>
            {' '}
            <button id="setcover" className="own" type="button" aria-pressed="false">Use as cover</button>
            {' '}
            <button id="del" className="own" type="button" hidden>Remove</button>
          </div>
          {' '}
          <div className="placer own" id="placer" hidden>
            <label htmlFor="pq">Where was this taken?</label>
            {' '}
            <div className="pr">
              <input id="pq" type="text" autoComplete="off" spellCheck="false" placeholder="Type a place, like Fushimi Inari or Otaru" />
              <button id="pcancel" type="button">Cancel</button>
            </div>
            {' '}
            <button id="pguess" type="button" className="guess" hidden>
              Guess from the photo
              <small>sends this photo to Claude</small>
            </button>
            {' '}
            <div id="psug" role="listbox" aria-label="Matching places" />
            {' '}
            <label className="chk" id="psamew" hidden>
              <input type="checkbox" id="psame" defaultChecked />
              {' '}
              <span id="psamel" />
            </label>
            {' '}
            <p className="note">
              Not in the list? Search the web for it, or let Claude guess from the photo. You can also paste coordinates (in Google Maps, right-click a spot and click the numbers to copy them) or click the map.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Mood() {
  return (
    <section className="band mx" id="mood" aria-label="Colour and mood">
      <div className="wrap">
        <h2>Colour and mood</h2>
        {' '}
        <p className="lead">
          Each dot is a photo, placed by its main colour. Pick a mood to filter the wheel, the map and the grid.
        </p>
        {' '}
        <div className="mgrid">
          <div className="wheel">
            <div className="ring" />
            <svg id="wheel" viewBox="-100 -100 200 200" aria-label="Colour wheel of photos" />
          </div>
          {' '}
          <div>
            <div className="chips" id="chips" />
            {' '}
            <div className="gtop">
              <span id="gcount" />
              <span className="gb">
                <button id="dups" className="own" type="button" hidden>Duplicates</button>
                <button id="order" type="button">Order: by colour</button>
              </span>
            </div>
            {' '}
            <div id="dpanel" hidden />
            {' '}
            <div id="grid" />
            {' '}
            <button id="more" type="button" hidden>Show more</button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Chapters() {
  return (
    <section className="band chap" id="chapters" aria-labelledby="chh" hidden>
      <div className="wrap">
        <h2 id="chh">The trip</h2>
        {' '}
        <p className="lead" id="chl" />
        {' '}
        <div id="chlist" />
        {' '}
        <button id="chmore" type="button" hidden>Show more chapters</button>
      </div>
    </section>
  );
}

export function Publish() {
  return (
    <section className="band own xpanel" id="xpanel" hidden aria-label="Publish favourites">
      <div className="wrap xgrid">
        <div>
          <h2>Publish your favourites</h2>
          {' '}
          <p className="lead">
            Star photos with{' '}
            <b>Favourite</b>
            {' '}(or press F), then export them here. The zip holds web-sized copies (1600 px, plus smaller sizes for fast loading, with the original camera data removed) plus each photo's place, date, camera settings and colours. Upload it in your chat with Claude to put it on your public site.
          </p>
          {' '}
          <p className="xcount" id="xcount" />
          {' '}
          <p className="note" id="xcover" />
        </div>
        {' '}
        <div className="xform">
          <label htmlFor="xt">Site title</label>
          <input id="xt" type="text" maxLength={80} defaultValue="Scenery of Japan" />
          {' '}
          <label htmlFor="xi">Introduction</label>
          <textarea id="xi" rows={3} maxLength={400} placeholder="A line or two for visitors, like where and when you travelled" defaultValue={"Japan, one moment at a time. Photos from my travels, pinned where I took them."} />
          {' '}
          <div className="xb">
            <button id="xgo" type="button">Export zip</button>
            <button id="xclose" type="button">Close</button>
          </div>
          {' '}
          <p id="xmsg" role="status" />
        </div>
      </div>
    </section>
  );
}

export function Drop() {
  return (
    <div id="drop">Drop photos to add them</div>
  );
}

export function Viewer() {
  return (
    <dialog id="lb" aria-label="Photo">
      <div className="lbtop">
        <span id="lbn" />
        <button id="lbx" type="button" aria-label="Close">×</button>
      </div>
      {' '}
      <div className="lbs" id="lbs">
        <figure className="lbf" id="lbf">
          <img id="lbimg" alt="" />
          <span className="stamp" id="lbstamp" aria-hidden="true" hidden />
        </figure>
        {' '}
        <button className="lbnav" id="lbp" type="button" aria-label="Previous photo">‹</button>
        <button className="lbnav" id="lbq" type="button" aria-label="Next photo">›</button>
      </div>
      {' '}
      <div className="lbc">
        <div>
          <h2 id="lbt" />
          <p className="lbm" id="lbm" />
          <p id="lbcap" hidden />
          <textarea className="capin own" id="lbcapin" rows={2} maxLength={280} aria-label="Caption" placeholder="Write a caption (optional)" hidden />
        </div>
        {' '}
        <div className="lba">
          <button id="lbtrip" className="tripsave" type="button" aria-pressed="false" hidden>+ Save to trip</button>
          <a id="lbmap" target="_blank" rel="noopener">Open in Google Maps</a>
          <button id="lbcopy" type="button" hidden>Copy link</button>
          <button id="lbstory" type="button" aria-label="Make an Instagram Story image of this photo" hidden>Story</button>
          <button id="lbwall" type="button" aria-label="Ask for this photo as a phone wallpaper" hidden>
            Ask for wallpaper
          </button>
          <button id="lbfav" className="own" type="button" aria-pressed="false">☆ Favourite</button>
        </div>
      </div>
    </dialog>
  );
}

export function Toast() {
  return (
    <p className="toast" id="toast" role="status" aria-live="polite" />
  );
}
