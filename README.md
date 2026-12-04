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

## 右下角宠物

右下角是官方 [PC2005-cloud/dsh-pet](https://github.com/PC2005-cloud/dsh-pet) 的「大肥鱼 / 鲸鱼娘」，不是 npm 上的精灵图版本。

- 动画：官方仓库的 115 段 640×360 VP9-alpha WebM，放在 `public/dsh-pet/webm/`，共约 55.5MB；首屏只加载待机一段，其余点播时按需加载。
- 交互：点击回应、拖拽换位/甩抛、睡觉/叫醒、随机小动作、固定碎碎念、切页反应、隐藏/召回，以及面板内 115 段动作点播。
- 兼容：Chromium / Firefox 正常显示透明动画；Safari 和 iOS 不支持 WebM alpha，自动降级为 `public/dsh-pet/fallback.png` 静态立绘。
- 授权：代码 MIT；角色形象「大肥鱼 / 鲸鱼娘」为 **CC BY-NC-SA 4.0**，原型「溟月」出自 B 站 [@上善无形](https://space.bilibili.com/4456176)，DeepSeek 版（女仆鲸鱼娘）设计出自 [@ZipZipPipe](https://space.bilibili.com/4168597)；非 DeepSeek 官方形象。本站为个人非商业博客；若以后加入广告、赞助等商业用途，需要重新评估授权。
- 素材说明：`public/dsh-pet/README.md`。

## 已实现 / 未实现

已实现：首页、文章列表与详情、分类标签、归档、说说、友链、项目、收藏夹、照片墙、关于、暗色模式、全站搜索（前端）。

未实现（原项目依赖后端）：评论、点赞、登录、后台管理、访客统计、小说阅读器、音乐歌单接口。

评论可后续接 Giscus / Utterances（基于 GitHub Issues 或 Discussions）。

