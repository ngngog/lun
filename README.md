# lun

个人博客，基于 [Kirameku](https://github.com/Xinghongia/Kirameku) 改造的**纯静态版本**，部署在 GitHub Pages。

- 线上地址：https://ngngog.github.io/lun/
- 技术栈：Next.js 16（`output: "export"`）+ Tailwind，构建产物为纯 HTML/CSS/JS
- 没有后端、没有数据库；文章在构建时从 Markdown 编译成 JSON

## 本地开发

```bash
npm install
npm run dev
# 打开 http://localhost:3000/lun/
```

## 写文章

在 `content/posts/` 新建 `.md` 文件，顶部写 frontmatter：

```markdown
---
title: 文章标题
date: 2026-12-03
category: 随笔
tags: [示例, 生活]
description: 摘要
cover: /images/42.webp
is_pinned: false
---

正文……
```

提交并 push 到 `main` 后，GitHub Actions 会自动构建并发布，约 2–3 分钟上线。

## 部署结构

- `.github/workflows/deploy.yml`：push `main` → 构建 → 上传 → 发布 Pages
- `next.config.ts`：`basePath` 默认 `/lun`，可用环境变量 `NEXT_PUBLIC_BASE_PATH` 覆盖
- `scripts/build-content.mjs`：Markdown → `data/generated/posts.json`
- `lib/static-api.ts`：把原来的后端接口映射到本地静态数据

## 已实现 / 未实现

已实现：首页、文章列表与详情、分类标签、归档、说说、友链、项目、收藏夹、照片墙、关于、网页内宠物、暗色模式、全站搜索（前端）。

未实现（原项目依赖后端）：评论、点赞、登录、后台管理、访客统计、小说阅读器、音乐歌单接口。

评论可后续接 Giscus / Utterances（基于 GitHub Issues 或 Discussions）。

## 网页内宠物

右下角的小宠物，精灵素材来自 [`@linxin666/dsh-pet`](https://www.npmjs.com/package/@linxin666/dsh-pet)（MIT），共三只：

- OUO 猫娘（MIT，作者 Pessimist0906）
- 蓝喉蜂虎（素材 Apache-2.0）
- 鲸鱼娘（素材 BSD-3-Clause）

点一下摸头 +1 好感，面板里可以喂食 +3、改名、切换宠物、藏起来（右下角 🐾 召回），也可以直接拖动。状态存在浏览器 `localStorage` 的 `lun_dsh_pet_v1`，不上传服务器。

原来的 Live2D 看板娘与 25 组模型已从仓库移除，备份在仓库外的 `E:\Blog\_backup\live2d-2026-12-04`，需要时可整体搬回 `public/live2d` 并恢复 `components/widgets/Live2D.tsx`。

