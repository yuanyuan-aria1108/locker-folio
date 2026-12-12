# Locker Folio

一个以储物柜为载体的交互式个人作品集：加载页 → 马赛克揭幕 → 柜体旋正推近并开门 →
柜内与门上的实体物件对应 ABOUT / SKILLS / SELECTED WORK / CONTACT 四个入口，
每件物件都能在自己的承载面上拖动，点击后镜头局部聚焦再挂载内容浮层。

首屏是真实的 Three.js 场景（柜体、柜门、隔板、打字机、吉他、唱片机等全是网格，
不是贴片），内容页是 DOM 浮层。

> **本项目是复刻练习。** 视觉创意来自小红书博主 **momo** 的 Locker 个人网站，
> 见文末「版权与致谢」。

---

## 运行

```bash
bun install
bun run dev       # http://localhost:5178（监听所有网卡，手机可同网段访问）
bun run build     # tsc -b && vite build
bun run preview   # http://localhost:4178
```

Node 版工具链同样可用，但仓库锁文件是 `bun.lock`，请统一用 bun。

> **Windows PowerShell 报 `无法加载文件 ...bun.ps1，因为在此系统上禁止运行脚本`**：
> 是执行策略拦掉了 npm 装的 `.ps1` 转接（`npm.ps1` / `npx.ps1` / `bun.ps1` / `bunx.ps1`
> 一视同仁，报 `SecurityError: UnauthorizedAccess`）。临时绕过用 `.cmd` 版本
> （`bun.cmd run build`、`npx.cmd`、`bunx.cmd`）；要一次性修好就执行
> `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`。

### 发布到公网

产物就是纯静态站（`dist/`）。站点只有 `/` 一条路由、其余状态都走查询参数，所以
**不需要** SPA 回落规则 —— 缺失的路径就该是真的 404，否则缺图会被 `200 + HTML`
冒充成解码失败。

资源地址统一由 `src/experience/assetUrl.ts` 的 `assetUrl()` 处理：清单里登记的仍是
站点根路径 `/assets/...`（它同时是贴纸图集、体积对账的**查找键**，不能给数据本身加
前缀），只在真正发请求时拼上 `import.meta.env.BASE_URL`；`index.html` 里的
preload / favicon 由 Vite 按 base 自动重写。所以**根路径与子路径都能跑**：

- 根路径托管（EdgeOne / Netlify / Cloudflare）：`bun run build`（`vite build --base=/`）
- 子路径托管（GitHub Pages 项目站 `…github.io/my-personal-portfolio/`）：
  `bun run build:gh`，等价于 `vite build --base=/my-personal-portfolio/`。
  仓库名若不同，把 `package.json` 里那个 `--base` 一起改掉（CI 用
  `github.event.repository.name` 自动算，不受影响）

base **不在 `vite.config.ts` 里写死**：写死会让 `bun run dev` 也被拖到子路径下，而
EdgeOne 根路径部署会整体 404。谁构建谁声明。

⚠️ base 写错时的症状很好认：首页打得开，但控制台刷一串 404（`posterwall.webp`、
`idcard2.webp`、`doorDecals.webp`…），后面还常跟着一条
`Uncaught NotFoundError: Failed to execute 'removeChild' on 'Node'` —— 那是贴图全挂
之后场景清理阶段摘节点摘空了，属连带报错，不是 React 的 bug；把 base 修对、素材
恢复 200 就不再出现。

**国内访问：腾讯 EdgeOne Makers（首选）**

Cloudflare / Netlify / GitHub Pages 的默认域名（`*.workers.dev`、`*.netlify.app`、
`*.github.io`）在中国大陆都不可靠：前两个的 CDN 域名被阻断，`github.io` 更是长期
间歇性屏蔽 —— 所以「用 GitHub 存代码 + 让人打开 github.io」不成立，代码托管和网页
发布是两件事。要国内的人直接打开，得选默认域名本身就在大陆可达的平台。

EdgeOne Makers（原 EdgeOne Pages）免费版就够用：无限请求/带宽（无 SLA）、全球 CDN
含中国大陆、300 分钟构建/月、40 个项目、无需信用卡。腾讯云账号要先**实名认证**
（个人微信扫码即可，1~2 分钟），免费套餐不绑卡。

平台分配的默认域名**不需要 ICP 备案** —— 备案只约束「自己绑定的域名」（官方文档
原话：加速区域含中国大陆时，*the added domain* 必须先完成备案）。但要说清楚：官方
把项目默认域名定位为**开发/测试用途**，并写明「强烈建议配置自定义域名以提升可访问
性」。所以默认域名适合先把站跑起来、发给朋友看；长期对外仍是自有域名更稳 ——
自有域名 + 区域含大陆 → 必须先备案（1~3 周）；不想备案就把区域选 `overseas`
（免备案，代价是国内走境外节点、速度一般）。

区域选 **global（全球，含中国大陆）**：`overseas` 绕开大陆节点，国内访问反而慢；
`chinese-mainland` 只有大陆节点，境外访问会差。站点是纯静态、只有 `/` 一条路由，
EdgeOne 对未匹配路径**默认返回 404**（不会回落 `index.html`），与本项目「缺图必须
真 404」的语义一致，也不用额外放 `404.html`。

方式一：控制台直传（不装任何工具）

1. <https://pages.edgeone.ai> 登录 → Create Project → **Direct Upload**
2. 项目名 `locker-folio`，区域选 global
3. 把 `dist/` 整个拖进去。根目录必须是 `index.html`；当前产物 334 个文件 / 17.6 MiB、
   单文件最大 0.87 MiB，远低于 2 万文件、单文件 25 MB 的上限
4. Start Deployment。完成后在部署详情页 / 项目的 Environment Management 里能看到
   Production 与 Preview 两套访问域名，把那串地址发给朋友就能打开

平台**不跑构建**（不执行 `bun install` / `bun run build`），所以必须拖构建产物；
`dist/` 外面多包一层目录会让首页直接 404。

方式二：CLI（可脚本化）

```bash
bunx edgeone@latest login      # 浏览器授权一次，之后复用
bun run deploy:edgeone        # = bun run build + 上传 dist（-n locker-folio）
```

先免登录试一把也行（临时项目：60 分钟内 `bunx edgeone@latest makers claim` 认领，
否则自动删除；认领前有访客数与 IP 限制，不适合长期对外）：

```bash
bun run deploy:edgeone:try    # --anonymous --site china
```

方式三：接 Git 自动部署（支持 GitHub / Gitee / GitLab / CNB）

控制台 Create Project → 选 Git 仓库 → 构建命令 `bun run build`、输出目录 `dist`、
区域 global。代价是国内 push 大仓库不稳、改完还要等平台构建；本项目产物只有
17.6 MiB，直传通常更快。

想让国内长期稳定访问、并且用自己记得住的域名，正路是买域名 + 备案（1~3 周），
再把域名 CNAME 到 EdgeOne 并用平台签发的免费证书上 HTTPS；不想备案就按上一段说的
把区域选 `overseas` 再绑域名，代价是国内走境外节点、速度一般。

**备选：GitHub Pages**（`*.github.io` 在大陆不可靠，只适合存档或临时预览）

代码放 GitHub 没问题，但别指望 `github.io` 当大陆可访问的门面。真要开一个项目站看
效果，仓库里已经带好 `.github/workflows/deploy.yml`：push 到 `main` 就自动
`bun install` + 构建 + 发布，**base 由仓库名算出来**（`/<仓库名>/`），本地等价命令是

```bash
bun run build:gh                                  # 产物在 dist/
bunx vite preview --base=/my-personal-portfolio/  # 本地按子路径预览这份产物
```

仓库 Settings → Pages 的 Source 选 **GitHub Actions**（不是 Deploy from a branch），
之后不要再手动上传 `dist/`。踩过的坑：base 写死在 `vite.config.ts` 里、或者直接拿
`bun run build`（base 为 `/`）的产物去发布，网页就会去 `github.io/assets/...` 找图，
而文件实际在 `…/<仓库名>/assets/...` —— 首页打得开、素材全 404。

**备选：Cloudflare Workers**（`wrangler.jsonc` 已配好，纯静态、无 Worker 脚本；但默认域名 `*.workers.dev` 在大陆打不开，只适合自己调试或给境外的人看）

```bash
bunx wrangler login    # 浏览器里授权一次，之后复用
bun run deploy         # = bun run build + 上传 dist
```

首发地址是 `https://locker-folio.<你的 workers.dev 子域>.workers.dev`，之后可在控制台
绑自有域名。配置里**故意没写死域名**：模板原来那行 `routes`（`locker.zezn.dev`）不是
本项目的 zone，留着会让 deploy 直接报 zone 不存在，现在改成注释示例。

不登录也能先校验配置与上传清单：

```bash
bun run deploy:dry     # wrangler deploy --dry-run，不上传
```

**备选：Netlify**（`*.netlify.app` 在大陆同样打不开，理由同上）

- 不接 Git：`bun run build` 后把 `dist/` 整个拖进 <https://app.netlify.com/drop>，
  立刻得到 `https://<随机名>.netlify.app`。
- 接 Git：仓库里的 `netlify.toml` 已写好（`bun run build` → 发布 `dist`）。
  Netlify 构建镜像自带 Bun 1.x，要钉版本就设 `BUN_VERSION`。

**缓存**：EdgeOne Makers 默认就按「文件名是否带内容哈希」分流 —— 带哈希的入口 chunk
`max-age=31536000`，不带哈希的（`index.html`、`public/assets/**` 下的贴图）
`max-age=0`，且每次部署自动失效边缘缓存。这正好等于本项目想要的策略，**不用额外写
`edgeone.json`**。`public/_headers` 只对 Netlify / Cloudflare Workers 生效（EdgeOne
不读这个文件），它描述的就是那两家的等价规则，不是第三份配置。

**同一局域网给人看**：`bun run preview` 监听所有网卡，对方连同一个 Wi-Fi 打开
`http://<你的内网 IP>:4178` 即可，不用公网。

**已知限制（国内访问唯一还没收口的点）**：字体仍从 Google Fonts 取 —— `index.html`
里的 `<link>` 是真正的加载源，`src/experience/assetManifest.ts` 的 `type.display`
条目只用于加载进度显示。Google 在大陆不可达时，`display=swap` 会让页面退化成系统
衬线体：功能完整，但 Ultra / Playfair Display / Archivo Black 那套排版气质会明显掉档。
要把国内体验做满，得把 WOFF2 下到 `public/fonts/` 改成自托管 `@font-face`，并把那条
外部 font 记录换成同源路径。

### 开发期直达

调试浮层时不必每次走完开场，URL 上加参数即可直达（只在 `bun run dev` 下生效）：

```
http://localhost:5178/?v=about          # about / skills / work / contact
http://localhost:5178/?v=work&w=event   # work 的子视图
```

`w` 取 `event` / `socialmedia` / `digital` / `scienceresearch`。参数用完会立刻从地址栏摘掉：
它只对这一次加载生效，刷新或重新打开都是完整开场 —— 所以别把带参数的地址存成书签。

## 技术栈

| 用途 | 选型 |
| --- | --- |
| 框架 / 构建 | React 19、TypeScript、Vite 8 |
| 3D | three 0.185、@react-three/fiber 9、@react-three/drei 10 |
| 动画 | 自写主时间线（首屏）+ CSS 过渡 / rAF 驱动的作品页动效 |
| 状态 | zustand + 一个纯函数状态机 |
| 质量 | TypeScript 严格模式、oxlint |

three + R3F 约 240KB gzip，用 `lazy()` 单独切 chunk，并在模块求值时就发起
`import()` 预热，让 chunk 下载与首屏图片加载并行（见 `src/App.tsx` 顶部注释）。

## 目录

```
src/
  App.tsx                  阶段编排：loading → reveal → scene，降级分支，浮层宿主
  store.ts                 zustand：状态机 context / 浮层 / 作品子视图
  data/content.ts          全站文案、作品数据、复刻出处与仓库地址
  experience/
    experienceMachine.ts   场景状态机（唯一事实来源，纯函数 + 单测）
    experienceClock.ts     开场主时钟：所有相机 / 柜门 / 物件都读它
    experienceTimeline.ts  时间线事件表与关键时刻
    ExperienceOrchestrator.tsx  用 rAF 推进时钟并向状态机投事件
    assetManifest.ts       首屏资源清单，也是 index.html preload 的事实来源
  scene/                   首屏 3D
    HeroSceneCanvas.tsx    Canvas / 相机 / 灯光 / 柜体 / 物件 / 热点的装配处
    LockerModel.tsx        柜壳、柜腔、隔板、四扇门、把手、通风槽（程序化几何）
    lockerSpec.ts          柜体全部尺寸标定值
    PhysicalProps.tsx      实体物件模型：打字机 / 吉他 / 唱片机 / 拍立得 / 挂钩…
    propSpecs.ts           物件的世界坐标、尺寸与入场批次
    DecalField.tsx         贴纸：图集 + InstancedMesh，一个承载面一次 draw call
    decalSpecs.ts          贴纸在门面上的百分比位置
    decalAtlas.ts          图集读表（图集本身在构建期打好）
    SurfaceDraggable.tsx   通用拖拽容器：射线与承载面求交 + footprint 钳边
    Hotspots.tsx           四个热点的反馈圆环与无障碍按钮
    hotspotSpecs.ts        热点位置、聚焦取景高度与取景方向
    hotspotActions.ts      热点动作总线（贴花本体与命中框共用同一入口）
    cameraDirector.ts      开场之后的镜头调度：可打断、完成回调
    cameraPath.ts          开场机位曲线与稳定态机位
    userZoom.ts            用户缩放（乘在注视半径上，与机位来源正交）
    PerformanceGovernor.tsx  按需渲染 / 连续渲染的切换
  components/
    Loader.tsx Reveal.tsx  加载页与揭幕转场
    Nav.tsx                顶部导航
    Credit.tsx             左下角复刻出处与源码入口
    overlays/              四个内容浮层 + OverlayHost（dialog 语义 / focus trap）
    work/                  SELECTED WORK 的子视图（活动 / 新媒体 / 数字 / 科研）
    fallback/              无 WebGL / Save-Data / 低性能设备的静态首屏
public/assets/             物件贴图、贴纸图集、作品图、工牌证件照（webp）
public/_headers            Netlify / Cloudflare 的响应头规则（哈希 chunk 长缓存；EdgeOne 自带等价默认）
wrangler.jsonc netlify.toml  备选托管的发布配置（默认域名在大陆不可达，均根路径托管）
scripts/assets/            贴纸图集打包与素材生成（decal-atlas.json 会被 src 直接引用）
scripts/check-assets.mjs   资产引用、preload 漂移与首屏体积预算
```

## 检查

```bash
bun run lint
bun run build             # tsc -b 严格类型检查 + 产物构建
bun run check:assets      # 资产引用、preload 漂移、首屏体积预算
bun run check:bundle      # 在构建产物上跑同一套预算
```

> **已知缺陷（Windows 上会空跑）**：`scripts/check-assets.mjs` 用
> `new URL('..', import.meta.url).pathname` 求仓库根，在 Windows 上得到的是
> `/C:/Users/%E9%AB%98%E9%9B%85/...`（前导斜杠 + 中文被百分号编码），后续所有
> `existsSync` 全部落空 —— 于是它打印「preload 条目：0 / 总量 0.00MiB / 门禁通过」，
> 而实际一条都没检查。修法是把这行换成
> `fileURLToPath(new URL('..', import.meta.url))`（`node:url`）。在修好之前，想真跑一次
> 门禁请在 macOS / Linux 或 WSL 里执行。

---

## 版权与致谢

**原型出处**

本站的视觉概念、页面结构与交互创意复刻自小红书博主 **momo** 的 Locker 个人网站：

- 原帖：<https://www.xiaohongshu.com/discovery/item/6a852ae7000000002500b24e?xsec_token=ABxWdb99F51QhPGOvNNuLGxYSbTeGIKFnMDujjIeP1Kr8=>

**创意与设计著作权归原作者 momo 所有。** 本仓库是出于学习目的的复刻实现，
非商业用途，与原作者无隶属或背书关系。页面左下角常驻出处链接（`src/components/Credit.tsx`），
请不要在二次分发时移除。若原作者提出异议，本仓库将下架或按其要求整改。

**这个仓库里属于本项目的部分**

- 全部源码为独立编写，不含原站代码（原站未开源，也未被反编译或抓取）。
- 三维模型、材质、灯光、状态机、回归脚本均为本项目实现。

**素材说明**

`public/assets/` 下的贴图、贴纸、海报、照片等均为**替代素材**（AI 生成或可商用图源），
不是原站资产；其中的人物形象、作品图仅作排版占位。若你 fork 本仓库用于自己的作品集，
请自行替换为你有权使用的素材与文案（文案集中在 `src/data/content.ts`）。

字体通过 Google Fonts 引入（Inter、Noto Sans/Serif SC、Playfair Display、Ultra、
Archivo Black、Alfa Slab One、Bodoni Moda、Courier Prime），版权归各字体作者，
遵循 SIL Open Font License。

**许可**

本仓库的**代码**以 MIT 许可开放使用（见 [LICENSE](./LICENSE)）；上述**设计创意**与
**替代素材**不在此许可范围内 —— 前者归原作者，后者取决于各素材自身的授权。使用前请自行确认。
