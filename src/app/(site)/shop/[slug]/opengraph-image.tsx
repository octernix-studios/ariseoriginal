import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cacheLife } from "next/cache";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { WORDMARK_PATH } from "@/components/ui/logo-path";
import { categoryLabels, formatPrice, getImages, getProductBySlug, hasPrice, products } from "@/data/products";
import { siteConfig } from "@/lib/site";

export const alt = `${siteConfig.name} product`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

// Colours mirror the tokens in globals.css (CSS variables aren't available here).
const BACKGROUND = "#f1f1f1";
const FOREGROUND = "#101010";
const MUTED = "#606060";
const SUBTLE = "#6b6b6b";
const LINE = "#d4d4d4";
const SURFACE = "#ffffff";

// Anybody (SIL OFL, see src/assets/fonts/OFL.txt) as static TTFs, because the
// image renderer can't read the woff2 files next/font serves. It has the ₹ glyph.
const fontDir = join(process.cwd(), "src/assets/fonts");
const [regular, semiBold] = await Promise.all([
  readFile(join(fontDir, "Anybody-Regular.ttf")),
  readFile(join(fontDir, "Anybody-SemiBold.ttf")),
]);

// Product photos are 1031×1280; at the card's full height that's 507px wide.
const PHOTO_WIDTH = 507;

// next/og can't decode WebP, so sharp converts the photo to a JPEG at the
// card's size. Cached, so every card is prerendered at build time.
async function toJpegDataUrl(publicSrc: string) {
  "use cache";
  cacheLife("max");
  const jpeg = await sharp(join(process.cwd(), "public", publicSrc))
    .resize(PHOTO_WIDTH, size.height, { fit: "cover" })
    .jpeg({ quality: 82 })
    .toBuffer();
  return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
}

export default async function ProductOgImage({ params }: { params: Promise<{ slug: string }> }) {
  const product = getProductBySlug((await params).slug);
  if (!product) return new Response("Not found", { status: 404 });

  // First photo of the first colour that has any (men, front).
  const photo = getImages(product)[0];
  const photoSrc = photo ? await toJpegDataUrl(photo.src) : undefined;
  const colourCount = product.colours.length;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: BACKGROUND, color: FOREGROUND, fontFamily: "Anybody" }}>
        {photoSrc ? (
          // eslint-disable-next-line @next/next/no-img-element -- rendered by next/og, not the browser
          <img src={photoSrc} alt="" width={PHOTO_WIDTH} height={size.height} style={{ objectFit: "cover" }} />
        ) : (
          <div style={{ width: PHOTO_WIDTH, height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: FOREGROUND }}>
            <svg width={280} height={60} viewBox="0 0 747 160" fill={BACKGROUND}>
              <path d={WORDMARK_PATH} />
            </svg>
          </div>
        )}

        <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "56px 64px" }}>
          <svg width={140} height={30} viewBox="0 0 747 160" fill={FOREGROUND}>
            <path d={WORDMARK_PATH} />
          </svg>

          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
            <div style={{ fontSize: 22, letterSpacing: 4, textTransform: "uppercase", color: MUTED }}>
              {categoryLabels[product.category]}
            </div>
            <div style={{ fontSize: 64, fontWeight: 600, lineHeight: 1.05, marginTop: 16 }}>{product.name}</div>
            <div style={{ fontSize: 36, marginTop: 24, color: hasPrice(product) ? FOREGROUND : MUTED }}>
              {hasPrice(product) ? formatPrice(product.price) : "Price launching soon"}
            </div>
            <div style={{ display: "flex", alignItems: "center", marginTop: 28 }}>
              {product.colours.map((c) => (
                <div
                  key={c.name}
                  style={{ width: 28, height: 28, borderRadius: 14, background: c.hex, border: `2px solid ${LINE}`, marginRight: 10 }}
                />
              ))}
              <div style={{ fontSize: 22, color: SUBTLE, marginLeft: 6 }}>
                {`${colourCount} ${colourCount === 1 ? "colour" : "colours"}`}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderTop: `1px solid ${LINE}`, paddingTop: 24 }}>
            <div style={{ fontSize: 22, color: MUTED }}>{new URL(siteConfig.url).host}</div>
            {!siteConfig.checkoutEnabled && (
              <div style={{ fontSize: 18, letterSpacing: 2, textTransform: "uppercase", background: SURFACE, padding: "8px 16px" }}>
                Coming soon
              </div>
            )}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Anybody", data: regular, weight: 400, style: "normal" },
        { name: "Anybody", data: semiBold, weight: 600, style: "normal" },
      ],
    },
  );
}
