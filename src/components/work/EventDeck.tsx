import { useCallback, useEffect, useRef, useState } from 'react'
import type { EventItem, EventPhoto } from '../../data/content'
import { photoOf, releaseImages, SIZES, workImage } from './imageSources'
import './eventDeck.css'

/** 相邻两张卡的中心距 = 卡宽 × 这个系数（多出来的 10% 就是卡缝） */
const SPAN_RATIO = 1.1
/** 拖过一张卡的 18% 就翻一张，短促的轻扫也够 */
const SNAP_RATIO = 0.18
/** 侧边卡的最大偏转角与最大缩放衰减 */
const TILT = 20
const SHRINK = 0.08
/** 站位超过两侧各两张就不渲染，照片数量因此封顶在 3 张 × 3 张卡 */
const REACH = 2
/** 照片留空时画出的虚线相框数 */
const SHOT_SLOTS = 3
/** 指针位移超过这个值才算「真拖」，否则当点击 */
const DRAG_INTENT_PX = 8

/** 首帧的估算值；挂载后由 ResizeObserver 量真实卡宽覆盖 */
function estimateStep() {
  const vw = typeof window === 'undefined' ? 1280 : window.innerWidth
  /* 与 eventDeck.css 里 .ed__card 的宽度 clamp 对应：300–520px，40vw */
  return Math.min(520, Math.max(300, vw * 0.4)) * SPAN_RATIO
}

/** 卡片里的照片区：1 张铺满 / 2 张上下分栏 / 3 张一通两小 */
function CardShots({ photos, near }: { photos: EventPhoto[]; near: boolean }) {
  const list = photos.slice(0, SHOT_SLOTS)

  if (!list.length) {
    return (
      <div className="ed__shots" data-count={SHOT_SLOTS} aria-hidden="true">
        {Array.from({ length: SHOT_SLOTS }, (_, i) => (
          <figure key={i} className="ed__shot" data-empty="true">
            <span>{`PHOTO ${i + 1}`}</span>
          </figure>
        ))}
      </div>
    )
  }

  return (
    <div className="ed__shots" data-count={list.length}>
      {list.map((entry) => {
        /* 竖图可以在数据里指定裁切重心，免得居中裁掉上下两端 */
        const { name, focus } = photoOf(entry)
        return (
          <figure key={name} className="ed__shot" data-focus={focus}>
            {/* 远到看不清的卡不挂 <img>，省掉解码位图 */}
            {near && (
              <img
                {...workImage('photo', name)}
                sizes={SIZES.eventCard}
                alt=""
                loading="lazy"
                decoding="async"
                draggable={false}
              />
            )}
          </figure>
        )
      })}
    </div>
  )
}

type Props = {
  /** 一张卡一件活动，数量不限 */
  items: EventItem[]
  /** 右上角的大字标题，如 PLANNED */
  label: string
  /** 只让当前页吃键盘与横向滚轮 */
  active: boolean
}

/**
 * EVENT › 01 PLANNED —— 可滑动的一叠活动卡片。
 *
 * 沿用原海报牌堆的交互语言：水平拖拽（指针捕获 + 吸附）、横向滚轮 /
 * 触控板横扫、左右方向键，侧边卡按站位做 rotateY 与缩放。
 * 但卡片内容是真实的 DOM —— 活动题目 + 一句话简介 + 1–3 张照片；
 * 这是 WebGL 贴图牌堆做不到的（一张贴图只能装一张图）。
 */
export default function EventDeck({ items, label, active }: Props) {
  const n = items.length
  const last = n - 1
  const [pos, setPos] = useState(0)
  const [drift, setDrift] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [step, setStep] = useState(estimateStep)
  const rootRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLElement>(null)
  const drag = useRef({ on: false, locked: false, x: 0, dx: 0 })
  const wheelLock = useRef(0)

  /* 量真实卡宽推中心距：CSS 改了 clamp 也不用同步改这里 */
  useEffect(() => {
    const card = cardRef.current
    if (!card) return
    const measure = () => setStep(card.offsetWidth * SPAN_RATIO)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(card)
    return () => ro.disconnect()
  }, [])

  /* 关闭栏目时断开照片引用 */
  useEffect(() => {
    const root = rootRef.current
    return () => releaseImages(root)
  }, [])

  const go = useCallback((d: number) => setPos((p) => Math.max(0, Math.min(last, p + d))), [last])

  /* 键盘与横向滚轮只在当前页生效：翻页册那一页不能抢事件 */
  useEffect(() => {
    if (!active) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [active, go])

  useEffect(() => {
    const root = rootRef.current
    if (!root || !active) return
    const onWheel = (e: WheelEvent) => {
      const absX = Math.abs(e.deltaX)
      /* 只吃横向占优的手势；纵向留给 EventView 换页 */
      if (absX < 1 || absX < Math.abs(e.deltaY)) return
      const now = performance.now()
      if (now - wheelLock.current < 380) return
      wheelLock.current = now
      go(e.deltaX > 0 ? 1 : -1)
    }
    root.addEventListener('wheel', onWheel, { passive: true })
    return () => root.removeEventListener('wheel', onWheel)
  }, [active, go])

  const onDown = (e: React.PointerEvent) => {
    if (!e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return
    drag.current = { on: true, locked: false, x: e.clientX, dx: 0 }
    /* 卡面里没有可点的子元素，按下就捕获指针：指针移出舞台后松手也能收到
       pointerup，不会留下卡住的拖拽状态。纵向手势仍由浏览器接管并派发
       pointercancel，接线见 cancel()。 */
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      // 指针流已被浏览器取消
    }
  }

  const onMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d.on) return
    const dx = e.clientX - d.x
    if (!d.locked) {
      if (Math.abs(dx) < DRAG_INTENT_PX) return
      d.locked = true
      setDragging(true)
    }
    d.dx = dx
    setDrift(dx)
  }

  /* 松手：回弹 + 吸附。往左拖（dx < 0）是往后翻 */
  const settle = () => {
    const d = drag.current
    if (!d.on) return
    drag.current = { on: false, locked: false, x: 0, dx: 0 }
    setDragging(false)
    if (d.locked) {
      const raw = -d.dx / step
      const moved =
        Math.abs(raw) < SNAP_RATIO ? 0 : Math.sign(raw) * Math.max(1, Math.round(Math.abs(raw)))
      if (moved) go(moved)
    }
    setDrift(0)
  }

  /* 手势被浏览器接管（纵向翻页 / 双指缩放）或指针流丢失：直接回弹，不翻卡 */
  const cancel = () => {
    if (!drag.current.on) return
    drag.current = { on: false, locked: false, x: 0, dx: 0 }
    setDragging(false)
    setDrift(0)
  }

  return (
    <div ref={rootRef} className="ed" data-hscroll data-drag={dragging}>
      <h1 className="ed__head">{label}</h1>

      <div
        className="ed__stage"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={settle}
        onPointerCancel={cancel}
        onLostPointerCapture={cancel}
      >
        {items.map((card, i) => {
          const d = i - pos
          if (Math.abs(d) > REACH) return null
          /* 连续站位：pos 是吸附位，drift 是拖拽中的瞬时位移 */
          const off = d * step + drift
          const rel = step ? off / step : d
          const far = Math.min(Math.abs(rel), 1)
          const tilt = Math.sign(rel) * TILT * far
          const scale = 1 - SHRINK * Math.min(Math.abs(rel), 2)
          return (
            <article
              key={card.no || i}
              ref={i === 0 ? cardRef : undefined}
              className="ed__card"
              data-active={Math.abs(rel) < 0.5}
              aria-hidden={Math.abs(rel) >= 0.5}
              style={{
                transform: `translate(-50%, -50%) translateX(${off}px) rotateY(${tilt}deg) scale(${scale})`,
                zIndex: 100 - Math.round(Math.abs(rel) * 10),
              }}
            >
              <span className="ed__no">{card.no}</span>
              <h3 className="ed__title" data-empty={!card.title}>
                {card.title || '活动题目'}
              </h3>
              <p className="ed__desc" data-empty={!card.desc}>
                {card.desc || '一句话简介（待补充）'}
              </p>
              <CardShots photos={card.photos} near={Math.abs(d) <= 1} />
            </article>
          )
        })}
      </div>

      <div className="ed__below">
        <div className="ed__nav">
          <button
            type="button"
            className="ed__arrow"
            onClick={() => go(-1)}
            disabled={pos <= 0}
            aria-label="上一张"
          >
            ←
          </button>
          <span className="ed__count">
            {String(pos + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
          </span>
          <button
            type="button"
            className="ed__arrow ed__arrow--next"
            onClick={() => go(1)}
            disabled={pos >= last}
            aria-label="下一张"
          >
            →
          </button>
        </div>
        <p className="wv__tip">DRAG / SWIPE TO SLIDE</p>
      </div>
    </div>
  )
}

