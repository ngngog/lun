// 无后端版本的“接口实现”：把原来 FastAPI 的 REST 接口映射到本地静态数据
import postsJson from "@/data/generated/posts.json";
import { albums as albumSeed } from "@/data/albums";
import { momentsData } from "@/data/moments";
import { friendsSeed, projectsSeed, bookmarksSeed } from "@/data/seeds";
import { siteConfig } from "@/siteConfig";

export interface StaticPost {
  id: number;
  slug: string;
  title: string;
  description: string;
  cover: string;
  category: string;
  tags: string[];
  status: string;
  is_pinned: boolean;
  views: number;
  likes: number;
  word_count: number;
  reading_time: number;
  published_at: string;
  created_at: string;
  updated_at: string;
  content: string;
  excerpt: string;
}

export class StaticApiError extends Error {
  status: number;
  constructor(message: string, status = 404) {
    super(message);
    this.name = "StaticApiError";
    this.status = status;
  }
}

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "/lun";
const withBase = (path: string) =>
  path && !/^(https?:|data:)/.test(path) ? `${BASE_PATH}${path}` : path;

const posts = (postsJson as StaticPost[]).map((post) => ({
  ...post,
  cover: withBase(post.cover),
}));
const published = posts.filter((p) => p.status === "published");

export const staticPosts = posts;
export const staticPostSlugs = published.map((p) => p.slug);

function toListItem(p: StaticPost) {
  const { content, excerpt, ...rest } = p;
  void content;
  void excerpt;
  return rest;
}

function paginate<T>(list: T[], page?: number, size?: number) {
  if (!size) return list;
  const current = Math.max(1, page ?? 1);
  return list.slice((current - 1) * size, current * size);
}

function findPost(key: string) {
  return (
    published.find((p) => p.slug === key) ||
    published.find((p) => String(p.id) === key)
  );
}

const categories = () => {
  const map = new Map<string, number>();
  published.forEach((p) => map.set(p.category, (map.get(p.category) ?? 0) + 1));
  return [...map.entries()].map(([name, count], index) => ({
    id: index + 1,
    name,
    slug: name,
    description: `${name} 分类`,
    sort: index + 1,
    post_count: count,
  }));
};

const albumItems = albumSeed.map((album, index) => ({
  id: index + 1,
  title: album.title,
  description: album.description,
  cover: album.cover,
  photo_count: album.photos.length,
  sort: index + 1,
  created_at: `${album.date.replace(/\./g, "-")}-01T00:00:00`,
  updated_at: `${album.date.replace(/\./g, "-")}-01T00:00:00`,
}));

const photosOf = (albumId: number) => {
  const album = albumSeed[albumId - 1];
  if (!album) return [];
  return album.photos.map((photo, index) => ({
    id: albumId * 100 + index,
    album_id: albumId,
    url: photo.url,
    caption: photo.caption ?? "",
    orientation: "landscape",
    sort: index + 1,
    created_at: "2026-01-01T00:00:00",
  }));
};

const chatterItems = momentsData.map((moment, index) => ({
  id: index + 1,
  content: moment.content,
  images: moment.images ?? [],
  mood: moment.mood ?? "",
  likes: moment.likes ?? 0,
  comments_count: 0,
  status: "published",
  created_at: moment.created_at,
  updated_at: moment.created_at,
}));

const messagesSeed = [
  {
    id: 1,
    github_user_id: null,
    parent_id: null,
    content: "静态版留言板：现在只能看，不能发。想互动可以给仓库提 Issue。",
    status: "published",
    likes: 0,
    created_at: "2026-05-01T10:00:00",
    github_user: null,
    replies: [],
  },
  {
    id: 2,
    github_user_id: null,
    parent_id: null,
    content: "页面视觉全部保留，数据改成构建时生成，部署在 GitHub Pages。",
    status: "published",
    likes: 0,
    created_at: "2026-05-02T10:00:00",
    github_user: null,
    replies: [],
  },
];

const siteConfigRecord: Record<string, string> = {
  site_title: siteConfig.title,
  author: siteConfig.authorName,
  cloud_music_playlist_id: siteConfig.cloudMusicPlaylistId,
  cloud_music_ids: JSON.stringify(siteConfig.cloudMusicIds ?? []),
};

export function resolveStatic<T>(path: string): T {
  const url = new URL(path, "https://static.local");
  const p = url.pathname.replace(/\/+$/, "") || "/";
  const q = url.searchParams;
  const num = (key: string) => {
    const value = Number(q.get(key));
    return Number.isFinite(value) && value > 0 ? value : undefined;
  };

  // 文章
  if (p === "/api/posts") {
    let list = published;
    const category = q.get("category");
    const tag = q.get("tag");
    if (category) list = list.filter((x) => x.category === category);
    if (tag) list = list.filter((x) => x.tags.includes(tag));
    const sorted = [...list].sort(
      (a, b) => Number(b.is_pinned) - Number(a.is_pinned)
    );
    return paginate(sorted.map(toListItem), num("page"), num("size")) as T;
  }
  if (p === "/api/posts/count") {
    return { count: published.length } as T;
  }
  const detailMatch = p.match(/^\/api\/posts\/detail\/(\d+)$/);
  if (detailMatch) {
    const post = published.find((x) => String(x.id) === detailMatch[1]);
    if (!post) throw new StaticApiError("post not found", 404);
    return post as T;
  }
  if (/^\/api\/posts\/[^/]+\/(like|unlike)$/.test(p)) {
    const key = p.split("/")[3];
    const post = findPost(key);
    return { likes: (post?.likes ?? 0) + 1 } as T;
  }
  const postMatch = p.match(/^\/api\/posts\/([^/]+)$/);
  if (postMatch) {
    const post = findPost(decodeURIComponent(postMatch[1]));
    if (!post) throw new StaticApiError("post not found", 404);
    return post as T;
  }

  // 分类
  if (p === "/api/categories") return categories() as T;

  // 相册
  if (p === "/api/albums") return albumItems as T;
  const photosMatch = p.match(/^\/api\/albums\/(\d+)\/photos$/);
  if (photosMatch) return photosOf(Number(photosMatch[1])) as T;
  const albumMatch = p.match(/^\/api\/albums\/(\d+)$/);
  if (albumMatch) {
    return (albumItems[Number(albumMatch[1]) - 1] ?? null) as T;
  }

  // 说说
  if (p === "/api/chatters") return chatterItems as T;
  if (p === "/api/chatters/count") return { count: chatterItems.length } as T;
  if (p === "/api/chatters/comments") return [] as T;
  const chatterComments = p.match(/^\/api\/chatters\/(\d+)\/comments$/);
  if (chatterComments) return [] as T;
  const chatterMatch = p.match(/^\/api\/chatters\/(\d+)$/);
  if (chatterMatch) {
    return (chatterItems[Number(chatterMatch[1]) - 1] ?? null) as T;
  }

  // 留言 / 评论
  if (p === "/api/messages") return messagesSeed as T;
  if (p === "/api/messages/count") return { count: messagesSeed.length } as T;
  if (p.startsWith("/api/comments/post/")) return [] as T;

  // 友链 / 项目 / 收藏夹
  if (p === "/api/friend-links") return friendsSeed as T;
  if (p === "/api/projects") return projectsSeed as T;
  const projectMatch = p.match(/^\/api\/projects\/([^/]+)$/);
  if (projectMatch) {
    const project = projectsSeed.find((x) => x.slug === projectMatch[1]);
    if (!project) throw new StaticApiError("project not found", 404);
    return project as T;
  }
  if (p === "/api/bookmarks") return bookmarksSeed as T;

  // 站点配置
  if (p === "/api/site-config") return siteConfigRecord as T;
  const configMatch = p.match(/^\/api\/site-config\/([^/]+)$/);
  if (configMatch) {
    const key = configMatch[1];
    return {
      id: 1,
      key,
      value: siteConfigRecord[key] ?? "",
      description: "",
    } as T;
  }

  // 登录态：静态站没有后端会话
  if (p.startsWith("/api/auth/")) {
    throw new StaticApiError("unauthorized", 401);
  }

  // 其他未实现的读接口统一返回空数组，避免页面卡在 loading
  return [] as T;
}

export function resolveStaticMutation<T>(path: string, method: string): T {
  const p = new URL(path, "https://static.local").pathname;

  if (p.startsWith("/api/auth/")) {
    throw new StaticApiError("unauthorized", 401);
  }
  if (/\/like$/.test(p) || /\/unlike$/.test(p)) {
    return { likes: 0 } as T;
  }
  if (method === "POST" && p === "/api/comments") {
    return {
      id: Date.now(),
      post_id: 0,
      parent_id: null,
      content: "",
      likes: 0,
      status: "pending",
      created_at: new Date().toISOString(),
      github_user: null,
      replies: [],
    } as T;
  }
  if (method === "POST" && p === "/api/messages") {
    return {
      id: Date.now(),
      github_user_id: null,
      parent_id: null,
      content: "",
      status: "pending",
      likes: 0,
      created_at: new Date().toISOString(),
      github_user: null,
      replies: [],
    } as T;
  }
  return {} as T;
}
