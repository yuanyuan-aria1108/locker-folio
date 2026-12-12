/* 站点全部文案与作品数据 —— 与参考逐帧核对整理 */

export const SITE = {
  owner: 'AVA LI',
  tagline: "AVA LI — PORTFOLIO '26",
  year: '2026',
}

/* ── 出处与源码 ───────────────────────────────────────
 * 本站是对小红书博主 momo 的 Locker 个人网站的复刻练习：视觉创意归原作者，
 * 这条出处要一直挂在页面上（左下角 Credit 组件），不是只写在 README 里。
 * repoUrl 是开源仓库地址，换仓库时只改这一处。 */
export const CREDIT = {
  author: 'momo',
  platform: '小红书',
  originUrl:
    'https://www.xiaohongshu.com/discovery/item/6a852ae7000000002500b24e?xsec_token=ABxWdb99F51QhPGOvNNuLGxYSbTeGIKFnMDujjIeP1Kr8=',
  repoUrl: 'https://github.com/yuanyuan-aria1108/locker-folio',
}

/* ── 顶部导航 ─────────────────────────────────────────── */
export const NAV = [
  { id: 'about', label: 'ABOUT' },
  { id: 'skills', label: 'SKILLS' },
  { id: 'work', label: 'SELECTED WORK' },
  { id: 'contact', label: 'CONTACT' },
] as const

/* ── ABOUT：工牌 ─────────────────────────────────────── */
export const ABOUT = {
  cardNo: 'NO. 225',
  title: ['BASIC', 'INFORMATION'],
  titleCn: '个人简介',
  sub: 'PERSONAL PORTFOLIO ID CARD',
  fields: [
    { k: 'NAME / 姓名', v: '高雅' },
    { k: 'GENDER / 性别', v: '女' },
    { k: 'UNIVERSITY / 学校', v: '上海交通大学' },
    { k: 'MAJOR / 专业', v: '动物科学' },
    { k: 'CLASS OF / 毕业年份', v: '2029' },
    { k: 'FOCUS / 发展方向', v: '运营 · 内容创作 · 科研' },
    
  ],
  email: 'gaoyaaria@sjtu.edu.cn',
  phone: '17603869970',
  /**
   * 工牌照片：public/assets/about/portrait.webp（4:5，800×1000）+ 160/320/480 变体，
   * 换照片只需替换该文件并跑 `bun run assets:variants about`。
   */
  photo: { name: 'portrait', alt: '工牌照片：高雅的证件照' },
  stampTop: 'CERTIFIED',
  stampMid: '2026',
  stampRing: 'PERSONAL PORTFOLIO · 2026 ·',
  /** 右下角行李牌：上行红色小字、下行大字（内容留空会把牌子画成空条） */
  tagTop: 'SJTU',
  tagBody: '2029',
  footL: 'IN MY CREATIVE ERA',
  footR: 'PERSONAL DESIGN PORTFOLIO · 2026',
}

/* ── SKILLS：三张卡片 ─────────────────────────────────── */
export type SkillCard = {
  no: string
  kicker: string
  title: string
  desc: string
  rows: { k: string; v: string }[]
  bg: string
  fg: string
}

export const SKILLS: SkillCard[] = [
  {
    no: '01',
    kicker: '01 / CONTENT & VISUAL',
    title: '自媒体运营',
    desc: '以文字与视觉建立可被感知的传播链路。',
    rows: [
      { k: 'PLATFORM', v: '小红书/ 抖音/ 公众号' },
      { k: 'TOOLS', v: '剪映 / Canva/ 秀米' },
    ],
    bg: '#1b28d8',
    fg: '#ffffff',
  },
  {
    no: '02',
    kicker: '02 / PEOPLE & ORGANIZATION',
    title: '活动执行',
    desc: '在沟通协作与实践中让每一种想法发生。',
    rows: [
      { k: 'EXPERIENCE', v: '校学生会文体部 / 军训宣传工作组' },
      { k: 'SKILLS', v: '活动策划 / 现场协调 / 流程执行' },
    ],
    bg: '#c8f322',
    fg: '#12140f',
  },
  {
    no: '03',
    kicker: '03 / AI NATIVE',
    title: 'AI 应用',
    desc: '把AI工具融入研究、视觉表达与创意内容生产。',
    rows: [
      { k: 'IMAGE', v: '即梦 AI' },
      { k: 'PROGRAMMING', v: 'GitHub Copilot' },
      { k: 'RESEARCH', v: 'ChatGPT/ deepseek' },
    ],
    bg: '#ffffff',
    fg: '#14161a',
  },
]

/* ── SELECTED WORK：四个文件夹 ───────────────────────── */
export const FOLDERS = [
  {
    id: 'digital',
    en: ['DIGITAL'],
    cn: 'AI创作',
    bg: '#0b0b0d',
    fg: '#e0322a',
    cnFg: '#e0322a',
    x: -30,
    y: 12,
    rot: -6,
    z: 1,
  },
  {
    id: 'event',
    en: ['EVENT'],
    cn: '活动策划',
    bg: '#c8f322',
    fg: '#1b28d8',
    cnFg: '#1b28d8',
    x: 0,
    y: 0,
    rot: -7,
    z: 3,
  },
  {
    id: 'socialmedia',
    en: ['SOCIAL', 'MEDIA'],
    cn: '新媒体运营',
    bg: '#1b28d8',
    fg: '#c8f322',
    cnFg: '#ffffff',
    x: 30,
    y: -18,
    rot: 3,
    z: 2,
  },
  {
    id: 'scienceresearch',
    en: ['SCIENCE',  'RESEARCH'],
    cn: '科研探索',
    bg: '#f8f8f6',
    fg: '#14161a',
    cnFg: '#14161a',
    x: 22,
    y: 20,
    rot: 2,
    z: 2,
  },
] as const

/* ── EVENT ───────────────────────────────────────────────
 * EVENT 两页：01 活动策划（第 1 页，滑动的卡组）/ 02 志愿服务（第 2 页，杂志内页）。
 * 两页的每一项都是同一套字段：活动题目 + 一句话简介 + 1–3 张照片。
 * 改文案只动这两个数组，组件不用动；标题里的 `\n` 是硬换行（两页都认）。
 *
 * 照片都按「文件名主干」引用（如 `marathon1`），实际对应
 * public/assets/photo/marathon1-300.webp … 这套变体。新照片放进目录后，
 * 跑 `bash scripts/gen-image-variants.sh`（或 `bun run assets:variants`）生成变体，
 * 再在这里填主干名即可。
 */

/* 一件活动：编号 / 活动题目 / 一句话简介 / 照片。
 * 第 1 页的卡与第 2 页的内页共用这套字段，所以两边都能显示全三样。 */

/** 竖图落进横向照片槽时，居中裁掉的往往正是重点：指定从哪里对齐 */
export type ShotFocus = 'top' | 'center' | 'bottom'

/** 照片：写文件名主干最省事；要挪裁切重心时写成 `{ name, focus }` */
export type EventPhoto = string | { name: string; focus?: ShotFocus }

/**
 * 内页照片的排法：
 * - `columns`（默认）竖图/方图并排，几张就分几列，槽高 40%（三列时 30%）；
 * - `hero` 横图拼贴，第一张占满整行（16:9）、后两张各占半边（4:3）；
 * - `stack` 两张横图上下叠，各占整行，首行 16:9、次行 21:9，
 *   整块高度和 `hero` 相当，仍压在页脚一线。
 *   横图塞进竖格会被横着裁掉一半以上，所以横图整组换排法。
 */
export type ShotLayout = 'columns' | 'hero' | 'stack'

export type EventItem = {
  /** 序号，印在卡角与内页页眉 */
  no: string
  /** 活动题目 */
  title: string
  /** 一句话简介（内页放得下三行，卡片约两行：别写长段落） */
  desc: string
  /** 照片文件名主干，对应 `/assets/photo/<name>.webp`；1–3 张，内页最多并排三张 */
  photos: EventPhoto[]
  /** 内页照片排法，省略即 `columns`；卡组不读这个字段 */
  layout?: ShotLayout
}

/* EVENT › 01 PLANNED —— 一张卡 = 一件策划活动（第 1 页）。
 *
 * 卡宽 clamp(300px, 40vw, 520px)，左栏是题目 + 简介、右栏是照片：
 * 照片留空时画出虚线占位相框，方便先看版式。 */
export const EVENT_PLANS: EventItem[] = [
  {
    no: '01',
    title: '第十二届绿洲音乐节',
    desc: '我作为赞助商摊位学生工作人员，与赞助商方一同负责摊位活动的有序开展，共拉动1000＋人次的参与。',
    photos: ['oasis1', 'oasis2'],
  },
  {
    no: '02',
    title: '上海交通大学2026年毕业典礼',
    desc: '我作为毕业典礼控台工作人员，全程参与彩排与当天活动，确保主KV视频正常播放。',
    /* grad2 是竖幅长图（场馆穹顶→红袍毕业生→控台）：居中裁只剩中间一条，
       从底边对齐才能留下毕业生列队和控台 */
    photos: ['grad1', { name: 'grad2', focus: 'bottom' }],
  },
  {
    no: '03',
    /* 硬换行：11 个字在卡面左栏（约 110–190px）会被平衡成「“榜样的力 / 量”颁奖典礼」，
       从引号后断开才读得顺 */
    title: '“榜样的力量”\n颁奖典礼',
    desc: '我作为颁奖典礼的控台工作人员，负责主KV内容的切换与播放，确保典礼顺利进行。',
    photos: ['honor1', 'honor2'],
  },
]

/* EVENT › 02 VOLUNTEER —— 一页 = 一次志愿活动（第 2 页的翻页册）。
 *
 * 两页一张纸：成对填最好看，奇数个时最后一张纸的右页会留白。
 * 内页版心只有 220–330px 宽，竖图并排（槽高 30–40%，最多三列）；
 * 横图整组写 `layout`：三张走 `hero`「一大两小」，两张走 `stack` 上下叠。 */
export const VOLUNTEER: EventItem[] = [
  { no: '01', title: '第三十届上海马拉松', desc: '作为补给站志愿者，我们为参赛选手持续供应1.5w＋杯饮用水。', photos: ['marathon1', 'marathon2'] },
  { no: '02', title: '上海交通大学\n130周年校庆', desc: '作为校庆活动的志愿者，我参与了会场物料的摆放、面向校友接待等工作。', photos: ['anniv1', 'anniv2', 'anniv3'] },
  {
    no: '03',
    /* 硬换行：版心只有 220–330px，不写 \n 的话会断成「2026年“筑 / 梦”宣讲活动」 */
    title: '2026年\n“筑梦”宣讲活动',
    desc: '回到母校，我与宣讲团成员一起完成20＋场宣讲，耐心解答学弟学妹们生活、学习中遇到的难题。',
    layout: 'hero',
    photos: ['dream1', 'dream2', 'dream3'],
  },
  {
    no: '04',
    title: '第十届高百接力赛',
    desc: '作为赛道志愿者，我与同伴及安保，一同维护赛道秩序，保障比赛顺利进行。',
    layout: 'stack',
    photos: ['relay1', 'relay2'],
  },
  {
    no: '05',
    title: '第十一届校史演讲大赛',
    desc: '我在此次决赛中，主要负责核对上场选手顺序、分发号码牌。',
    /* speech2 是 9:16 竖截屏，横幅在上半部：从顶边对齐才留得住大屏标题 */
    photos: ['speech1', { name: 'speech2', focus: 'top' }],
  },
]

/* ── SOCIAL MEDIA ──────────────────────────────────────
 * 03 新媒体：先看到一块模拟屏幕，屏幕上是三个平台图标；
 * 点开任一图标 → 两张横版卡片从屏幕里弹出来，左右并排：
 *   左卡 · 两张图在左、约 100 字的叙述在右
 *   右卡 · 自动向上循环滚动的瀑布流
 * 小红书 / 微信各一套，抖音两套 —— 多套的平台用滚轮 / 方向键换套。
 * （点 BACK 或按 Esc 回到屏幕。）
 *
 * 图片名默认对应 `/assets/photo/<name>.webp`（300/600/900 变体）；
 * 想借用海报 / 内页 / 封面的现成素材，写成 `'posters/yexing'` 这样带目录前缀的
 * 形式即可，前缀取 photo / posters / mag / cover / social 之一。名字留空串会画占位相框。
 */
export type SocialPlatformId = 'douyin' | 'red' | 'wechat'

/** 一套设计：左卡的两张图 + 一段叙述，右卡的一列瀑布流 */
export type SocialSet = {
  /** 期号 / 栏目名：左卡顶部那行小字，也是换套时最容易被认出的标识 */
  kicker: string
  /** 左卡标题 */
  title: string
  /** 左卡正文，约 100 字 */
  intro: string
  /** 左卡的图（图片在左，文字在右）；给几张就排几张，单张时独占整个图列 */
  brief: string[]
  /**
   * 左卡每张图的构图（宽 / 高），与 `brief` 一一对应，省略则用默认的横构图 [1.42, 1.08]。
   * 放截图时给接近 1 的值，图才不会被拉成横向的窄条。
   */
  briefRatios?: number[]
  /**
   * 左卡图的裁切方式：照片用 `cover`（默认，铺满格子）；
   * 截图用 `contain`，宁可留一点底色，也不把界面元素裁掉；
   * 又长又窄的整页截图用 `cover-top` —— 铺满卡宽、从顶部开始裁，
   * 界面头部与关键数字留在画面里，剩下的交给右卡那条滚动 feed。
   */
  briefFit?: 'cover' | 'contain' | 'cover-top'
  /**
   * 左卡图的排法：默认 `column` 上下排（按构图分高）；
   * `row` 并排 —— 竖长的手机截图上下排时只能各露半截，并排才看得全，
   * 配合 `briefFit: 'contain'` 每张都完整落在卡里。
   */
  briefLayout?: 'column' | 'row'
  /**
   * 图上文下（`true`）：截图在卡面上半部铺满整卡宽，标题与叙述压在下半部。
   * 图片当主视觉时才开 —— 同样 100 字叙述占满整个卡宽，行数少一半，
   * 腾出来的高度全给图；左右分栏时横截图只有约 258px 宽。
   */
  briefStack?: boolean
  /**
   * 右卡瀑布流的图，顺序就是落位顺序（往各列里依次填）。
   * 张数不限：多于 8 张也照排，格子不够时会自动循环滚动。
   */
  wall: string[]
  /**
   * 右卡每张图的构图（宽 / 高），省略则按内置表轮转。
   * 放带标题条的笔记封面时给真实比例，标题才不会被裁掉，高低错落也更像真瀑布流。
   */
  wallRatios?: number[]
  /**
   * 右卡固定几列，省略则按卡宽自适应（宽 3 列 / 窄 2 列）。
   * 只放一张长截图时给 1：图独占整条右卡，像一条 feed 那样慢慢往上滚。
   */
  wallCols?: number
  /**
   * 右卡只有一列、图又是同一张长截图竖切成的几段时给 `true`：
   * 段与段之间不留缝、不留圆角、悬停也不放大，整列读起来仍是一整页。
   * （对应 CSS 里 `.sm__wall[data-join='1']` 那段样式。）
   */
  wallJoin?: boolean
  /** 滚动速度倍数（默认 1）：整页长截图滚太快看不清字时调慢 */
  wallSpeed?: number
}

export type SocialPlatform = {
  id: SocialPlatformId
  /** 图标下方的中文名 */
  cn: string
  /** 英文名：图标下的副标，也是没填 handle 时的账号名 */
  en: string
  /** 图标底色（抖音黑 / 小红书红 / 微信绿，按全站色板收敛过饱和） */
  brand: string
  /** 平台账号名，可留空；留空时卡片底部显示英文名 */
  handle: string
  /** 至少一套；小红书 / 微信一套即可，抖音两套，用滚轮 / 方向键切换 */
  sets: SocialSet[]
}

export const SOCIAL_PLATFORMS: SocialPlatform[] = [
  {
    id: 'douyin',
    cn: '抖音',
    en: 'DOUYIN',
    brand: '#14161a',
    handle: '',
    sets: [
      {
        kicker: 'SET 01 · DAILY SHORTS',
        title: 'CAMPUS COMMUNICATION',
        intro:
          '围绕校园活动与生活场景进行短视频创作，通过具有记忆点的标题表达与现场画面呈现，制作具有校园特色和话题性的短视频内容。\n单条毕业纪念视频14.2万播放、1243次点赞、2666次分享、119次收藏，评论区有350＋条同学的回忆与吐槽。',
        /* 左卡只放作品数据截图（1080×2284）：单张截图独占整个图列，contain 完整显示 */
        brief: ['social/dou-stats'],
        briefRatios: [0.4729],
        briefFit: 'contain',
        /* 右卡：整张主页截图当一条 feed，只排一列，慢慢往上滚 —— 一眼看不完，自己往下走 */
        wall: ['social/dou-grid'],
        wallRatios: [0.2356],
        wallCols: 1,
      },
      {
        kicker: 'SET 02 · LIVE CUT',
        title: 'FANDOM CONTENT',
        intro:
          '围绕王源及鸟巢相关兴趣话题进行短视频创作，结合粉丝群体的兴趣关注点，通过对话式文案与视频画面组织，打造具有互动感的内容表达。\n单条王源鸟巢演唱会视频收获3.8万次播放、1553次点赞、83条评论、177次分享、14次收藏。',
        /* 左卡放作品数据详情页（1080×1612）：单张截图独占整个图列，contain 完整显示 */
        brief: ['social/dou2-stats'],
        briefRatios: [0.67],
        briefFit: 'contain',
        /*
         * 右卡：主页作品瀑布流从上到下竖切成的四段（1080×1269），
         * 排一列、段间不留缝（wallJoin），整列读起来就是一条完整的页面向下滑。
         */
        wall: ['social/dou2-w01', 'social/dou2-w02', 'social/dou2-w03', 'social/dou2-w04'],
        wallRatios: [0.8511, 0.8511, 0.8511, 0.8511],
        wallCols: 1,
        wallJoin: true,
      },
    ],
  },
  {
    id: 'red',
    cn: '小红书',
    en: 'RED',
    brand: '#e0322a',
    handle: '',
    sets: [
      {
        kicker: 'SET 01 · NOTES',
        title: 'CAMPUS STORYTELLING',
        intro:
          '围绕校园生活、人物故事进行内容创作，通过主题策划、文字表达与视觉设计，将校园相关内容转化为具有传播吸引力的作品。\n单篇《从交大走出的她们》浏览8.4w＋、赞1.41w、175条评论、409次收藏、376次分享。',
        /* 左卡放的是笔记截图与后台数据长图：两张都是 1080×1146 / 1080×1152，按真实构图分高 */
        brief: ['social/red-note', 'social/red-stats'],
        briefRatios: [0.94, 0.94],
        briefFit: 'contain',
        /* 右卡：11 张笔记封面，会向上自动循环滚动 */
        wall: [
          'social/red-w01',
          'social/red-w02',
          'social/red-w03',
          'social/red-w04',
          'social/red-w05',
          'social/red-w06',
          'social/red-w07',
          'social/red-w08',
          'social/red-w09',
          'social/red-w10',
          'social/red-w11',
        ],
        /*
         * 11 张封面的真实宽高比（源图 542–551 宽）。封面底部带标题条，
         * 按原比例出格才不裁字；横竖不齐也正是小红书 feed 的样子。
         */
        wallRatios: [0.64, 0.678, 0.693, 0.97, 0.702, 0.635, 0.639, 0.64, 0.691, 0.68, 1.107],
      },
    ],
  },
  {
    id: 'wechat',
    cn: '微信',
    en: 'WECHAT',
    brand: '#0aa86b',
    handle: '',
    sets: [
      {
        kicker: 'SET 01 · OFFICIAL',
        title: '微信 · 公众号',
        intro:
          '参与学校军训团营部公众号运营，围绕军训生活进行创作，通过图文排版与内容策划，打造具有视觉吸引力的公众号内容。\n我独立策划并运营“人物专访”栏目，两周内共撰写9篇文稿，参与审核连队文稿30余篇。',
        /*
         * 左卡放公众号主页的资料卡截图（1080×550，存成 social/wechat-profile）：
         * 用 contain 完整显示 —— 头像、营名、数据一个都不能裁；
         * 截图底色是纯白，和卡面 #fffdf8 差不出边界，contain 的留白不会露出方块。
         */
        brief: ['social/wechat-profile'],
        briefRatios: [1080 / 550],
        briefFit: 'contain',
        /* 截图当主视觉：铺在卡面上半部、文字在下，图能到整卡宽（约 465px） */
        briefStack: true,
        /*
         * 右卡：9 张已发布的公众号文章卡（667×422 一类的原文截图）。
         * 按真实构图出格，卡里的标题与摘要才不被裁掉；排两列 —— 三列时每格只剩约 150px 宽，
         * 标题那行字会糊成一条灰，两列约 230px 才读得出来。
         * 不设 `wallSpeed`，滚动速度与抖音 SET 02 一致（基准 30px/秒）。
         */
        wall: [
          'social/wechat-w01',
          'social/wechat-w02',
          'social/wechat-w03',
          'social/wechat-w04',
          'social/wechat-w05',
          'social/wechat-w06',
          'social/wechat-w07',
          'social/wechat-w08',
          'social/wechat-w09',
        ],
        wallRatios: [1.5806, 1.9352, 1.5785, 1.5576, 1.6108, 1.6578, 1.8994, 1.8533, 1.6475],
        wallCols: 2,
      },
    ],
  },
]

/* ── DIGITAL ─────────────────────────────────────────── */
/* 封面统一 1400×788（16:9）webp + 480/640/960 变体，对应 scripts/gen-image-variants.sh 的 cover 档。
   02 原来引用 'AI视频'（中文文件名，且文件从未入库，一直 404），改成 ASCII 的 ai-pv。 */
export const DIGITALS = [
  {
    no: '01',
    en: 'ECO / WEB GAME',
    cn: '海洋生态模拟经营游戏',
    desc: 'AI辅助编程（Vibe Coding）搭建交互网页，将生态知识转化为经营玩法。',
    cover: 'game',
    href: 'https://shiny-dragon-ae0e1a.netlify.app',
  },
  {
    no: '02',
    en: 'SCIENCE PV',
    cn: 'AI科普系列宣传短片',
    desc: '结合NSR检测与心理健康主题，探索AIGC科普内容生产流程。',
    cover: 'ai-pv',
    href: 'https://weixin.qq.com/sph/AIF1BottIW',
  },
]

/* ── SCIENCE RESEARCH ────────────────────────────────── */
/* 面板上原来那颗 OPEN PROJECT 出口按钮已去掉（三个项目都没有可公开的正式地址），
   所以这里不再有 href 字段，别再加回来。
   封面统一 1400×892 —— 跟 .sr__spin 的 16 / 10.2 完全同比例，预裁好之后
   CSS 的 object-fit: cover 不会再动一刀（源图见 public/assets/cover/sr-*.webp）。
   glow 是每张封面的主色，用来喂 .sr__glow 的背景光晕，取各自封面主色的高亮版：
   掺了白的浅色（#f6e9c8 这类）铺在 --paper #f8f7fa 上几乎没有色差，看不出光晕。 */
export const WEBSITES = [
  {
    no: '01',
    slug: '学术海报',
    title: ['ACADEMIC', 'POSTER'],
    kicker: 'SCIENCE · 研究成果',
    desc: '以海报形式呈现科研成果，兼顾学术性与视觉吸引力。',
    cover: 'sr-poster',
    glow: '#b9d2e4', // 海报标题栏的深靛蓝
  },
  {
    no: '02',
    slug: '已获奖项',
    title: ['AWARD', 'WINNING'],
    kicker: 'SCIENCE · 研究成果',
    desc: '参与蝙蝠干扰素-β转录调控及抗病毒机制研究，团队科研成果获上海交通大学生命科学竞赛二等奖。',
    cover: 'sr-award',
    glow: '#f2b3b3', // 荣誉证书的正红
  },
  {
    no: '03',
    slug: '在投论文',
    title: ['PAPER', 'SUBMISSION'],
    kicker: 'SCIENCE · 研究成果',
    desc: '一篇关于动物营养的论文正在投稿中。',
    cover: 'sr-paper',
    glow: '#cfe3b4', // Overleaf 编辑器的草绿
  },
]

/* ── CONTACT：软木板便签 ─────────────────────────────── */
export const NOTE_COLORS = ['#cfe0c3', '#f0e6a8', '#e8b7b7', '#a9c9dd', '#e5cfe0', '#d8cdb8']

export const SEED_NOTES = [
  { id: 's1', text: '', color: '#cfe0c3', x: 14, y: 42, rot: -2 },
  { id: 's2', text: '', color: '#f0e6a8', x: 70, y: 12, rot: 3 },
  { id: 's3', text: '', color: '#e8b7b7', x: 80, y: 33, rot: -3 },
]
