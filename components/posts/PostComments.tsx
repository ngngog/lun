"use client";

import { MessageCircle } from "lucide-react";
import { siteConfig } from "@/siteConfig";

/**
 * 静态版评论占位：原来依赖 FastAPI + GitHub OAuth。
 * 现在只展示提示，引导去 GitHub Issues 讨论。
 */
export default function PostComments({ postId }: { postId: number }) {
  void postId;

  return (
    <section className="mt-10 rounded-2xl border border-white/30 bg-white/40 p-6 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/40">
      <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
        <MessageCircle className="h-5 w-5" />
        <h2 className="text-lg font-semibold">评论</h2>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        当前是纯静态版本，评论功能没有后端可用。想讨论这篇内容，可以去
        <a
          href={siteConfig.social.github + "/issues"}
          target="_blank"
          rel="noreferrer"
          className="mx-1 underline decoration-dotted underline-offset-4 hover:text-violet-600"
        >
          GitHub Issues
        </a>
        开个话题。
      </p>
    </section>
  );
}
