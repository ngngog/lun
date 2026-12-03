"use client";

import Script from "next/script";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";

export default function Live2D() {
  return (
    <Script
      src={`${BASE}/live2d/jsdelivr/random/autoload.js?v=4`}
      strategy="lazyOnload"
    />
  );
}
