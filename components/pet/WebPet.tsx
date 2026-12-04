"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import s from "./WebPet.module.css";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";
const CELL_W = 192;
const CELL_H = 208;
const COLS = 8;
const W = 156;
const H = Math.round((CELL_H * W) / CELL_W);

type Anim =
  | "idle"
  | "running-right"
  | "running-left"
  | "waving"
  | "jumping"
  | "failed"
  | "waiting"
  | "running"
  | "review";

type PetId = "ouo-neko" | "blue-throated-bee-eater" | "whale";

interface PetDef {
  id: PetId;
  name: string;
  file: string;
  atlasRows: number;
  greet: string;
  pet: string[];
  petCooldown: string[];
  feed: string[];
  noTreats: string[];
  idle: string[];
  page: string;
}

const PETS: Record<PetId, PetDef> = {
  "ouo-neko": {
    id: "ouo-neko",
    name: "OUO 猫娘",
    file: "ouo-neko",
    atlasRows: 11,
    greet: "喵～我是这个站点的小看板，叫我什么都行。",
    pet: ["呼噜呼噜……再摸一下。", "猫耳不可以乱捏啦。", "今天也辛苦啦。"],
    petCooldown: ["刚刚才摸过呢。", "让我缓一缓～"],
    feed: ["小鱼干！最喜欢了。", "啊呜——好吃！"],
    noTreats: ["小鱼干吃完啦，等会儿再去买。"],
    idle: ["页面有点长，慢慢看。", "写代码累了就看看我。", "喵？你在找什么？"],
    page: "换页啦，我跟上来了。",
  },
  "blue-throated-bee-eater": {
    id: "blue-throated-bee-eater",
    name: "蓝喉蜂虎",
    file: "blue-throated-bee-eater",
    atlasRows: 9,
    greet: "啾——从树上飞下来陪你看网页。",
    pet: ["挠挠头顶的栗红羽冠……舒服。", "喉咙的湛蓝是向晴空借的颜色。", "（警惕地看了看你手里有没有蜜蜂。）"],
    petCooldown: ["刚刚才挠过啦。", "羽冠要留给我自己理。"],
    feed: ["嘿嘿，小蜜蜂！谢啦！", "最爱的小蜜蜂来啦～"],
    noTreats: ["小蜜蜂没了……那我自己去抓两只吧。"],
    idle: ["这篇写得还行。", "有 bug 就慢慢查，别急。", "窗外好像有虫飞过。"],
    page: "飞过去看看下一页。",
  },
  whale: {
    id: "whale",
    name: "鲸鱼娘",
    file: "whale",
    atlasRows: 9,
    greet: "咕噜……从深海浮上来打个招呼。",
    pet: ["摸摸头，海水都变暖了。", "再靠近一点也可以哦。"],
    petCooldown: ["刚浮上来换气呢。"],
    feed: ["是小虾！谢谢～", "啊呜，好吃。"],
    noTreats: ["小虾吃完啦，我回海里找找。"],
    idle: ["深海很安静，这里也很安静。", "慢慢逛，不着急。", "今天的字好像有点多。"],
    page: "哗啦——跟着你换了个地方。",
  },
};

const PET_IDS: PetId[] = ["ouo-neko", "blue-throated-bee-eater", "whale"];

const ANIM_DEF: Record<Anim, { row: number; frames: number; durations: number[]; loop: boolean }> = {
  idle: { row: 0, frames: 6, durations: [500, 500, 600, 500, 500, 600], loop: true },
  "running-right": { row: 1, frames: 8, durations: [300, 300, 300, 300, 300, 300, 300, 400], loop: true },
  "running-left": { row: 2, frames: 8, durations: [300, 300, 300, 300, 300, 300, 300, 400], loop: true },
  waving: { row: 3, frames: 4, durations: [450, 450, 450, 450], loop: false },
  jumping: { row: 4, frames: 5, durations: [400, 400, 400, 450, 450], loop: false },
  failed: { row: 5, frames: 8, durations: [550, 550, 550, 600, 650, 700, 550, 550], loop: false },
  waiting: { row: 6, frames: 6, durations: [550, 550, 600, 550, 550, 600], loop: true },
  running: { row: 7, frames: 6, durations: [330, 330, 330, 330, 330, 400], loop: true },
  review: { row: 8, frames: 6, durations: [650, 650, 650, 650, 650, 650], loop: false },
};

const LEVELS: { min: number; label: string }[] = [
  { min: 0, label: "初次见面" },
  { min: 10, label: "有点眼熟" },
  { min: 30, label: "朋友" },
  { min: 60, label: "好朋友" },
  { min: 100, label: "亲密" },
  { min: 160, label: "羁绊" },
];

const STORE_KEY = "lun_dsh_pet_v1";
const PET_COOLDOWN = 4500;

interface Store {
  petId: PetId;
  names: Partial<Record<PetId, string>>;
  aff: Partial<Record<PetId, number>>;
  treats: number;
  hidden: boolean;
  right: number;
  bottom: number;
  lastPet: Partial<Record<PetId, number>>;
}

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);
const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

function levelOf(points: number) {
  let idx = 0;
  for (let i = 0; i < LEVELS.length; i += 1) if (points >= LEVELS[i].min) idx = i;
  const current = LEVELS[idx];
  const next = LEVELS[idx + 1];
  const pct = next ? Math.min(100, ((points - current.min) / (next.min - current.min)) * 100) : 100;
  return { label: current.label, next: next?.min, pct };
}

export default function WebPet() {
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [petId, setPetId] = useState<PetId>("ouo-neko");
  const [names, setNames] = useState<Partial<Record<PetId, string>>>({});
  const [aff, setAff] = useState<Partial<Record<PetId, number>>>({});
  const [lastPet, setLastPet] = useState<Partial<Record<PetId, number>>>({});
  const [treats, setTreats] = useState(6);
  const [hidden, setHidden] = useState(false);
  const [right, setRight] = useState(24);
  const [bottom, setBottom] = useState(96);
  const [anim, setAnim] = useState<Anim>("idle");
  const [frame, setFrame] = useState(0);
  const [bubble, setBubble] = useState<string | null>(null);
  const [panel, setPanel] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [hearts, setHearts] = useState<{ id: number; x: number }[]>([]);

  const bubbleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragRef = useRef<{ x: number; y: number; right: number; bottom: number; moved: boolean } | null>(null);
  const greeted = useRef(false);
  const firstPath = useRef(true);
  const petRef = useRef<PetId>("ouo-neko");

  petRef.current = petId;
  const pet = PETS[petId];
  const points = aff[petId] ?? 0;
  const name = names[petId] || pet.name;
  const level = levelOf(points);

  // hydrate
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as Partial<Store>;
        if (saved.petId && PETS[saved.petId]) setPetId(saved.petId);
        if (saved.names) setNames(saved.names);
        if (saved.aff) setAff(saved.aff);
        if (typeof saved.treats === "number") setTreats(saved.treats);
        if (typeof saved.hidden === "boolean") setHidden(saved.hidden);
        if (typeof saved.right === "number") setRight(saved.right);
        if (typeof saved.bottom === "number") setBottom(saved.bottom);
        if (saved.lastPet) setLastPet(saved.lastPet);
      }
    } catch {
      /* ignore broken storage */
    }
    setReady(true);
  }, []);

  // persist
  useEffect(() => {
    if (!ready) return;
    const data: Store = { petId, names, aff, treats, hidden, right, bottom, lastPet };
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(data));
    } catch {
      /* ignore quota */
    }
  }, [ready, petId, names, aff, treats, hidden, right, bottom, lastPet]);

  // frame loop
  useEffect(() => {
    const def = ANIM_DEF[anim];
    let i = 0;
    let timer: ReturnType<typeof setTimeout>;
    const step = () => {
      setFrame(i);
      const delay = def.durations[i] ?? 450;
      timer = setTimeout(() => {
        i += 1;
        if (i >= def.frames) {
          if (def.loop) {
            i = 0;
          } else {
            setAnim("idle");
            return;
          }
        }
        step();
      }, delay);
    };
    step();
    return () => clearTimeout(timer);
  }, [anim]);

  const say = useCallback((text: string, ms = 3600) => {
    setBubble(text);
    if (bubbleTimer.current) clearTimeout(bubbleTimer.current);
    bubbleTimer.current = setTimeout(() => setBubble(null), ms);
  }, []);

  const burstHearts = useCallback(() => {
    const items = Array.from({ length: 3 }, (_, i) => ({
      id: Date.now() + i + Math.random(),
      x: 42 + Math.random() * 52,
    }));
    setHearts((prev) => [...prev, ...items]);
    setTimeout(() => {
      setHearts((prev) => prev.filter((h) => !items.some((it) => it.id === h.id)));
    }, 1150);
  }, []);

  const doPet = useCallback(() => {
    const now = Date.now();
    if (now - (lastPet[petId] ?? 0) < PET_COOLDOWN) {
      say(pick(pet.petCooldown));
      return;
    }
    setLastPet((prev) => ({ ...prev, [petId]: now }));
    setAff((prev) => ({ ...prev, [petId]: (prev[petId] ?? 0) + 1 }));
    setAnim("jumping");
    say(pick(pet.pet));
    burstHearts();
  }, [lastPet, petId, pet, say, burstHearts]);

  const doFeed = useCallback(() => {
    if (treats <= 0) {
      say(pick(pet.noTreats));
      return;
    }
    setTreats((t) => t - 1);
    setAff((prev) => ({ ...prev, [petId]: (prev[petId] ?? 0) + 3 }));
    setAnim("review");
    say(pick(pet.feed));
    burstHearts();
  }, [treats, pet, petId, say, burstHearts]);

  // greeting once
  useEffect(() => {
    if (!ready || greeted.current) return;
    greeted.current = true;
    const t = setTimeout(() => say(pet.greet, 4200), 900);
    return () => clearTimeout(t);
  }, [ready, pet.greet, say]);

  // route change reaction
  useEffect(() => {
    if (firstPath.current) {
      firstPath.current = false;
      return;
    }
    setAnim("waving");
    say(pet.page, 2600);
  }, [pathname, pet.page, say]);

  // welcome back
  useEffect(() => {
    const onVisible = () => {
      if (document.hidden) return;
      setAnim("jumping");
      const t = setTimeout(() => say("回来啦。", 2200), 200);
      setTimeout(() => clearTimeout(t), 2600);
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [say]);

  // idle life
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const loop = () => {
      timer = setTimeout(() => {
        if (document.hidden || panel || dragging) {
          loop();
          return;
        }
        const roll = Math.random();
        if (roll < 0.42) {
          setAnim("waving");
          say(pick(pet.idle), 3000);
        } else if (roll < 0.72) {
          const dir = Math.random() > 0.5 ? 1 : -1;
          setAnim(dir > 0 ? "running-right" : "running-left");
          setRight((prev) => clamp(prev - dir * (40 + Math.random() * 60), 8, Math.max(8, window.innerWidth - W - 8)));
        } else if (roll < 0.9) {
          setAnim("waiting");
        }
        timer = setTimeout(() => setAnim("idle"), 2200);
        loop();
      }, 24000 + Math.random() * 16000);
    };
    loop();
    return () => clearTimeout(timer);
  }, [panel, dragging, pet.idle]);

  // keep on screen after resize
  useEffect(() => {
    const onResize = () => {
      setRight((prev) => clamp(prev, 8, Math.max(8, window.innerWidth - W - 8)));
      setBottom((prev) => clamp(prev, 8, Math.max(8, window.innerHeight - H - 8)));
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (panel) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { x: e.clientX, y: e.clientY, right, bottom, moved: false };
    setDragging(true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (Math.abs(dx) + Math.abs(dy) > 5) d.moved = true;
    if (!d.moved) return;
    setRight(clamp(d.right - dx, 8, Math.max(8, window.innerWidth - W - 8)));
    setBottom(clamp(d.bottom - dy, 8, Math.max(8, window.innerHeight - H - 8)));
  };

  const onPointerUp = () => {
    const d = dragRef.current;
    dragRef.current = null;
    setDragging(false);
    if (d && !d.moved) doPet();
  };

  if (!ready) return null;

  if (hidden) {
    return (
      <button
        type="button"
        className={s.launcher}
        aria-label="召唤宠物"
        onDoubleClick={() => setHidden(false)}
        onClick={() => setHidden(false)}
        title="点我召唤小宠物"
      >
        🐾
      </button>
    );
  }

  const def = ANIM_DEF[anim];

  return (
    <div
      className={s.wrap}
      style={{
        right,
        bottom,
        transition: dragging ? "none" : "right 1.8s linear, bottom 1.8s linear",
      }}
    >
      {bubble && <div className={s.bubble}>{bubble}</div>}

      {hearts.map((h) => (
        <span key={h.id} className={s.heart} style={{ left: `${h.x}%` }}>
          ♥
        </span>
      ))}

      <div
        role="button"
        tabIndex={0}
        aria-label={`${name}，点一下摸摸`}
        className={s.sprite}
        style={{
          width: W,
          height: H,
          backgroundImage: `url(${BASE}/dsh-pet/${pet.file}/spritesheet.webp)`,
          backgroundSize: `${COLS * W}px ${pet.atlasRows * H}px`,
          backgroundPosition: `${-frame * W}px ${-def.row * H}px`,
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          dragRef.current = null;
          setDragging(false);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            doPet();
          }
        }}
      />

      <button type="button" className={s.pill} onClick={() => setPanel((p) => !p)}>
        {name} · {level.label}
      </button>

      {panel && (
        <div className={s.panel} onPointerDown={(e) => e.stopPropagation()}>
          <div className={s.head}>
            <span className={s.title}>{name}</span>
            <button type="button" className={s.close} onClick={() => setPanel(false)} aria-label="关闭">
              ×
            </button>
          </div>

          <div className={s.meta}>
            <span>{level.label}</span>
            <span>
              {points}
              {level.next ? ` / ${level.next}` : " · 满"}
            </span>
          </div>
          <div className={s.bar}>
            <div className={s.barInner} style={{ width: `${level.pct}%` }} />
          </div>

          <label className={s.field}>
            名字
            <input
              className={s.input}
              value={name}
              maxLength={12}
              onChange={(e) => setNames((prev) => ({ ...prev, [petId]: e.target.value }))}
            />
          </label>

          <div className={s.actions}>
            <button type="button" className={s.btn} onClick={doPet}>
              摸摸 +1
            </button>
            <button type="button" className={`${s.btn} ${s.primary}`} onClick={doFeed}>
              喂食 +3（{treats}）
            </button>
          </div>

          <div className={s.switchRow}>
            {PET_IDS.map((id) => (
              <button
                key={id}
                type="button"
                className={`${s.chip} ${id === petId ? s.chipActive : ""}`}
                onClick={() => {
                  setPetId(id);
                  setAnim("waving");
                }}
              >
                {PETS[id].name}
              </button>
            ))}
          </div>

          <button
            type="button"
            className={s.hide}
            onClick={() => {
              setHidden(true);
              setPanel(false);
            }}
          >
            藏起来（右下角 🐾 召回）
          </button>

          <div className={s.credit}>Sprite assets from @linxin666/dsh-pet</div>
        </div>
      )}
    </div>
  );
}
