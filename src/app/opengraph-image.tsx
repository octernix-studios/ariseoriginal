import { ImageResponse } from "next/og";
import { siteConfig } from "@/lib/site";

export const alt = `${siteConfig.name} — ${siteConfig.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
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
          background: "#0a0a0a",
          color: "#f5f5f4",
        }}
      >
        <div
          style={{
            fontSize: 22,
            letterSpacing: 12,
            textTransform: "uppercase",
            color: "#8a8a85",
            marginBottom: 24,
          }}
        >
          Coming Soon
        </div>
        <div
          style={{
            fontSize: 220,
            fontWeight: 900,
            letterSpacing: -8,
            lineHeight: 1,
          }}
        >
          {siteConfig.name}
        </div>
        <div style={{ fontSize: 40, marginTop: 28 }}>{siteConfig.tagline}</div>
      </div>
    ),
    size,
  );
}
