import HomeClient from "./HomeClient";
import { staticPosts } from "@/lib/static-api";
import { momentsData } from "@/data/moments";
import { albums } from "@/data/albums";

export default async function Home() {
  // 静态站：统计数字直接由构建期数据计算，不再请求后端
  const postCount = staticPosts.filter((p) => p.status === "published").length;
  const chatterCount = momentsData.length;
  const photoCount = albums.reduce((acc, album) => acc + album.photos.length, 0);

  return (
    <HomeClient
      postCount={postCount}
      chatterCount={chatterCount}
      photoCount={photoCount}
    />
  );
}
