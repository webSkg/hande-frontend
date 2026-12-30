import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "HEMT",
    short_name: "HEMT",
    description: "Health and Educational Management Trust",
    start_url: "/",
    display: "standalone",
    background_color: "#f7fbff",
    theme_color: "#025383",
    icons: [{ src: "/hemt-icon.png", sizes: "192x192", type: "image/png" }],
  };
};
