// 把 content/posts/*.md 编译成静态 JSON，供前端在没有后端时读取
// 运行：node scripts/build-content.mjs
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";

const root = process.cwd();
const postsDir = path.join(root, "content", "posts");
const outFile = path.join(root, "data", "generated", "posts.json");

marked.use({ async: false, gfm: true });

function stripHtml(html) {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

const files = fs
  .readdirSync(postsDir)
  .filter((f) => f.endsWith(".md") || f.endsWith(".mdx"))
  .sort();

const posts = files.map((file, index) => {
  const raw = fs.readFileSync(path.join(postsDir, file), "utf8");
  const { data, content } = matter(raw);
  const html = marked.parse(content);
  const text = stripHtml(html);
  const wordCount = text.replace(/\s/g, "").length;
  const published = data.published_at || data.date || new Date().toISOString();

  // frontmatter 里引用的封面如果仓库里没有，就退回一张自带图
  const cover = data.cover || "";
  const coverExists = cover && fs.existsSync(path.join(root, "public", cover));
  const safeCover = coverExists ? cover : "/images/42.webp";

  return {
    id: index + 1,
    slug: file.replace(/\.mdx?$/, ""),
    title: data.title || file.replace(/\.mdx?$/, ""),
    description: data.description || text.slice(0, 120),
    cover: safeCover,
    category: data.category || "随笔",
    tags: data.tags || [],
    status: data.status || "published",
    is_pinned: Boolean(data.is_pinned),
    views: Number(data.views ?? 0),
    likes: Number(data.likes ?? 0),
    word_count: wordCount,
    reading_time: Math.max(1, Math.round(wordCount / 400)),
    published_at: published,
    created_at: data.created_at || published,
    updated_at: data.updated_at || published,
    content: html,
    excerpt: text.slice(0, 160),
  };
});

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, JSON.stringify(posts, null, 2), "utf8");
console.log(`[build-content] ${posts.length} posts -> ${path.relative(root, outFile)}`);
