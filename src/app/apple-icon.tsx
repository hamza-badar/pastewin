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
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#F5F5F0",
          borderRadius: 36,
        }}
      >
        <svg
          width="104"
          height="104"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M20.5 9.25v11.1a4.5 4.5 0 0 1-9 0V8.6a2.85 2.85 0 1 1 5.7 0v10.45a1.2 1.2 0 1 1-2.4 0V9.4"
            stroke="#5D866C"
            strokeWidth="2.15"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    ),
    { ...size }
  );
}
