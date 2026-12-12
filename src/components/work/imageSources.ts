/**
 * 作品图 / 工牌照片的响应式源。
 *
 * 原图宽 1000–1400px，而各栏目真实显示宽度只有 100–530 CSS px。
 * `scripts/gen-image-variants.sh` 按 1x / 2x 生成了两档变体，这里统一拼 srcset，
 * 让浏览器按显示尺寸和 DPR 取最小的一张 —— 直接决定 RGBA 解码占用的内存。
 *
 * `about` 不是作品图，是 ABOUT 工牌上的证件照（显示宽只有 158px），
 * 但它同样需要 1x / 2x / 3x 三档，放在同一张表里省得再写一套拼装逻辑。
 */

import type { EventPhoto } from '../../data/content'
import { assetUrl } from '../../experience/assetUrl'

/** 活动照片条目 → 文件名主干 + 裁切重心；字符串写法是最常见的，这里统一成对象 */
export function photoOf(entry: EventPhoto) {
  return typeof entry === 'string' ? { name: entry, focus: undefined } : entry
}

/** 各栏目原图的像素宽 */
const FULL_W = {
  photo: 1400,
  posters: 1000,
  /** 旧杂志样刊目录：EVENT 改版后两页都取 photo/，这里只留给素材脚本按目录生成变体 */
  mag: 1049,
  cover: 1400,
  /**
   * 小红书截图：入库时统一缩到 1080。
   * 右卡瀑布流那 11 张笔记封面源图只有 542–551 宽（聊天里的原始尺寸），
   * 这里声明 1080 只是给 srcset 一个上限，浏览器按 `sizes` 实际会取 300 / 480 那两档。
   */
  social: 1080,
  /** ABOUT 工牌证件照：落库时统一收到 800 宽（4:5，800×1000） */
  about: 800,
} as const

/** 与生成脚本保持一致的变体宽度 */
const VARIANTS: Record<keyof typeof FULL_W, number[]> = {
  /** 活动照片：EVENT 两页（第 1 页的卡、第 2 页的内页）都取这一套 300/600/900 */
  photo: [300, 600, 900],
  /** 海报页已移除，但目录与变体仍在 WorkAssetDir 里：素材脚本按目录批量生成 */
  posters: [400, 700],
  mag: [420, 760],
  cover: [480, 640, 960],
  /** 左卡截图显示宽约 165–175px、右卡瀑布流格子约 100px：300 给格子、480 给左卡，都够 2x */
  social: [300, 480],
  /** ABOUT 工牌照片：卡面 158px，三档覆盖 1x / 2x / 3x */
  about: [160, 320, 480],
}

export type WorkAssetDir = keyof typeof FULL_W

/** 各栏目的 `sizes`：按实际 CSS 宽度书写，写错会让浏览器取过大的图 */
export const SIZES = {
  /**
   * 新媒体左卡的图片列：卡宽 min(1020px, 88vw) 的一半，
   * 再乘上图列占卡内宽约 42%，宽屏约 190px；窄屏卡片改上下排、占卡宽一半。
   */
  smBrief: '(max-width: 980px) 38vw, min(15vw, 200px)',
  /**
   * 左卡两图并排时（`briefLayout: 'row'`）每张只占图列的一半：
   * 桌面约 105px、窄屏约 19vw —— 按这个写才会取 300 那档，而不是白白多下 480。
   */
  smBriefPair: '(max-width: 980px) 19vw, min(7.5vw, 105px)',
  /**
   * 左卡只有一张图时（抖音那两张作品数据长图）：图列按 `[data-count='1']`
   * 放宽到 1.25fr，桌面约 247–258px、窄屏约一半卡宽 —— 不写大一档的话浏览器会取 300 的图，
   * 247px 显示时等于放大 1.24 倍，截图里的字号立刻发糊。
   */
  smBriefSolo: '(max-width: 980px) 44vw, min(19vw, 258px)',
  /**
   * 左卡改成图上文下时（`briefStack`，微信的资料卡），图占满整个卡内宽：
   * 桌面约 465px、手机约 320px —— 和右卡单列 feed 同一个几何尺寸，不换档会糊。
   */
  smBriefWide: '(max-width: 980px) 84vw, min(42vw, 465px)',
  /**
   * 新媒体右卡的瀑布流格子：卡内宽约 clamp(240px, 42vw, 470px) 按 4/3/2 列均分，
   * 宽屏约 100px，窄屏两列约 190px。保留 vw 项，免得 DPR3 手机上回落到原图。
   */
  smWall: '(max-width: 980px) 20vw, min(8vw, 110px)',
  /**
   * 右卡只排两列时（微信那 9 张文章卡）：每列约 230px、手机约 157px。
   * 和 `smWall` 差着一倍多，用同一份声明会让浏览器只取 300 那档、230px 显示时发糊。
   */
  smWallPair: '(max-width: 980px) 40vw, min(20vw, 230px)',
  /**
   * 右卡只排一列时（整张长截图当一条 feed 滚）：格子占满卡内宽，
   * 桌面约 465px、手机约 320px —— 比三列时宽三倍多，不换档会糊；长截图源图 800 宽。
   */
  smWallFull: '(max-width: 980px) 84vw, min(42vw, 465px)',
  /** 活动册内页（EVENT › 02 志愿服务）的照片槽 = 单页宽 − 内边距；
      单页 = min(35vh, 24vw, 330px)，窄屏 86vw / 2。 */
  eventPage: '(max-width: 820px) 43vw, min(35vh, 24vw, 330px)',
  /** 内页并排两张时每张只占半页宽，不换档浏览器会取大一倍的图 */
  eventPagePair: '(max-width: 820px) 22vw, min(17vh, 12vw, 165px)',
  /** 内页并排三张（每张约 1/3 页宽，而照片槽也压低到 30%） */
  eventPageTri: '(max-width: 820px) 15vw, min(12vh, 8vw, 110px)',
  /**
   * 活动卡组（EVENT › 01 活动策划）的照片列 = 卡宽 clamp(300px, 40vw, 520px)
   * 的右栏（约 55%），三图时最窄的那张只有它的一半；窄屏卡片改单列，照片占整卡宽。
   */
  eventCard: '(max-width: 820px) 86vw, (min-width: 1300px) 260px, 20vw',
  /** DIGITAL 封面 = 内容区（≤1210px，两侧留白）减去 36% 的文字列和间距，窄屏整行 */
  digital: '(max-width: 780px) 92vw, (min-width: 1310px) 660px, 54vw',
  /** 科研轮播卡 clamp(280px, 40vw, 532px) */
  scienceresearch: '(max-width: 700px) 280px, (min-width: 1330px) 532px, 40vw',
  /**
   * ABOUT 工牌照片：卡宽 min(92vw, 890px)，照片列 `minmax(96px, 20.5%)`，
   * 图片本身还有 158px 上限 —— 三个拐点分别落在 509px / 838px 视口宽。
   */
  aboutPortrait: '(max-width: 509px) 96px, (max-width: 838px) 19vw, 158px',
} as const

/** 返回可直接展开到 `<img>` 上的 src / srcSet */
export function workImage(dir: WorkAssetDir, name: string) {
  // 加部署基路径：清单里是站点根路径，这里要变成真实可请求的地址
  const base = assetUrl(`/assets/${dir}/${name}`)
  const widths = VARIANTS[dir]
  const srcSet = [
    ...widths.map((w) => `${base}-${w}.webp ${w}w`),
    `${base}.webp ${FULL_W[dir]}w`,
  ].join(', ')
  // 不支持 srcset 时退回最大的一档变体，而不是原图
  return { src: `${base}-${widths[widths.length - 1]}.webp`, srcSet }
}

/**
 * 关闭大型作品页时主动断开图片引用。
 *
 * React 卸载节点本身就会释放解码位图，但栏目里可能有正在飞行中的请求和
 * 尚未解码完的大图；先清空 src/srcset 能让浏览器立刻放弃它们，
 * 也顺手回收由本页创建的对象 URL。
 */
export function releaseImages(root: HTMLElement | null) {
  if (!root) return
  // 推到微任务里再动手：只有节点真的脱离文档才断引用，
  // 这样 StrictMode 开发期的“模拟卸载”不会把还在用的图清空。
  queueMicrotask(() => {
    if (root.isConnected) return
    for (const img of root.querySelectorAll('img')) {
      if (img.currentSrc.startsWith('blob:')) URL.revokeObjectURL(img.currentSrc)
      img.removeAttribute('srcset')
      img.removeAttribute('sizes')
      img.removeAttribute('src')
    }
  })
}
