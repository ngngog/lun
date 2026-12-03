// siteConfig.ts - 全站配置中心

// GitHub Pages 项目页部署在 /lun 下，public 里的静态资源要带前缀
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "/lun";
const asset = (path: string) =>
  /^(https?:|data:)/.test(path) ? path : `${BASE_PATH}${path}`;

export const siteConfig = {
  // 网站标题与博主信息
  title: "lun",
  url: "https://ngngog.github.io/lun",
  authorName: "ngngog",
  bio: "在雾里看代码，也在雾里看风景。(◕‿◕)",

  // 头像设置
  avatarUrl: asset("/images/hong.jpg"),

  // 背景设置
  useGradient: false,
  themeColors: ["#a18cd1", "#fbc2eb", "#a1c4fd", "#c2e9fb"],
  bgImages: [
    "/images/1.webp",
    "/images/42.webp",
    "/images/20.webp",
    "/images/36.webp",
    "/images/39.webp",
    "/images/41.webp",
  ].map(asset),

  // 默认封面图
  defaultPostCover: asset("/images/42.webp"),

  // 照片墙预览图
  photoWallImage: asset("/images/1.webp"),

  // 云音乐配置（网易云音乐）
  // 静态版没有服务端代理，留空则不自动拉歌单
  cloudMusicPlaylistId: "",
  cloudMusicIds: [],

  // 后端 API 地址（静态版恒为空，数据来自构建期）
  apiBaseUrl: "",

  // 社交链接
  social: {
    github: "https://github.com/ngngog/lun",
    gitee: "",
    google: "",
    email: "",
    qq: "",
    wechat: "",
  },

  // 站点信息
  buildDate: "2026-05-07T12:00:00",
  footerBadges: [
    { name: "Next.js 16", color: "text-sky-500" },
    { name: "React 19", color: "text-cyan-400" },
    { name: "Tailwind 4", color: "text-teal-400" },
  ],
  icpConfig: {
    name: "",
    link: "",
  },
  moeIcpConfig: {
    name: "",
    link: "",
  },

  // 分类标题
  chatterTitle: "留言",
  chatterDescription: "生活、技术、随想的碎片记录",
};
