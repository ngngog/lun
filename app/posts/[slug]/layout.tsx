import { staticPostSlugs } from "@/lib/static-api";

// 静态导出需要为每篇文章预生成一个 HTML 页面
export function generateStaticParams() {
  return staticPostSlugs.map((slug) => ({ slug }));
}

export default function PostSlugLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
