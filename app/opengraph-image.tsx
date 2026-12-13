import { ImageResponse } from "next/og";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: "#050622",
        backgroundImage:
          "linear-gradient(135deg, #050622 45%, #17193f 76%, #292259 95%)",
        color: "#F8FAFF",
        width: "100%",
        height: "100%",
        padding: 70,
      }}
    >
      <div
        style={{
          display: "flex",
          fontSize: 22,
          letterSpacing: 4,
          color: "#00F5A0",
        }}
      >
        UNGAROV.UZ
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ fontSize: 80, letterSpacing: -4 }}>Jasur Ungarov</div>
        <div style={{ fontSize: 32, color: "#ADB5CF", marginTop: 25 }}>
          React · Next.js · TypeScript
        </div>
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 22,
          borderTop: "1px solid #535476",
          paddingTop: 25,
        }}
      >
        Bytwise Agency · Ungarov Academy
      </div>
    </div>,
    size,
  );
}
