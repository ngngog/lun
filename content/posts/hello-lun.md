---
title: "示例页：欢迎来到 lun"
description: "这是一个用来验证静态版全链路的最小示例：Markdown 写作、构建期渲染、GitHub Pages 部署。"
cover: "/images/42.webp"
category: "随笔"
tags: ["示例", "GitHub Pages"]
status: "published"
is_pinned: true
published_at: "2026-12-03T20:00:00"
---

## 这是一篇示例文章

这个站点是从 **Kirameku** 改造来的纯静态版本：没有 FastAPI，没有 PostgreSQL，所有内容在构建时生成，部署在 GitHub Pages。

### 怎么发新文章

1. 在 `content/posts` 里新建一个 `.md` 文件
2. 顶部写好 frontmatter（标题、分类、标签、封面）
3. 提交到仓库，GitHub Actions 会自动构建并发布

### 现在还能用的能力

- 文章列表、分类筛选、文章详情、代码高亮
- 说说、友链、项目、收藏夹、归档、照片墙
- 毛玻璃主题、暗色模式、Live2D 看板娘、各种小工具页面

### 暂时没有的

评论、点赞、访客统计、后台管理——这些都需要服务端，静态版先放下了。

```ts
// 静态版的数据入口：app/api/client.ts
const data = resolveStatic<PostItem[]>("/api/posts");
```

就写到这，去别的页面逛逛吧。
