import { ImageResponse } from "next/og";
import { builderContent } from "@/content/builder";
import { siteName } from "@/lib/site";

export const alt = siteName;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// next/og renders in its own context without the site CSS, so colours are literal here.
const OpengraphImage = () =>
  new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: 96,
        // ds-allow raw-value: next/og has no site CSS
        background: "#ffffff",
        // ds-allow raw-value: next/og has no site CSS
        color: "#262626",
      }}
    >
      {/* ds-allow raw-value: next/og has no site CSS */}
      <div style={{ fontSize: 32, color: "#595959" }}>{siteName}</div>
      <div style={{ fontSize: 88, fontWeight: 700, marginTop: 16 }}>
        {builderContent.home.title}
      </div>
    </div>,
    size,
  );

export default OpengraphImage;
