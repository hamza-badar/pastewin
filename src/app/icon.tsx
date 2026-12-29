import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

/** Raster favicon for browsers that prefer PNG over SVG. */
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "transparent",
        }}
      >
        <svg
          width="28"
          height="28"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            fill="#5D866C"
            d="M16 2.5c-4.28 0-7.75 3.47-7.75 7.75 0 5.81 6.4 13.34 7.1 14.14a.9.9 0 0 0 1.3 0c.7-.8 7.1-8.33 7.1-14.14C23.75 5.97 20.28 2.5 16 2.5Zm0 11.1a3.35 3.35 0 1 1 0-6.7 3.35 3.35 0 0 1 0 6.7Z"
          />
          <circle cx="16" cy="10.25" r="1.55" fill="#F5F5F0" />
        </svg>
      </div>
    ),
    { ...size }
  );
}
