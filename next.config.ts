import type { NextConfig } from "next";

// GitHub Pages 项目页地址：https://<user>.github.io/<repo>/
// 本地预览时可用 NEXT_PUBLIC_BASE_PATH="" 覆盖
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "/lun";

const nextConfig: NextConfig = {
  // 纯静态导出：GitHub Pages 没有 Node 运行时
  output: "export",
  trailingSlash: true,
  basePath,
  assetPrefix: basePath || undefined,

  compress: true,

  // 静态导出不支持 Next 图片优化服务
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "static.hiromu.top" },
      { protocol: "https", hostname: "hiromu520.oss-cn-beijing.aliyuncs.com" },
      { protocol: "https", hostname: "picsum.photos" },
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
      { protocol: "http", hostname: "wfqqreader-1252317822.image.myqcloud.com" },
    ],
  },

  experimental: {
    optimizePackageImports: [
      "framer-motion",
      "lucide-react",
      "@dnd-kit/core",
      "@dnd-kit/sortable",
      "@dnd-kit/utilities",
    ],
  },
};

export default nextConfig;
