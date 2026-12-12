#!/usr/bin/env node
/**
 * 图片响应式变体的 Node 版生成器。
 *
 * 规则和 scripts/gen-image-variants.sh 完全一致（同样的目录、同样的宽度、同样的质量），
 * 只是把 dwebp / cwebp 换成 sharp —— 那套 libwebp 命令行工具在 Windows 上装不出来，
 * 而 sharp 已经在 devDependencies 里（assets:bleed 那支脚本用的就是它）。
 *
 * 输入可以是 .webp / .jpg / .jpeg / .png：
 *   - jpg/png 先按目录的满宽（FULL_W）落一张 `<名字>.webp` 当原图，原文件不动；
 *   - 变体永远从最清楚的源生成（有原始文件就从原始文件缩，避免二次有损）。
 * 名字以 `-数字` 结尾的当成已生成的变体，跳过。
 *
 *   node scripts/gen-image-variants.mjs            全部目录
 *   node scripts/gen-image-variants.mjs photo      只处理一个目录
 *   node scripts/gen-image-variants.mjs --dry      只列出会生成什么
 *   node scripts/gen-image-variants.mjs --force    已存在的变体也重新生成
 */
import { readdirSync, existsSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

/** 项目根目录：fileURLToPath 会处理中文路径的百分号转义（这台机器用户名就是中文） */
const ROOT = fileURLToPath(new URL('..', import.meta.url))

/** 目录 → 变体宽度。宽度取自各栏目 1x / 2x 的显示尺寸，改这里也要改 imageSources.ts */
const TARGETS = {
  photo: [300, 600, 900], // 照片墙格子 300px / EVENT 两页
  posters: [400, 700], // 海报卡 210–330px
  mag: [420, 760], // 旧杂志样刊单页 ≤360px
  cover: [480, 640, 960], // 视频封面 ≤435px / 网站卡 ≤532px
  social: [300, 480], // 小红书截图 ≤175px、瀑布流格子 ≤110px
  about: [160, 320, 480], // ABOUT 工牌照片：卡面 158px，1x / 2x / 3x
}

/** 各目录原图的满宽：只用来给 jpg/png 落 webp 时封顶，避免塞进 4000px 的手机原图 */
const FULL_W = { photo: 1400, posters: 1000, mag: 1049, cover: 1400, social: 1080, about: 800 }

/** 可以直接当源的文件类型 */
const INPUT_EXT = ['.webp', '.jpg', '.jpeg', '.png']

const DRY = process.argv.includes('--dry')
const FORCE = process.argv.includes('--force')
const onlyDirs = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const dirs = onlyDirs.length ? onlyDirs : Object.keys(TARGETS)

let made = 0
let bytes = 0

for (const dir of dirs) {
  const widths = TARGETS[dir]
  if (!widths) {
    console.warn(`跳过 ${dir}：没有登记过变体宽度（见 TARGETS）`)
    continue
  }
  const abs = join(ROOT, 'public/assets', dir)
  if (!existsSync(abs)) continue

  for (const name of readdirSync(abs)) {
    const ext = name.slice(name.lastIndexOf('.')).toLowerCase()
    if (!INPUT_EXT.includes(ext)) continue
    const base = name.slice(0, name.length - ext.length)
    // 已经生成的 `p1-300.webp` 之类不再当源
    if (/-\d+$/.test(base)) continue

    const src = join(abs, name)
    const isWebp = ext === '.webp'
    const meta = await sharp(src).metadata()
    const maxW = FULL_W[dir] ?? meta.width

    // 非 webp：先落一张满宽的 `<名字>.webp`，之后页面只认 webp
    if (!isWebp) {
      const out = join(abs, `${base}.webp`)
      const need = FORCE || !existsSync(out)
      if (need) {
        const size = DRY ? 0 : await writeSharp(src, out, maxW)
        console.log(`  原图 ${name} → ${base}.webp  ${fmt(size)}${DRY ? '（未写）' : ''}`)
        if (!DRY) {
          made++
          bytes += size
        }
      }
    }

    for (const w of widths) {
      const out = join(abs, `${base}-${w}.webp`)
      if (!FORCE && existsSync(out)) {
        console.log(`  跳过 ${base}-${w}.webp（已存在，--force 可覆盖）`)
        continue
      }
      const size = DRY ? 0 : await writeSharp(src, out, Math.min(w, maxW))
      console.log(`  生成 ${base}-${w}.webp  ${fmt(size)}${DRY ? '（未写）' : ''}`)
      if (!DRY) {
        made++
        bytes += size
      }
    }
  }
}

/** 输入 → webp。`width` 是目标宽，等比缩放（不放大） */
async function writeSharp(src, out, width) {
  await sharp(src)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 80, effort: 6, sharpYuv: true })
    .toFile(out)
  return statSync(out).size
}

function fmt(n) {
  return n ? `${(n / 1024).toFixed(0)}KiB` : '—'
}

console.log(
  DRY
    ? `\n（仅预演）将生成 ${made} 个文件`
    : `\n生成 ${made} 个文件，合计 ${(bytes / 1024).toFixed(0)}KiB`,
)
