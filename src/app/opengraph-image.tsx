import { ImageResponse } from "next/og";
import { sanityFetch } from "@/lib/sanity";
import { homeMetaQuery, type HomeMetaData } from "@/lib/sanity/queries/home";

// Default OG image generated programmatically — appears on every route
// that doesn't override with its own opengraph-image. Mirrors the SA
// monogram + name + role (from the Sanity homePage document) on a
// brand-dark background.
export const alt = "Sam Abdullaev portfolio";
export const revalidate = 60;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OGImage() {
  const home = await sanityFetch<HomeMetaData | null>(homeMetaQuery);
  if (!home) {
    throw new Error("homePage document is missing in Sanity.");
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#171717",
          color: "#f0f0f0",
          fontFamily: "system-ui, -apple-system, sans-serif",
          padding: 80,
        }}
      >
        {/* SA monogram tile */}
        <div
          style={{
            width: 180,
            height: 180,
            background: "#faf8f4",
            color: "#171717",
            borderRadius: 40,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 100,
            fontWeight: 800,
            letterSpacing: -4,
            marginBottom: 56,
          }}
        >
          SA
        </div>

        <div
          style={{
            fontSize: 84,
            fontWeight: 800,
            letterSpacing: -2,
            marginBottom: 16,
          }}
        >
          {home.name}
        </div>
        <div
          style={{
            fontSize: 36,
            color: "#a0a0a0",
            fontWeight: 500,
          }}
        >
          {home.title}
        </div>
      </div>
    ),
    size,
  );
}
