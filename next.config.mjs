/** The site is plain static files on GitHub Pages, under /scenery-of-japan/. */
const nextConfig = {
  output: 'export',          // `next build` writes the whole site to out/
  basePath: '/scenery-of-japan',
  trailingSlash: true,       // /scenery-of-japan/ and /scenery-of-japan/p/<id>/, as GitHub Pages serves them
  images: { unoptimized: true },
  // the styles go inside the page instead of a separate file, so nothing holds up the cover photo
  experimental: { inlineCss: true },
};
export default nextConfig;
