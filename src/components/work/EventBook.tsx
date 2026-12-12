import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { EventItem } from '../../data/content'
import { photoOf, releaseImages, SIZES, workImage } from './imageSources'

/** 当前跨页前后各保留一页的高分辨率解码结果 */
const KEEP = 1

/** 内页照片槽最多并排三张：版心只有 220–330px，再多就小到看不清了 */
const PAGE_SHOTS = 3

/** 并排张数越多每张越窄，`sizes` 跟着报窄，浏览器才不会取大一档的图 */
const SHOT_SIZES = [SIZES.eventPage, SIZES.eventPagePair, SIZES.eventPageTri]

/** 一格占多宽，`sizes` 就报多宽：整页宽 / 半边 / 三列各 1/3 */
function shotSizes(layout: EventItem['layout'], count: number, i: number) {
  if (layout === 'hero') return i === 0 ? SIZES.eventPage : SIZES.eventPagePair
  if (layout === 'stack') return SIZES.eventPage
  return SHOT_SIZES[count - 1]
}

/** 文案还没写时先立住的占位字，填了内容就不会出现 */
const BLANK = {
  title: '活动题目',
  desc: '一句话简介（待补充）',
}

/**
 * 一页活动：编号 / 活动题目 / 一句话简介 / 照片。
 *
 * 内页版心只有 220–330px 宽，照片槽高 30–40%，所以最多并排三张；
 * `near` 之外的页不挂 `<img>`，翻远了就让解码位图被回收（与原样刊一致）。
 */
function BookPage({ page, near }: { page: EventItem; near: boolean }) {
  /* 竖图并排各占一格，比上下叠更不容易把主体裁掉 */
  const shots = page.photos.slice(0, PAGE_SHOTS).map(photoOf)

  return (
    <div className="mb__page">
      <span className="mb__no">{page.no}</span>
      <h3 className="mb__title" data-empty={!page.title}>
        {page.title || BLANK.title}
      </h3>
      <p className="mb__desc" data-empty={!page.desc}>
        {page.desc || BLANK.desc}
      </p>

      {shots.length ? (
        <figure className="mb__shots" data-count={shots.length} data-layout={page.layout}>
          {shots.map(({ name, focus }, i) => (
            <div key={name} className="mb__shot" data-focus={focus}>
              {near && (
                <img
                  {...workImage('photo', name)}
                  sizes={shotSizes(page.layout, shots.length, i)}
                  alt=""
                  decoding="async"
                  draggable={false}
                />
              )}
            </div>
          ))}
        </figure>
      ) : (
        <figure className="mb__shots" data-empty="true" aria-hidden="true">
          <span>PHOTO</span>
        </figure>
      )}
    </div>
  )
}

/** 翻页的点击/键盘入口：块级内页塞不进 <button>，这里用 div + role */
function turnKey(d: number, turn: (d: number) => void) {
  return (event: React.KeyboardEvent) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    turn(d)
  }
}

type Props = {
  /** 一页一项；两页一张纸，奇数个时最后一张纸的右页留白 */
  items: EventItem[]
  /** 大字水印标题，如 VOLUNTEER */
  label: string
  /** 只让当前页吃左右方向键 */
  active: boolean
}

/**
 * EVENT › 02 VOLUNTEER —— 可翻页的活动册。
 *
 * 翻页手感、纸张与书脊的几何全部沿用原来的样刊（`.mb`），
 * 只把内页从「一张整页图片」换成「一页活动文案」。
 */
export default function EventBook({ items, label, active }: Props) {
  const [flipped, setFlipped] = useState(0)
  const bookRef = useRef<HTMLDivElement>(null)

  /* 每张纸有正反两面 */
  const sheets = useMemo(() => {
    const out: { front: EventItem | null; back: EventItem | null }[] = []
    for (let i = 0; i < items.length; i += 2) {
      out.push({ front: items[i], back: items[i + 1] ?? null })
    }
    return out
  }, [items])

  const total = sheets.length
  const opened = flipped > 0
  const atEnd = flipped >= total

  const turn = useCallback(
    (d: number) => setFlipped((f) => Math.max(0, Math.min(total, f + d))),
    [total],
  )

  /* 左右方向键翻页：与第 1 页的卡组共用同一套键盘语言，且只在当前页生效 */
  useEffect(() => {
    if (!active) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') turn(1)
      if (e.key === 'ArrowLeft') turn(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [active, turn])

  // 关闭 EVENT 栏目时断开所有内页图片引用
  useEffect(() => {
    const book = bookRef.current
    return () => releaseImages(book)
  }, [])

  return (
    <div className="mb">
      <span className="wv__ghost mb__ghost">{label}</span>

      <div className="mb__stage" data-open={opened} data-active={active} data-end={atEnd}>
        <div ref={bookRef} className="mb__book">
          {/* 左半：翻过去的纸落在这一侧 */}
          <div className="mb__left" data-show={opened} />
          {sheets.map((s, i) => {
            const isFlipped = i < flipped
            /* 只挂当前跨页及相邻纸的图；翻远了直接卸掉 <img>，让解码位图被回收 */
            const near = i >= flipped - 1 - KEEP && i <= flipped + KEEP
            return (
              <div
                key={i}
                className="mb__sheet"
                data-flipped={isFlipped}
                style={{ zIndex: isFlipped ? i : total - i }}
              >
                <div
                  className="mb__face mb__face--front"
                  role="button"
                  tabIndex={0}
                  onClick={() => turn(1)}
                  onKeyDown={turnKey(1, turn)}
                  aria-label="下一页"
                >
                  {near && s.front && <BookPage page={s.front} near={near} />}
                </div>
                <div
                  className="mb__face mb__face--back"
                  role="button"
                  tabIndex={0}
                  onClick={() => turn(-1)}
                  onKeyDown={turnKey(-1, turn)}
                  aria-label="上一页"
                >
                  {near && s.back && <BookPage page={s.back} near={near} />}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <p className="mb__hint">
        {atEnd ? 'CLICK LEFT PAGE TO GO BACK' : 'CLICK PAGES TO TURN'}
        <svg width="22" height="9" viewBox="0 0 22 9" fill="none" stroke="currentColor" strokeWidth="1">
          <path d="M0 4.5h20M16.4 1 20 4.5 16.4 8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </p>
    </div>
  )
}
