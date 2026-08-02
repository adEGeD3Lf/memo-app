import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#2563eb",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          gap: 16,
        }}
      >
        <div style={{ width: 100, height: 12, background: "#fff", borderRadius: 6 }} />
        <div style={{ width: 100, height: 12, background: "#fff", borderRadius: 6 }} />
        <div style={{ width: 64, height: 12, background: "#fff", borderRadius: 6 }} />
      </div>
    ),
    { ...size }
  );
}
