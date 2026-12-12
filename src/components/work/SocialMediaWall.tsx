import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react'
import {
  SOCIAL_PLATFORMS,
  type SocialPlatform,
  type SocialPlatformId,
  type SocialSet,
} from '../../data/content'
import BackToFolders from './BackToFolders'
import { releaseImages, SIZES, workImage, type WorkAssetDir } from './imageSources'
import './socialmedia.css'

/**
 * 瀑布流格子的形状，按序号轮转。
 *
 * 值就是 CSS `aspect-ratio`，即「宽 / 高」：0.75 = 竖构图 3:4。
 * 只有没给 `set.wallRatios` 时才用这张表 —— 那时图片按格子裁切，形状先定死，
 * 图片解码完不会把整列顶下去，换套时版面也不会跳。
 */
const WALL_RATIOS = [0.78, 1, 0.72, 1.26, 0.86, 0.66, 1, 0.8]

/** 瀑布流自动滚动的速度（CSS 像素 / 秒）：各列按自己的高度换算时长，快慢才一致 */
const WALL_SPEED = 30

/** 左卡两图的形状：默认都取横构图，和右栏文字并排时不会把卡面拉高；单套可用 briefRatios 覆盖 */
const BRIEF_RATIOS: [number, number] = [1.42, 1.08]

/** 滚轮换套的冷却：一次手势只翻一套，触控板的惯性不会被读成连翻 */
const WHEEL_LOCK_MS = 460

/** 退回主屏的收起动画时长（与 CSS 里的 smSheetOut 对齐，播完才卸载卡片） */
const SHEET_OUT_MS = 240

/**
 * 瀑布流列数：卡宽 ≥520 四列，≥240 三列，再窄两列。
 * 卡片内宽常年在 300–490 之间，所以桌面 / 手机都是三列 —— 和小红书的九宫格一致，
 * 每列能分到 3–4 张封面，循环时不会一眼看出重复。
 */
const WALL_COLS: readonly (readonly [number, number])[] = [
  [520, 4],
  [240, 3],
  [0, 2],
]

/** 图片引用支持的目录：不带前缀的走 photo */
const DIRS: readonly WorkAssetDir[] = ['photo', 'posters', 'mag', 'cover', 'social']

type Tile = { key: string; ref: string; ratio: number; no: number }

/** 卡片这一轮入场的来源：从手机屏幕弹出 / 往下一套 / 回上一套 / 正在收起 */
type From = 'phone' | 'next' | 'prev' | 'out'

/**
 * 图片引用 → 可直接展开到 `<img>` 上的 src / srcSet。
 *
 * `'p1'` 走 photo 目录（常规情况）；`'posters/yexing'` 这种带前缀的用前缀那层目录，
 * 方便把海报、内页的现成素材借进同一套版式。前缀不认识就当 photo 目录下的文件。
 */
function shotImage(ref: string) {
  const cut = ref.indexOf('/')
  if (cut < 0) return workImage('photo', ref)
  const dir = ref.slice(0, cut) as WorkAssetDir
  if (!DIRS.includes(dir)) return workImage('photo', ref)
  return workImage(dir, ref.slice(cut + 1))
}

/**
 * 一张作品图。图片名留空、或文件还没放进 `public/assets` 时退回占位相框 ——
 * 栏目内容常在 `content.ts` 里手改，缺图不该在版面上露出破图。
 */
function Shot({
  name,
  alt,
  sizes,
  label,
}: {
  name: string
  alt: string
  sizes: string
  label: string
}) {
  const [failed, setFailed] = useState(false)
  if (!name || failed) {
    return (
      <span className="sm__ph" aria-hidden>
        {label}
      </span>
    )
  }
  return (
    <img
      {...shotImage(name)}
      sizes={sizes}
      alt={alt}
      loading="lazy"
      decoding="async"
      draggable={false}
      onError={() => setFailed(true)}
    />
  )
}

/** 一套设计 → 右卡瀑布流的格子表；`ref` 为空串是占位相框 */
function wallTiles(set: SocialSet): Tile[] {
  return set.wall.map((ref, i) => ({
    key: `w${i}`,
    ref,
    ratio: set.wallRatios?.[i] ?? WALL_RATIOS[i % WALL_RATIOS.length],
    no: i + 1,
  }))
}

/**
 * 瀑布流分列：每张图落到「当前最矮的一列」。
 *
 * 列宽相同，所以高度直接用 1 / ratio 的比例累计就够，不必换算像素；
 * 阈值上留了点容差，避免两列高度几乎相等时来回抖。
 */
function split(tiles: Tile[], cols: number): Tile[][] {
  const height = new Array<number>(cols).fill(0)
  const out: Tile[][] = Array.from({ length: cols }, () => [])
  for (const tile of tiles) {
    let pick = 0
    for (let i = 1; i < cols; i++) if (height[i] < height[pick] - 1e-6) pick = i
    out[pick].push(tile)
    height[pick] += 1 / tile.ratio
  }
  return out
}

/** 卡宽 → 列数 */
function colsFor(width: number) {
  for (const [min, cols] of WALL_COLS) if (width >= min) return cols
  return 2
}

/** 三个平台的图标：全站统一的细描边线性图形 */
function Mark({ id }: { id: SocialPlatformId }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {id === 'douyin' && (
        /* 抖音：连着符杠的八分音符 */
        <>
          <circle cx="6.9" cy="17.4" r="2.7" />
          <circle cx="16.4" cy="15.5" r="2.7" />
          <path d="M9.6 17.4V6.9M19.1 15.5V5" />
          <path d="M9.6 6.9 19.1 5" />
        </>
      )}
      {id === 'red' && (
        /* 小红书：摊开的书 */
        <>
          <path d="M12 6.5C10.4 5.3 8.4 4.9 5.6 4.9v13c2.8 0 4.8.5 6.4 1.7" />
          <path d="M12 6.5c1.6-1.2 3.6-1.6 6.4-1.6v13c-2.8 0-4.8.5-6.4 1.7" />
          <path d="M12 6.5v13.1" />
        </>
      )}
      {id === 'wechat' && (
        /* 微信：带小尾巴和两只眼睛的对话气泡 */
        <>
          <rect x="3.4" y="5.2" width="17.2" height="10.6" rx="5" />
          <path d="M9 15.8 6.6 19.4l5.1-3.4" />
          <circle cx="9.6" cy="10.5" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="14.4" cy="10.5" r="0.9" fill="currentColor" stroke="none" />
        </>
      )}
    </svg>
  )
}

/**
 * 模拟屏幕的主屏：三个平台图标。
 *
 * 卡片是从这块屏幕里抽出来的，所以它一直挂在最底下：打开平台后手机只是
 * 缩小、变暗、虚化退后，屏幕上的图标还留在原位当「出处」。
 */
function Home({
  active,
  onOpen,
}: {
  active: SocialPlatformId | null
  onOpen: (id: SocialPlatformId) => void
}) {
  return (
    <div className="sm__home">
      <div className="sm__homeHead">
        <span className="sm__homeLabel">SELECT A PLATFORM</span>
        <span className="sm__homeCount">{String(SOCIAL_PLATFORMS.length).padStart(2, '0')}</span>
      </div>

      <ul className="sm__apps">
        {SOCIAL_PLATFORMS.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              className="sm__app"
              data-pid={p.id}
              data-active={active === p.id}
              style={{ '--brand': p.brand } as CSSProperties}
              onClick={() => onOpen(p.id)}
            >
              <span className="sm__icon">
                <Mark id={p.id} />
              </span>
              <span className="sm__appCn">{p.cn}</span>
              <span className="sm__appEn">{p.en}</span>
            </button>
          </li>
        ))}
      </ul>

      <p className="sm__homeTip">点击图标 · 展开设计</p>
    </div>
  )
}

/** 左卡：图 + 约 100 字的叙述 —— 默认图在左、文字在右；`briefStack` 时改成图上文下 */
function BriefCard({ platform, set }: { platform: SocialPlatform; set: SocialSet }) {
  const ratios = set.briefRatios ?? BRIEF_RATIOS
  /* 截图类（封面 + 后台数据）用 contain，把界面元素完整留在卡里；照片仍用 cover */
  const fit = set.briefFit ?? 'cover'
  /* 多图默认上下排；`row` 并排，竖长的手机截图才不会被裁掉半截 */
  const layout = set.briefLayout ?? 'column'
  /* `briefStack`：图铺在卡面上半部、文字压在下半部，图能占满整个卡宽 */
  const stack = set.briefStack ?? false
  const shots = ratios.map((ratio, i) => ({ ratio, ref: set.brief[i] ?? '', no: i + 1 }))
  /* 图上文下时图占整卡宽（约 465px），要取大一档，别沿用分栏时那条约 258px 的声明 */
  const shotSizes = stack
    ? SIZES.smBriefWide
    : layout === 'row'
      ? SIZES.smBriefPair
      : shots.length === 1
        ? SIZES.smBriefSolo
        : SIZES.smBrief

  return (
    <article
      className="sm__card sm__card--brief"
      data-layout={layout}
      data-count={shots.length}
      data-stack={stack ? '1' : undefined}
    >
      <div className="sm__briefShots">
        {shots.map((shot) => (
          <figure
            key={shot.no}
            className="sm__briefShot"
            data-fit={fit}
            /*
             * 上下排按 1/ratio 分高、并排按 ratio 分宽：两种排法都让几张图等高。
             * 单张时给整数 1 —— flex-grow 小于 1 而容器里只有一个子项时，
             * 剩余空间只按这个比例分配（0.509 = 只填了 51% 高），
             * 横截图会缩成一条浮在列顶；给 1 才铺满整列、再由 contain 居中。
             */
            style={{
              flexGrow: layout === 'row' ? shot.ratio : shots.length === 1 ? 1 : 1 / shot.ratio,
            }}
          >
            <Shot
              name={shot.ref}
              alt={`${platform.cn} ${set.title} 图 ${shot.no}`}
              sizes={shotSizes}
              label={`PHOTO ${shot.no}`}
            />
          </figure>
        ))}
      </div>

      <div className="sm__briefText">
        <span className="sm__briefTag">{platform.cn}</span>
        <h2 className="sm__briefTitle">{set.title}</h2>
        <p className="sm__briefIntro">{set.intro}</p>
        <span className="sm__briefMeta">{platform.handle || platform.en}</span>
      </div>
    </article>
  )
}

/**
 * 右卡：自动滚动的瀑布流。
 *
 * 每列是一条竖直条带：条带由这一列的图复制几份拼成，整体匀速往上滚，
 * 滚满一份（`-100% / 份数`）时画面正好与开头重合，于是可以无缝循环。
 * 各列高度由 `split()` 按 1 / ratio 平衡过、本就接近，时长再按各列的
 * 真实像素高换算，几列的滚动速度才会看起来一致。
 *
 * 这里刻意不用 `overflow: auto`：滚轮手势要留给外层换套，滚动只靠 transform。
 * 悬停暂停，条带停住方便看单张；系统开了「减少动态效果」时由 CSS 停止动画。
 */
function WallCard({ set }: { set: SocialSet }) {
  const wallRef = useRef<HTMLDivElement>(null)
  /* 一套可以指定固定列数（单张长截图独占整条右卡），否则等量宽后按卡宽自适应 */
  const [cols, setCols] = useState(set.wallCols ?? 4)
  /** 单列宽、卡内可视高、格子竖向间距（px）：只用来算滚动时长与份数，随卡宽变化重算 */
  const [box, setBox] = useState({ colW: 0, viewH: 0, tileGap: 0 })
  const tiles = wallTiles(set)
  const columns = split(tiles, cols).filter((col) => col.length > 0)
  /* 列数决定格子多宽，格子多宽决定取哪一档图：满卡宽一列最大，两列居中，三列及以上最小 */
  const nCols = set.wallCols ?? cols
  const tileSizes = nCols >= 3 ? SIZES.smWall : nCols === 2 ? SIZES.smWallPair : SIZES.smWallFull

  useLayoutEffect(() => {
    const wall = wallRef.current
    if (!wall) return
    const measure = () => {
      const next = set.wallCols ?? colsFor(wall.clientWidth)
      /* 列间距从 CSS 读回来，不把 6px 这个数抄进 JS */
      const gap = parseFloat(getComputedStyle(wall).columnGap) || 0
      /* 格子竖向间距同理，条带还没渲染出来时先按 0 算，下一轮测量会跟上 */
      const strip = wall.querySelector<HTMLElement>('.sm__wallStrip')
      const tileGap = strip ? parseFloat(getComputedStyle(strip).rowGap) || 0 : 0
      setCols(next)
      setBox({
        colW: (wall.clientWidth - gap * (next - 1)) / next,
        viewH: wall.clientHeight,
        tileGap,
      })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(wall)
    return () => ro.disconnect()
  }, [set.wallCols])

  return (
    <article className="sm__card sm__card--wall">
      <div className="sm__wallHead">
        <span>GALLERY</span>
        <span>{String(tiles.length).padStart(2, '0')}</span>
      </div>

      <div
        ref={wallRef}
        className="sm__wall"
        data-join={set.wallJoin ? '1' : undefined}
        role="list"
        aria-label={`${set.title} 图片瀑布流`}
      >
        {columns.map((col, ci) => {
          /* 这一列「一份」的高度（px）= 列宽 × Σ(1 / ratio) + 每张下面那个间距 */
          const one = box.colW * col.reduce((h, tile) => h + 1 / tile.ratio, 0) + box.tileGap * col.length
          /* 一份不够高就多垫几份，滚到底也不会露白；测宽前先摆 2 份，免得首帧垒出上百份 */
          const reps =
            box.colW > 0 ? Math.min(6, Math.max(2, Math.ceil((box.viewH * 1.06) / Math.max(one, 1)))) : 2
          const style = {
            /* 一套可以比基准速度跑得快点（`wallSpeed` 倍数），滚动仍是匀速 */
            '--dur': `${Math.max(one, 1) / (WALL_SPEED * (set.wallSpeed ?? 1))}s`,
            '--shift': `${-100 / reps}%`,
          } as CSSProperties

          return (
            <div key={ci} className="sm__wallCol">
              <div className="sm__wallStrip" style={style}>
                {Array.from({ length: reps }, (_, rep) =>
                  col.map((tile) => (
                    <figure
                      key={`${rep}-${tile.key}`}
                      className="sm__wallTile"
                      /* 复制出来的那几份只是为了让循环接得上，对读屏隐藏 */
                      role={rep === 0 ? 'listitem' : undefined}
                      aria-hidden={rep === 0 ? undefined : true}
                      style={{ aspectRatio: String(tile.ratio) }}
                    >
                      <Shot name={tile.ref} alt="" sizes={tileSizes} label={`PHOTO ${tile.no}`} />
                    </figure>
                  )),
                )}
              </div>
            </div>
          )
        })}
      </div>
    </article>
  )
}

/** 平台视图：一条抬头 + 两张横版卡 + 换套控件 */
function Sheet({
  platform,
  index,
  from,
  onBack,
  onGo,
}: {
  platform: SocialPlatform
  index: number
  from: From
  onBack: () => void
  onGo: (dir: number) => void
}) {
  const set = platform.sets[index]
  const n = platform.sets.length

  return (
    <div className="sm__sheet" data-from={from}>
      <div className="sm__sheetHead">
        <button type="button" className="sm__back" onClick={onBack}>
          <svg
            width="11"
            height="11"
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M7.4 2.4 3.8 6l3.6 3.6" />
          </svg>
          <span>{platform.cn}</span>
        </button>

        <span className="sm__setKicker">{set.kicker}</span>

        <span className="sm__setIdx">
          {String(index + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
        </span>
      </div>

      {/*
       * key 带上平台与套号：换一套就是换一棵子树，卡片重新挂载，
       * CSS 入场动画因此每次都会重播。抬头和换套控件留在这层之外，
       * 焦点与键盘导航不会跟着一起被重置。
       */}
      <div
        key={`${platform.id}-${index}`}
        className="sm__cards"
        style={{ '--brand': platform.brand } as CSSProperties}
      >
        <BriefCard platform={platform} set={set} />
        <WallCard set={set} />
      </div>

      {/* 多套平台给换套控件；单套平台用等高占位顶上，两张卡的位置才不会上下跳 */}
      {n > 1 ? (
        <div className="sm__setNav">
          <button
            type="button"
            className="sm__arrow"
            onClick={() => onGo(-1)}
            disabled={index <= 0}
            aria-label="上一套设计"
          >
            ←
          </button>
          <span className="sm__dots" aria-hidden>
            {platform.sets.map((s, i) => (
              <i key={s.kicker} data-on={i === index} />
            ))}
          </span>
          <button
            type="button"
            className="sm__arrow"
            onClick={() => onGo(1)}
            disabled={index >= n - 1}
            aria-label="下一套设计"
          >
            →
          </button>
        </div>
      ) : (
        <span className="sm__sheetHint" aria-hidden />
      )}
    </div>
  )
}

/**
 * SELECTED WORK › SOCIAL MEDIA —— 模拟屏幕 + 平台图标 + 弹出式双卡。
 *
 * 交互路径：主屏三个图标 → 点开某个平台，两张横版卡片从手机屏幕中央抽出来
 * （左卡 = 图 + 约 100 字叙述（默认左图右文，微信那套是图上文下），
 * 右卡 = 自动滚动的瀑布流）；BACK / Esc 缩回主屏。
 * 多套的平台（抖音）用滚轮 / 方向键 / 箭头换套，单套的（小红书、微信）控件自动隐藏。
 * 缩略图复用照片墙那套 300/600/900 变体，离开栏目时统一断开引用。
 */
export default function SocialMediaWall() {
  const rootRef = useRef<HTMLDivElement>(null)
  const [pid, setPid] = useState<SocialPlatformId | null>(null)
  const [idx, setIdx] = useState(0)
  const [from, setFrom] = useState<From>('phone')
  /** 上一次打开的平台：退回主屏时把焦点还到那个图标上 */
  const lastPid = useRef<SocialPlatformId | null>(null)
  /** 收起动画的定时器：期间又重新点开图标的话要撤掉，否则会把新卡片一起卸载 */
  const outTimer = useRef(0)
  const wheelLock = useRef(0)

  const platform = pid ? (SOCIAL_PLATFORMS.find((p) => p.id === pid) ?? null) : null
  const sets = platform?.sets.length ?? 0

  const open = useCallback((id: SocialPlatformId) => {
    window.clearTimeout(outTimer.current)
    lastPid.current = id
    setIdx(0)
    setFrom('phone')
    setPid(id)
  }, [])

  /* 退回主屏：先播收起动画（CSS 的 smSheetOut），播完再卸载卡片 */
  const back = useCallback(() => {
    window.clearTimeout(outTimer.current)
    setFrom('out')
    outTimer.current = window.setTimeout(() => {
      setPid(null)
      setIdx(0)
    }, SHEET_OUT_MS)
  }, [])

  useEffect(() => () => window.clearTimeout(outTimer.current), [])

  /* 换套：只在真的还有下一套时动，边界上不重播动画 */
  const go = useCallback(
    (dir: number) => {
      if (!platform) return
      const next = idx + dir
      if (next < 0 || next >= platform.sets.length) return
      setFrom(dir > 0 ? 'next' : 'prev')
      setIdx(next)
    },
    [platform, idx],
  )

  /*
   * 多套平台：滚轮一次翻一套。冷却用时间戳而不是「滚完再解锁」——
   * 触控板一次轻扫会连着发几十个 wheel，没有冷却会一口气翻到底。
   * 单套的平台完全不接管滚轮。
   */
  useEffect(() => {
    const root = rootRef.current
    if (!root || !platform || platform.sets.length < 2) return
    const onWheel = (e: WheelEvent) => {
      const absY = Math.abs(e.deltaY)
      if (absY < 6 || absY < Math.abs(e.deltaX)) return
      const now = performance.now()
      if (now - wheelLock.current < WHEEL_LOCK_MS) return
      wheelLock.current = now
      go(e.deltaY > 0 ? 1 : -1)
    }
    root.addEventListener('wheel', onWheel, { passive: true })
    return () => root.removeEventListener('wheel', onWheel)
  }, [platform, go])

  /*
   * Esc 的第一层含义是「收起卡片回到主屏」；已经在主屏上时才交给 OverlayHost
   * 去关整个作品浮层。方向键与 PageUp / PageDown 用来换套。
   *
   * 必须挂在捕获阶段并 preventDefault：OverlayHost 的 useDialog 在冒泡阶段
   * 监听 document 上的 keydown，且会先看 defaultPrevented —— 这样一次 Esc
   * 不会既收起卡片又关掉浮层。
   */
  useEffect(() => {
    if (!pid) return
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        back()
        return
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault()
        go(1)
        return
      }
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault()
        go(-1)
      }
    }
    document.addEventListener('keydown', onKey, true)
    return () => document.removeEventListener('keydown', onKey, true)
  }, [pid, back, go])

  /* 焦点跟着视图走：进平台落到 BACK，退回主屏落回刚打开的那个图标 */
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    if (pid) {
      root.querySelector<HTMLButtonElement>('.sm__back')?.focus({ preventScroll: true })
    } else if (lastPid.current) {
      root
        .querySelector<HTMLButtonElement>(`[data-pid="${lastPid.current}"]`)
        ?.focus({ preventScroll: true })
    }
  }, [pid])

  // 关闭栏目时断开图片引用
  useEffect(() => {
    const root = rootRef.current
    return () => releaseImages(root)
  }, [])

  return (
    <div ref={rootRef} className="wv sm">
      <BackToFolders />
      <span className="wv__ghost sm__ghost">SOCIAL</span>

      <div className="sm__stage" data-open={platform ? 'true' : 'false'}>
        {/*
         * 手机一直挂着：卡片就是从这块屏幕里抽出来的，所以只退后、不卸载。
         * 卡片展开后屏幕上的图标不该再被点到 / 读到，用 inert 整块关掉。
         * 缩放与模糊挂在这层而不是 .sm__device —— 后者自己带着入场动画，
         * animation 会盖住同一元素上的 transition。
         */}
        <div
          className="sm__phone"
          aria-hidden={platform ? true : undefined}
          inert={platform ? true : undefined}
        >
          <div className="sm__device">
            <div className="sm__screen">
              <div className="sm__status" aria-hidden>
                <span className="sm__clock">09:41</span>
                <span className="sm__signal">
                  <i />
                  <i />
                  <i />
                </span>
              </div>

              <Home active={pid} onOpen={open} />

              <span className="sm__bar" aria-hidden />
            </div>
          </div>
        </div>

        {platform && <Sheet platform={platform} index={idx} from={from} onBack={back} onGo={go} />}
      </div>

      <p className="wv__tip sm__tip">
        {!platform
          ? 'TAP AN ICON TO OPEN'
          : sets > 1
            ? 'SCROLL / ARROW KEYS TO SWITCH · ESC TO GO BACK'
            : 'ESC TO GO BACK'}
      </p>
    </div>
  )
}

