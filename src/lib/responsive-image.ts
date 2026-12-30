const cardWidths = [320, 400, 480, 720, 800, 960, 1200];
const viewerWidths = [800, 1280, 1920, 2560];

// Let the browser choose one CDN variant. Local CMS uploads keep their original URL.
export function responsiveImage(url: string, sizes: string, full = false) {
  if (!url.startsWith("https://res.cloudinary.com/") || !url.includes("/image/upload/")) {
    return { src: url };
  }
  const variant = (width: number) =>
    url.replace("/image/upload/", "/image/upload/f_auto,q_auto,c_limit,w_" + width + "/");
  const widths = full ? viewerWidths : cardWidths;
  return {
    src: variant(full ? 1920 : 720),
    srcSet: widths.map(width => variant(width) + " " + width + "w").join(", "),
    sizes,
  };
}
