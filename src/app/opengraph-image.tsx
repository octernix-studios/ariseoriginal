import { ImageResponse } from "next/og";
import { WORDMARK_PATH } from "@/components/ui/logo-path";
import { siteConfig } from "@/lib/site";

export const alt = `${siteConfig.name} — ${siteConfig.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Colours mirror the tokens in globals.css (CSS variables aren't available here).
const BACKGROUND = "#f1f1f1";
const FOREGROUND = "#101010";
const MUTED = "#606060";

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
          background: BACKGROUND,
          color: FOREGROUND,
        }}
      >
        <div
          style={{
            fontSize: 22,
            letterSpacing: 10,
            textTransform: "uppercase",
            color: MUTED,
            marginBottom: 48,
          }}
        >
          Premium gym wear · India
        </div>
        <svg width={747} height={160} viewBox="0 0 747 160" fill={FOREGROUND}>
          <path d={WORDMARK_PATH} />
        </svg>
        <div style={{ fontSize: 40, marginTop: 48 }}>{siteConfig.tagline}</div>
      </div>
    ),
    size,
  );
}
