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

### 发布到公网

产物就是纯静态站（`dist/`）。**只能挂在域名根路径**：全站素材写的是 `/assets/...`
绝对地址（见 `src/experience/assetManifest.ts`），放成 `example.com/portfolio/`
这种子路径会整体 404。站点只有 `/` 一条路由、其余状态都走查询参数，所以**不需要**
SPA 回落规则 —— 缺失的路径就该是真的 404，否则缺图会被 `200 + HTML` 冒充成解码失败。

**Cloudflare Workers**（`wrangler.jsonc` 已配好，纯静态、无 Worker 脚本）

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

**Netlify**

- 不接 Git：`bun run build` 后把 `dist/` 整个拖进 <https://app.netlify.com/drop>，
  立刻得到 `https://<随机名>.netlify.app`。
- 接 Git：仓库里的 `netlify.toml` 已写好（`bun run build` → 发布 `dist`）。
  Netlify 构建镜像自带 Bun 1.x，要钉版本就设 `BUN_VERSION`。

**缓存**：响应头规则在 `public/_headers`（构建后落到 `dist/_headers`，两家都认）。
只给带内容哈希的入口 chunk 加长缓存；`public/assets/**` 下的贴图文件名不带哈希，
保留平台默认的「每次校验」，换图后老访客刷新就能看到新图。

**同一局域网给人看**：`bun run preview` 监听所有网卡，对方连同一个 Wi-Fi 打开
`http://<你的内网 IP>:4178` 即可，不用公网。

**已知限制**：字体仍从 Google Fonts 取（`index.html`）。网络到不了 Google 时退化成
系统衬线体，页面照常可用；要彻底不依赖外网，得把 WOFF2 放进 `public/fonts/`
改成自托管 `@font-face`。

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
public/_headers            托管平台的响应头规则（哈希 chunk 长缓存）
wrangler.jsonc netlify.toml  两套静态托管的发布配置（根路径托管）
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
