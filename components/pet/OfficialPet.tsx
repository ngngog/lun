"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import s from "./OfficialPet.module.css";
import {
  ALL_CLIPS,
  CLICK_CLIPS,
  CLIP_CATEGORIES,
  DRAG_CLIP,
  IDLE_CLIP,
  IMPACT_CLIP,
  RANDOM_CLIPS,
  SLEEP_END_CLIP,
  SLEEP_LOOP_CLIP,
  SLEEP_START_CLIP,
  TURN_CLIP,
  WHISPER_CLIPS,
} from "./clips";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";
const STORE_KEY = "lun_official_pet_v1";
const PET_NAME = "鲸鱼娘";

const CLICK_LINES = [
  "唔……被摸头了。",
  "再摸一下也可以哦。",
  "今天也辛苦啦。",
  "尾巴不可以乱拽啦。",
  "我在这里陪你一会儿。",
];

const WHISPER_LINES = [
  "今天也在慢慢写，不着急。",
  "页面有点长，看到这里辛苦啦。",
  "写代码累了就歇一会儿。",
  "窗外的风好像变凉了。",
  "有 bug 就慢慢查，别急。",
  "记得喝水。",
  "这篇文章的字有点多，慢慢看。",
  "我在这儿陪你一会儿。",
  "夜深了，早点睡。",
  "刚才好像有只鲸鱼游过去。",
  "摸鱼也是正经事。",
  "换页啦，我跟上来了。",
];

const GREET_LINE = "你好呀，我是住在右下角的小鲸鱼。";

type Layer = "a" | "b";
type PlayOptions = { loop?: boolean; onEnd?: () => void };

const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];

const clipUrl = (name: string) => `${BASE}/dsh-pet/webm/${encodeURIComponent(name)}.webm`;

function tryPlay(video: HTMLVideoElement) {
  const p = video.play();
  if (p && typeof p.catch === "function") {
    p.catch(() => {
      window.setTimeout(() => {
        const retry = video.play();
        if (retry && typeof retry.catch === "function") retry.catch(() => {});
      }, 160);
    });
  }
}

type SavedState = { hidden: boolean; right: number; bottom: number };

function readSavedState(): SavedState {
  if (typeof window === "undefined") return { hidden: false, right: 24, bottom: 90 };
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return { hidden: false, right: 24, bottom: 90 };
    const saved = JSON.parse(raw) as { hidden?: boolean; right?: number; bottom?: number };
    return {
      hidden: typeof saved.hidden === "boolean" ? saved.hidden : false,
      right: typeof saved.right === "number" ? saved.right : 24,
      bottom: typeof saved.bottom === "number" ? saved.bottom : 90,
    };
  } catch {
    return { hidden: false, right: 24, bottom: 90 };
  }
}

function detectSupport(): boolean {
  if (typeof navigator === "undefined") return false;
  const probe = document.createElement("video");
  const ua = navigator.userAgent;
  const isSafari = /^((?!chrome|android).)*safari/i.test(ua);
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  return !isSafari && !isIOS && !!probe.canPlayType('video/webm; codecs="vp9"');
}

export default function OfficialPet() {
  const pathname = usePathname();
  const [boot] = useState(readSavedState);
  const [supported] = useState<boolean>(detectSupport);
  const ready = true;
  const [videoFailed, setVideoFailed] = useState(false);
  const [hidden, setHidden] = useState(boot.hidden);
  const [panel, setPanel] = useState(false);
  const [sleeping, setSleeping] = useState(false);
  const [bubble, setBubble] = useState<string | null>(null);
  const [active, setActive] = useState<Layer>("a");
  const [currentName, setCurrentName] = useState(IDLE_CLIP);
  const [pos, setPos] = useState({ right: boot.right, bottom: boot.bottom });

  const wrapRef = useRef<HTMLDivElement>(null);
  const videoARef = useRef<HTMLVideoElement>(null);
  const videoBRef = useRef<HTMLVideoElement>(null);
  const activeRef = useRef<Layer>("a");
  const currentRef = useRef<string>("");
  const endHandlerRef = useRef<(() => void) | null>(null);
  const posRef = useRef({ right: boot.right, bottom: boot.bottom });
  const sleepingRef = useRef(false);
  const draggingRef = useRef(false);
  const bubbleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragRef = useRef<{
    x: number;
    y: number;
    right: number;
    bottom: number;
    lastX: number;
    lastY: number;
    lastT: number;
    vx: number;
    vy: number;
    moved: boolean;
  } | null>(null);
  const throwRaf = useRef<number | null>(null);
  const impactAt = useRef(0);
  const greeted = useRef(false);
  const prevPath = useRef(pathname);
  const wasHidden = useRef(false);

  const say = useCallback((text: string, ms = 4200) => {
    setBubble(text);
    if (bubbleTimer.current) clearTimeout(bubbleTimer.current);
    bubbleTimer.current = setTimeout(() => setBubble(null), ms);
  }, []);

  const layerVideo = (layer: Layer) => (layer === "a" ? videoARef.current : videoBRef.current);

  const stopThrow = () => {
    if (throwRaf.current !== null) {
      cancelAnimationFrame(throwRaf.current);
      throwRaf.current = null;
    }
  };

  const applyPos = useCallback(() => {
    const el = wrapRef.current;
    if (!el) return;
    el.style.right = `${posRef.current.right}px`;
    el.style.bottom = `${posRef.current.bottom}px`;
  }, []);

  const goIdleRef = useRef<() => void>(() => {});

  const playClip = useCallback(
    (name: string, opts: PlayOptions = {}) => {
      if (!ready) return;
      if (supported !== true || videoFailed) {
        say("这个浏览器不支持透明动画，先看静态版吧。");
        return;
      }

      const from = activeRef.current;
      const next: Layer = from === "a" ? "b" : "a";
      const video = layerVideo(next);
      if (!video) return;

      const old = layerVideo(from);
      if (old && old !== video) {
        window.setTimeout(() => {
          if (activeRef.current !== from) old.pause();
        }, 220);
      }

      video.loop = opts.loop === true;
      video.preload = "auto";
      video.muted = true;
      if (video.dataset.clip !== name) {
        video.dataset.clip = name;
        video.src = clipUrl(name);
        video.load();
      }
      try {
        video.currentTime = 0;
      } catch {
        /* ignore */
      }

      currentRef.current = name;
      activeRef.current = next;
      setActive(next);
      setCurrentName(name);
      endHandlerRef.current =
        opts.onEnd ??
        (() => {
          if (opts.loop !== true) goIdleRef.current();
        });

      tryPlay(video);
    },
    [ready, supported, videoFailed, say]
  );

  const goIdle = useCallback(() => {
    if (sleepingRef.current) return;
    const video = layerVideo(activeRef.current);
    if (currentRef.current === IDLE_CLIP && video && !video.paused) return;
    playClip(IDLE_CLIP, { loop: true });
  }, [playClip]);

  useEffect(() => {
    goIdleRef.current = goIdle;
  }, [goIdle]);

  // 持久化位置 / 隐藏状态。
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({ hidden, right: pos.right, bottom: pos.bottom }));
    } catch {
      /* ignore */
    }
  }, [ready, hidden, pos]);

  // 首次进入：只加载待机这一段，其余按需。
  useEffect(() => {
    if (!ready || hidden || supported !== true || videoFailed) return;
    const v = videoARef.current;
    if (!v) return;
    if (currentRef.current) return;
    v.preload = "auto";
    v.loop = true;
    v.muted = true;
    v.dataset.clip = IDLE_CLIP;
    v.src = clipUrl(IDLE_CLIP);
    activeRef.current = "a";
    setActive("a");
    currentRef.current = IDLE_CLIP;
    setCurrentName(IDLE_CLIP);
    tryPlay(v);
  }, [ready, hidden, supported, videoFailed]);

  useEffect(() => {
    if (!ready || hidden || supported !== true) return;
    const t = setTimeout(() => {
      if (!greeted.current) {
        greeted.current = true;
        say(GREET_LINE);
      }
    }, 1300);
    return () => clearTimeout(t);
  }, [ready, hidden, supported, say]);

  const handleEnded = (layer: Layer) => {
    if (activeRef.current !== layer) return;
    const handler = endHandlerRef.current;
    endHandlerRef.current = null;
    if (handler) handler();
    else goIdleRef.current();
  };

  const handleVideoError = (layer: Layer) => {
    if (activeRef.current !== layer) return;
    if (currentRef.current === IDLE_CLIP) {
      setVideoFailed(true);
      say("动画加载失败了……先看静态版吧。");
    } else {
      goIdleRef.current();
    }
  };

  const sleep = useCallback(() => {
    if (sleepingRef.current) return;
    sleepingRef.current = true;
    setSleeping(true);
    setPanel(false);
    say("好困……我先睡一会儿。");
    playClip(SLEEP_START_CLIP, {
      onEnd: () => {
        if (!sleepingRef.current) return;
        playClip(SLEEP_LOOP_CLIP, { loop: true });
      },
    });
  }, [playClip, say]);

  const wake = useCallback(() => {
    if (!sleepingRef.current) return;
    sleepingRef.current = false;
    setSleeping(false);
    say("唔……我醒了。");
    playClip(SLEEP_END_CLIP, { onEnd: () => goIdleRef.current() });
  }, [playClip, say]);

  const clickPet = useCallback(() => {
    if (sleepingRef.current) {
      wake();
      return;
    }
    if (supported !== true || videoFailed) {
      say(pick(CLICK_LINES));
      return;
    }
    playClip(pick(CLICK_CLIPS));
    say(pick(CLICK_LINES));
  }, [playClip, say, supported, videoFailed, wake]);

  const playAction = (name: string) => {
    if (sleepingRef.current) {
      say("我在睡觉，别吵啦……");
      return;
    }
    if (name === SLEEP_START_CLIP) {
      sleep();
      return;
    }
    if (name === SLEEP_LOOP_CLIP) {
      say("先让它睡下吧。");
      return;
    }
    if (name === SLEEP_END_CLIP) {
      say("它现在醒着呢。");
      return;
    }
    if (name === IDLE_CLIP) {
      goIdle();
      return;
    }
    playClip(name);
  };

  // 拖动 / 点击 / 甩抛
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (sleepingRef.current) {
      wake();
      return;
    }
    e.preventDefault();
    stopThrow();
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    dragRef.current = {
      x: e.clientX,
      y: e.clientY,
      right: posRef.current.right,
      bottom: posRef.current.bottom,
      lastX: e.clientX,
      lastY: e.clientY,
      lastT: performance.now(),
      vx: 0,
      vy: 0,
      moved: false,
    };
    playClip(DRAG_CLIP, { loop: true });
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (Math.abs(dx) + Math.abs(dy) > 5) d.moved = true;
    if (!d.moved) return;

    const el = wrapRef.current;
    const w = el?.offsetWidth ?? 360;
    const h = el?.offsetHeight ?? 203;
    const maxRight = Math.max(8, window.innerWidth - w - 8);
    const maxBottom = Math.max(8, window.innerHeight - h - 8);
    const right = Math.min(Math.max(d.right - dx, 8), maxRight);
    const bottom = Math.min(Math.max(d.bottom - dy, 8), maxBottom);
    posRef.current = { right, bottom };
    applyPos();

    const now = performance.now();
    const dt = Math.max(now - d.lastT, 1);
    const vx = ((e.clientX - d.lastX) / dt) * 1000;
    const vy = ((e.clientY - d.lastY) / dt) * 1000;
    d.vx = d.vx * 0.65 + vx * 0.35;
    d.vy = d.vy * 0.65 + vy * 0.35;
    d.lastX = e.clientX;
    d.lastY = e.clientY;
    d.lastT = now;
  };

  const startThrow = (vx: number, vy: number) => {
    const el = wrapRef.current;
    if (!el) return;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    let x = window.innerWidth - posRef.current.right - w;
    let y = window.innerHeight - posRef.current.bottom - h;
    let last = performance.now();
    let bounced = false;

    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.032);
      last = now;
      vx *= Math.pow(0.995, dt * 60);
      vy += 2200 * dt;
      x += vx * dt;
      y += vy * dt;

      const minX = 8;
      const minY = 8;
      const maxX = Math.max(8, window.innerWidth - w - 8);
      const maxY = Math.max(8, window.innerHeight - h - 8);

      if (x < minX) {
        x = minX;
        vx = Math.abs(vx) * 0.6;
        bounced = true;
      } else if (x > maxX) {
        x = maxX;
        vx = -Math.abs(vx) * 0.6;
        bounced = true;
      }
      if (y < minY) {
        y = minY;
        vy = Math.abs(vy) * 0.5;
        bounced = true;
      } else if (y > maxY) {
        y = maxY;
        if (Math.abs(vy) > 120) bounced = true;
        vy = -Math.abs(vy) * 0.45;
        vx *= 0.8;
      }

      posRef.current = {
        right: window.innerWidth - x - w,
        bottom: window.innerHeight - y - h,
      };
      applyPos();

      const landed =
        y >= maxY - 0.5 && Math.abs(vy) < 80 && Math.abs(vx) < 30;

      if (landed) {
        setPos({ ...posRef.current });
        throwRaf.current = null;
        goIdleRef.current();
        return;
      }

      if (bounced && now - impactAt.current > 1600) {
        impactAt.current = now;
        if (supported === true && !videoFailed) {
          playClip(IMPACT_CLIP);
        }
      }

      throwRaf.current = requestAnimationFrame(step);
    };

    throwRaf.current = requestAnimationFrame(step);
  };

  const onPointerUp = () => {
    const d = dragRef.current;
    dragRef.current = null;
    draggingRef.current = false;
    if (!d) return;
    if (!d.moved) {
      clickPet();
      return;
    }
    const vx = Math.max(-1800, Math.min(1800, d.vx));
    const vy = Math.max(-1800, Math.min(1800, d.vy));
    setPos({ ...posRef.current });
    goIdleRef.current();
    startThrow(vx, vy);
  };

  useEffect(() => {
    const onResize = () => {
      const el = wrapRef.current;
      const w = el?.offsetWidth ?? 360;
      const h = el?.offsetHeight ?? 203;
      const right = Math.min(Math.max(posRef.current.right, 8), Math.max(8, window.innerWidth - w - 8));
      const bottom = Math.min(Math.max(posRef.current.bottom, 8), Math.max(8, window.innerHeight - h - 8));
      posRef.current = { right, bottom };
      setPos({ right, bottom });
      applyPos();
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [applyPos]);

  // 随机小动作：只在醒着、面板关闭、没拖动时发生。
  useEffect(() => {
    if (!ready || hidden || supported !== true) return;
    let timer: ReturnType<typeof setTimeout>;
    const loop = () => {
      timer = setTimeout(() => {
        if (!document.hidden && !sleepingRef.current && !panel && !draggingRef.current) {
          playClip(pick(RANDOM_CLIPS));
        }
        loop();
      }, 22000 + Math.random() * 18000);
    };
    loop();
    return () => clearTimeout(timer);
  }, [ready, hidden, supported, panel, playClip]);

  // 固定碎碎念：到点说一句，偶尔配合碎碎念动画。
  useEffect(() => {
    if (!ready || hidden || supported !== true) return;
    let timer: ReturnType<typeof setTimeout>;
    const loop = () => {
      timer = setTimeout(() => {
        if (!document.hidden && !sleepingRef.current && !panel && !draggingRef.current) {
          say(pick(WHISPER_LINES));
          if (Math.random() < 0.6) playClip(pick(WHISPER_CLIPS));
        }
        loop();
      }, 55000 + Math.random() * 35000);
    };
    loop();
    return () => clearTimeout(timer);
  }, [ready, hidden, supported, panel, playClip, say]);

  // 切页反应
  useEffect(() => {
    if (prevPath.current === pathname) return;
    prevPath.current = pathname;
    if (!ready || hidden || supported !== true || sleepingRef.current) return;
    playClip(TURN_CLIP);
    say("换页啦，我跟上来了。");
  }, [pathname, ready, hidden, supported, playClip, say]);

  // 回到页面时打个招呼
  useEffect(() => {
    if (!ready || hidden || supported !== true) return;
    const onVisible = () => {
      if (document.hidden) {
        wasHidden.current = true;
        return;
      }
      if (!wasHidden.current) return;
      wasHidden.current = false;
      if (sleepingRef.current) return;
      playClip("点击回应-元气挥手");
      say("回来啦。");
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [ready, hidden, supported, playClip, say]);

  useEffect(() => {
    return () => {
      stopThrow();
      if (bubbleTimer.current) clearTimeout(bubbleTimer.current);
    };
  }, []);

  if (!ready) return null;

  if (hidden) {
    return (
      <button
        type="button"
        className={s.launcher}
        aria-label="召唤鲸鱼娘"
        title="点我召唤小鲸鱼"
        onClick={() => {
          setHidden(false);
          setPanel(false);
        }}
      >
        🐾
      </button>
    );
  }

  const canPlay = supported === true && !videoFailed;

  return (
    <>
      <div ref={wrapRef} className={s.wrap} style={{ right: pos.right, bottom: pos.bottom }}>
        {bubble && <div className={s.bubble}>{bubble}</div>}

        <div className={s.stage}>
          {canPlay ? (
            <>
              <video
                ref={videoARef}
                className={`${s.video} ${active === "a" ? s.show : ""}`}
                muted
                playsInline
                preload="auto"
                disablePictureInPicture
                onEnded={() => handleEnded("a")}
                onError={() => handleVideoError("a")}
              />
              <video
                ref={videoBRef}
                className={`${s.video} ${active === "b" ? s.show : ""}`}
                muted
                playsInline
                preload="none"
                disablePictureInPicture
                onEnded={() => handleEnded("b")}
                onError={() => handleVideoError("b")}
              />
            </>
          ) : (
            <img
              className={s.fallback}
              src={`${BASE}/dsh-pet/fallback.png`}
              alt="官方 dsh-pet 鲸鱼娘静态立绘"
              draggable={false}
            />
          )}

          <div
            className={s.hit}
            role="button"
            tabIndex={0}
            aria-label={`${PET_NAME}，点一下互动，拖动可以换个位置`}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={() => {
              dragRef.current = null;
              draggingRef.current = false;
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                clickPet();
              }
            }}
          />
        </div>

        <button
          type="button"
          className={s.pill}
          onClick={() => setPanel((p) => !p)}
          aria-expanded={panel}
        >
          {sleeping ? "💤 睡觉中" : `${PET_NAME} · 摸摸`}
        </button>
      </div>

      {panel && (
        <div className={s.panel} role="dialog" aria-label="鲸鱼娘动作面板">
          <div className={s.panelHead}>
            <div>
              <div className={s.panelTitle}>{PET_NAME}</div>
              <div className={s.panelSub}>
                官方 dsh-pet · {ALL_CLIPS.length} 段透明动画
              </div>
            </div>
            <button
              type="button"
              className={s.close}
              aria-label="关闭"
              onClick={() => setPanel(false)}
            >
              ×
            </button>
          </div>

          <div className={s.now}>
            现在：<span>{currentName}</span>
          </div>

          <div className={s.controls}>
            <button type="button" onClick={sleeping ? wake : sleep}>
              {sleeping ? "叫醒" : "睡觉"}
            </button>
            <button
              type="button"
              onClick={() => {
                posRef.current = { right: 24, bottom: 90 };
                setPos({ right: 24, bottom: 90 });
                applyPos();
              }}
            >
              回到原位
            </button>
            <button
              type="button"
              onClick={() => {
                setHidden(true);
                setPanel(false);
              }}
            >
              藏起来
            </button>
          </div>

          <div className={s.cats}>
            {CLIP_CATEGORIES.map((category, idx) => (
              <details key={category.id} open={idx === 0}>
                <summary>
                  {category.label}
                  <span>{category.clips.length}</span>
                </summary>
                <div className={s.chips}>
                  {category.clips.map((clip) => (
                    <button
                      key={clip}
                      type="button"
                      title={clip}
                      className={`${s.chip} ${currentName === clip ? s.chipActive : ""}`}
                      onClick={() => playAction(clip)}
                    >
                      {clip}
                    </button>
                  ))}
                </div>
              </details>
            ))}
          </div>

          <div className={s.credit}>
            素材来自{" "}
            <a href="https://github.com/PC2005-cloud/dsh-pet" target="_blank" rel="noreferrer">
              PC2005-cloud/dsh-pet
            </a>
            ，形象授权 CC BY-NC-SA 4.0 · 原型 @上善无形 / 设计 @ZipZipPipe · 非 DeepSeek 官方形象
          </div>
        </div>
      )}
    </>
  );
}
