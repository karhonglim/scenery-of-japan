import { legacyBody } from './legacy';

// The home page. For now the markup and scripts are the old page's, unchanged,
// so the site behaves exactly as before while sections move to components.
export default function Home() {
  return (
    <>
      <div id="site" style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: legacyBody() }} />
      {/* Same order as before: the atlas, then the slideshow, then the extras */}
      <script src="legacy/atlas.js" defer />
      <script src="legacy/hot.js" type="module" />
      <script src="legacy/year.js" defer />
      <script src="legacy/extras.js" defer />
      <script src="legacy/trip.js" defer />
      <script src="legacy/seasons.js" defer />
    </>
  );
}
