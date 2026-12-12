import { useEffect, useRef } from 'react'
import { DIGITALS } from '../../data/content'
import BackToFolders from './BackToFolders'
import { releaseImages, SIZES, workImage } from './imageSources'
import './digital.css'

/** SELECTED WORK › DIGITAL AI 创作 */
export default function DigitalList() {
  const rootRef = useRef<HTMLDivElement>(null)

  // 关闭栏目时断开封面图引用
  useEffect(() => {
    const root = rootRef.current
    return () => releaseImages(root)
  }, [])

  return (
    <div ref={rootRef} className="wv dl">
      <BackToFolders />
      <div className="dl__scroll">
        <div className="dl__inner">
          {DIGITALS.map((v) => (
            <article key={v.no} className="dl__item">
              <div className="dl__meta">
                <span className="dl__no">{v.no} ·</span>
                <h2 className="dl__title">{v.en}</h2>
                <p className="dl__cn">{v.cn}</p>
                <p className="dl__desc">{v.desc}</p>
              </div>
              <a
                className="dl__cover"
                href={v.href}
                target="_blank"
                rel="noreferrer noopener"
              >
                <img
                  {...workImage('cover', v.cover)}
                  sizes={SIZES.digital}
                  alt={`${v.en} 封面`}
                  loading="lazy"
                  decoding="async"
                />
                <span className="dl__play" aria-hidden>
                  <svg viewBox="0 0 40 40" fill="none">
                    <circle cx="20" cy="20" r="19.2" stroke="#fff" strokeWidth="1.6" />
                    <path d="M16 12.6 28.4 20 16 27.4z" fill="#fff" />
                  </svg>
                </span>
              </a>
            </article>
          ))}
          <div className="dl__end">— END —</div>
        </div>
      </div>
    </div>
  )
}
