// 官方 dsh-pet 全部 115 段动画清单（素材来自 github.com/PC2005-cloud/dsh-pet）
// 生成脚本：按官方 config.jsonc 的动作分类整理；每个文件只出现一次。

export interface ClipCategory {
  id: string;
  label: string;
  clips: string[];
}

export const CLIP_CATEGORIES: ClipCategory[] = [
  {
    id: "basic",
    label: "基础 / 待机",
    clips: ["待机呼吸休闲", "东张西望"],
  },
  {
    id: "click",
    label: "点击回应",
    clips: ["点击回应-开心跃动", "点击回应-害羞惊讶", "点击回应-傲娇生气", "点击回应-挠痒咯咯笑", "点击回应-元气挥手"],
  },
  {
    id: "drag",
    label: "拖拽 / 碰撞",
    clips: ["被鼠标拖拽悬空反馈", "碰撞回应-眩晕扶额"],
  },
  {
    id: "move",
    label: "移动",
    clips: ["螃蟹走路", "原地漂浮踏步", "原地左转奔跑", "开心小跑", "侧身急躁跑"],
  },
  {
    id: "small",
    label: "小动作",
    clips: ["悠闲哼歌", "超大伸懒腰", "原地敲击桌面互动", "原地重力下蹲压缩", "哈欠连天", "原地小憩沉眠", "女仆屈膝礼仪", "被吓一跳", "小幅度原地360度旋转展示", "偷吃零食被抓住", "用鲸鱼尾巴拍打地面", "打瞌睡被惊醒", "照镜子", "整体换装试色", "轻快记录", "写代码", "摇扇纳凉", "晨间刷牙"],
  },
  {
    id: "play",
    label: "玩耍",
    clips: ["原地专心玩魔方", "原地蹲下玩玩具汽车", "鲸鱼吐泡泡特效", "原地跳跃抓碎头顶物品", "玩游戏气急败坏", "玩水枪", "小提琴演奏", "蓝鲸现世", "优雅女仆舞", "轻快摇摆舞", "可爱宅舞", "吹气球", "动物环绕", "放风筝", "拆礼物", "变鸽子", "扑克魔术", "抽陀螺", "吹笛子", "蝴蝶蜜蜂环绕头顶开花", "撸猫", "凭空生花", "骑木马", "三球抛接", "踢毽子", "下五子棋", "荡秋千"],
  },
  {
    id: "food",
    label: "吃什么",
    clips: ["吃白饭", "大口吃零食", "吃Token", "吃早餐", "吃午餐", "吃晚餐", "吃冰淇淋融化", "吃大闸蟹", "吃糖葫芦", "吃长寿面", "吃西瓜", "涮火锅", "期待开饭", "吃饭·碗饭", "吃饭团"],
  },
  {
    id: "season",
    label: "时节",
    clips: ["被落叶淹没", "中秋赏月吃月饼", "堆雪人", "放烟花", "吃粽子", "吃年糕", "吃青团", "吃腊八粥", "吃重阳糕", "收红包", "写福字", "穿针乞巧", "舞狮头", "讨糖南瓜灯", "插茱萸赏菊", "放河灯", "萌化小幽灵", "装点圣诞树", "放孔明灯", "吃汤圆", "吃饺子"],
  },
  {
    id: "text",
    label: "文字",
    clips: ["是啊，吃什么", "深度思考碎碎念"],
  },
  {
    id: "sleep",
    label: "睡觉",
    clips: ["睡觉-开始", "睡觉-循环", "睡觉-起来"],
  },
  {
    id: "whisper",
    label: "碎碎念",
    clips: ["碎碎念-擦桌碎碎念", "碎碎念-发呆碎碎念", "碎碎念-对屏碎碎念"],
  },
  {
    id: "balance",
    label: "余额（点播）",
    clips: ["余额-钱袋满溢", "余额-金袋叮当", "余额-钱袋如常", "余额-数金皱眉", "余额-袋空如洗", "余额-分文不剩"],
  },
  {
    id: "work",
    label: "工作状态（点播）",
    clips: ["工作状态-思考冒泡", "工作状态-忙碌点按", "工作状态-清点归档", "工作状态-原地踱步张望", "工作状态-雀跃庆祝", "工作状态-垂头叹气冒汗"],
  },
];

export const ALL_CLIPS = CLIP_CATEGORIES.flatMap((category) => category.clips);

export const IDLE_CLIP = "待机呼吸休闲";
export const TURN_CLIP = "东张西望";
export const DRAG_CLIP = "被鼠标拖拽悬空反馈";
export const IMPACT_CLIP = "碰撞回应-眩晕扶额";
export const CLICK_CLIPS = CLIP_CATEGORIES.find((c) => c.id === "click")!.clips;
export const WHISPER_CLIPS = CLIP_CATEGORIES.find((c) => c.id === "whisper")!.clips;
export const RANDOM_CLIPS = CLIP_CATEGORIES
  .filter((c) => ["small", "play", "food", "season"].includes(c.id))
  .flatMap((c) => c.clips);
export const SLEEP_START_CLIP = "睡觉-开始";
export const SLEEP_LOOP_CLIP = "睡觉-循环";
export const SLEEP_END_CLIP = "睡觉-起来";
