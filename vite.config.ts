import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/*
 * base 故意不写在这里 —— 同一个产物要能落在两种位置，谁用谁声明：
 *
 *   根路径托管（EdgeOne Makers / Netlify / Cloudflare）：bun run build
 *     → vite build --base=/
 *   子路径托管（GitHub Pages 项目站 /<仓库名>/）：bun run build:gh
 *     → vite build --base=/my-personal-portfolio/
 *     CI 里由 .github/workflows/deploy.yml 按 github.event.repository.name 拼出来
 *
 * 代码里的资源地址统一走 src/experience/assetUrl.ts 的 assetUrl()，它在运行时
 * 拼 import.meta.env.BASE_URL，所以两种 base 都不用改任何 /assets/… 字面量。
 *
 * 别把 base 写死在这个文件里：写死后 `bun run dev` 会被拖到子路径下
 * （http://localhost:5178/my-personal-portfolio/），而 EdgeOne 根路径部署会整体 404。
 */
export default defineConfig({
  plugins: [react()],
  // 监听所有网卡，方便手机等同一局域网设备用 IP:端口 访问
  server: { host: true, port: 5178 },
  preview: { host: true, port: 4178 },
})
