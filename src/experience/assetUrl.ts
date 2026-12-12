/* ============================================================================
 * 部署基路径（base）
 *
 * 同一个产物要能落在两种位置：
 *   - 域名根路径：EdgeOne Makers / Netlify / Cloudflare Workers，base = '/'
 *   - 子路径：GitHub Pages 项目站，base = '/my-personal-portfolio/'
 *     （见 package.json 的 build:gh，构建时用 vite build --base=<repo>/）
 *
 * 清单里登记的仍然是站点根绝对路径 `/assets/...`，因为它是**查找键**：
 * 贴纸图集（scripts/assets/decal-atlas.json 的 entries）、体积漂移对账、
 * preload 漂移对账都按这个字符串对齐，给数据本身加前缀会把三处全部打断。
 * 所以只在「字符串要变成一次真实网络请求」的那一刻加前缀。
 *
 * index.html 里的 /assets/... 与 /favicon.svg 不用管：Vite 构建时会自己
 * 按 base 重写（实测 --base=/my-personal-portfolio/ 会输出
 * /my-personal-portfolio/assets/obj/posterwall.webp）。
 * ========================================================================== */

/** Vite 保证 BASE_URL 以 '/' 结尾；根路径部署时就是 '/' */
const BASE = import.meta.env.BASE_URL

/**
 * 清单路径 → 当前部署基路径下的真实请求地址。
 * 外链（Google Fonts 的 https://…、blob:）不以 '/' 开头，原样返回。
 */
export function assetUrl(url: string): string {
  if (!url.startsWith('/')) return url
  return BASE + url.slice(1)
}

/**
 * 真实地址的 pathname → 清单路径。
 * 把 devtools / Resource Timing 里看到的 '/my-personal-portfolio/assets/…'
 * 换回 '/assets/…'，才能和清单里的登记值对账。
 */
export function toManifestPath(pathname: string): string {
  if (BASE === '/') return pathname
  return pathname.startsWith(BASE) ? `/${pathname.slice(BASE.length)}` : pathname
}
