import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: 6,
          background: "#2563eb",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          gap: 3,
        }}
      >
        <div style={{ width: 18, height: 2, background: "#fff", borderRadius: 1 }} />
        <div style={{ width: 18, height: 2, background: "#fff", borderRadius: 1 }} />
        <div style={{ width: 12, height: 2, background: "#fff", borderRadius: 1 }} />
      </div>
    ),
    { ...size }
  );
}
