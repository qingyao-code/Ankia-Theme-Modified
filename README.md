# Ankia-Theme-Modified

基于 [dvai/Ankia-Theme](https://github.com/dvai/Ankia-Theme) 修改的 Trilium / TriliumNext 博客分享主题，在原版基础上重做了深色科技感仪表盘首页，补齐了离线看板娘、离线农历、页内 Umami 访客统计、响应式移动端，并提供可直接导入 Trilium 的压缩笔记发布包。

- Gitee 主仓库：<https://gitee.com/qingyao-code/Ankia-Theme-Modified>
- GitHub 镜像：<https://github.com/qingyao-code/Ankia-Theme-Modified>（由 Gitee 镜像仓库自动同步）
- 可导入发布包：[`dist/Ankia-Theme-Modify.zip`](dist/Ankia-Theme-Modify.zip)

> 本仓库的模板、脚本和发布包已脱敏：不包含个人站点验证码、Umami share token、Twikoo 环境地址、私人后端地址等配置；部署时在 Trilium 的「我的博客」笔记标签里自行填写即可。

## 功能特性

### 桌面端

- 深色科技感仪表盘布局：三栏 / 多栏响应式，首页以文章与说说为主区域，导航与附属卡片放侧栏。
- 首页模块：文章卡片、最新说说、全部标签（按字母分组、字母导航、标签搜索、清除）、发布热力图、日历（公历 + 农历 + 节气/节日当天提示）、访客统计卡、推荐阅读、微博热搜 Top10、公告、最新评论、友链入口等。
- 四季飘花：按月份自动切换春樱、夏荷、秋枫、冬雪，形状与配色各不相同。
- 顶栏搜索：桌面端与移动端都有搜索框，基于 Trilium 分享 API 搜索；点击空白处或删空搜索词会关闭结果面板，已有搜索词时再次聚焦输入框会重新展开结果。
- 文章页：左侧 TOC 目录、Prism 代码高亮、Viewer.js 图片查看、文章分享二维码、阅读时长/阅读量/字数/发布日期、置顶标记、评论与打赏。
- 归档页：自动读取「首页」下的文章，支持显示 / 隐藏摘要切换。
- 友链页：JSON 数据驱动的卡片布局，头像缺失或加载失败时自动回退到名字首字。
- 留言板：兼容 Twikoo 评论系统，保留原主题评论区样式。
- 访客统计页：站内直连 Umami 分享 API，无需额外反向代理；包含时间段筛选、访问趋势、来源、地区（国家/省州/城市）、浏览器、操作系统、设备、页面等排行，以及「More 查看更多」弹窗。
- 离线资源：看板娘（koharu / oh-my-live2d）、农历库、分享二维码、Prism、默认图片均作为模板附件随包提供，不依赖在线 CDN。
- 全部标签页：首页「全部标签 →」和标签链接可进入标签云/标签列表页。

### 移动端

- 响应式布局，针对窄屏重排全部页面。
- 顶栏显示在线状态绿点与呼吸动画，并提供搜索控件；右上角按钮打开侧栏浮层。
- 文章卡片与说说卡片底部提供「查看全部文章」「查看全部说说」入口，文章入口前带与桌面端一致的标签区。
- 页脚运行时间与版权声明居中显示，窄屏下 Powered by 与版权声明分两行。

### 配置与发布

- 通过「我的博客」根笔记的 labels 控制站点信息、社交链接、功能开关、Twikoo 与 Umami。
- 任何 Umami 配置为空时自动隐藏首页访客卡、导航访客统计入口和统计内容，不加载 Umami 脚本。
- 提供 `scripts/build-release.js` 生成 Trilium 可导入压缩包 `dist/Ankia-Theme-Modify.zip`（含 `!!!meta.json`、完整笔记树与全部离线附件）。
- 模板中的 `/wbhot` 是可选同源后端接口，未部署后端时微博热搜卡片无数据（详见下文）。

## 仓库结构

```text
Ankia-Theme-Modified/
├── src/
│   ├── Ankia-Theme.ejs          # 当前线上模板
│   ├── Ankia-Theme.min.css      # 当前线上样式
│   ├── Ankia-Theme.min.js       # 当前线上脚本
│   ├── toc_item.ejs             # 文章 TOC 渲染片段
│   ├── blogStateChange.js       # 文章发布 / 撤回自动化脚本
│   └── assets/
│       ├── imgs/                # 默认头像、背景、logo、收款码
│       ├── offline/             # 看板娘、农历、qrcode 等离线资源
│       └── vendor/              # Prism、博文模板.html
├── scripts/
│   └── build-release.js         # 生成 Trilium 可导入 zip 的脚本（无第三方依赖）
├── dist/
│   └── Ankia-Theme-Modify.zip          # 可直接导入 Trilium 的发布包
└── README.md / README.en.md
```

> 说明：线上的样式和脚本以 `src/Ankia-Theme.min.css`、`src/Ankia-Theme.min.js` 为准；仓库里可能仍保留早期上游的 `Ankia-Theme.css` / `Ankia-Theme.js` 源文件，它们不是当前构建输入，修改功能请改 `.min.*` 或重建后同步。

## 环境要求

- TriliumNext / Trilium 已验证版本：**0.109.0**（发布包 `appVersion` 为 `0.109.0`，使用其分享模板与 EJS 接口）。较旧版本未验证。
- 需要一个可访问的 Trilium 分享站点（Share 功能）作为博客前端。
- 浏览器可访问以下在线资源时界面效果完整：
  - `unpkg.com`（pinyin-pro）
  - `cdn.staticfile.org`（Font Awesome 4.7）
  - `npm.elemecdn.com`（霞鹜文楷屏幕阅读版字体）
  - `cdnjs.cloudflare.com`（Viewer.js 1.11.6）
  - `s4.zstatic.net`（Twikoo 1.6.44，模板无条件引入该脚本）
- 看板娘、农历、二维码、Prism 等不依赖上面这些在线资源，已离线打包在发布包内。

## 快速开始：导入发布包

1. 先备份当前 Trilium 数据库。如果当前库已经有一个分享根（已给其他笔记标过 `#shareRoot`），请先移除旧分享根的 `#shareRoot`，或导入到干净的测试库；一个 Trilium 实例只能有一个生效的分享根。
2. 在 Trilium 中右键目标父笔记（例如「根笔记」或「我的博客」父级）→ **导入** → 选择 `dist/Ankia-Theme-Modify.zip`。
3. 如果导入对话框出现 **Safe import / 安全导入** 选项，建议取消勾选，避免 EJS/HTML 内容被额外清洗。
4. 导入后得到一棵「我的博客」笔记树。发布包内的「我的博客」根笔记**已经带 `#shareRoot` 标签**，不需要再手动添加。
5. 打开「我的博客 → Ankia-Theme」模板笔记，确认关系：
   - `shareTemplate` 指向 `Ankia-Theme.ejs`（当前模板笔记）；
   - `shareCss` 指向 `Ankia-Theme.min.css`；
   - `shareJs` 指向 `Ankia-Theme.min.js`。
   正常导入会自动带入这些关系，不要删除或重命名主题子树。
6. 在「我的博客」上填写站点标签（至少 `siteName`、`bloggerName`、`blogUrl`），保存后访问分享站点检查首页、文章页、归档页、友链、留言板。
7. 如需评论、访客统计等功能，按「配置说明」继续填写 `envId`、Twikoo 开关、Umami 三个标签。

> 发布包里另有一篇「使用说明」笔记，可作为导入后的快速检查清单。

## 主题笔记结构（不要随意删改顺序）

模板大量通过「可见子笔记索引」读取首页模块，因此「我的博客」下前 6 个可见子笔记的顺序固定为：

| 索引 | 标题 | 作用 |
|---|---|---|
| `[0]` | 说说 | 首页说说动态、`recentActivity` 页面 |
| `[1]` | 文章分类 | 分类笔记容器；分类菜单当前隐藏但结构保留 |
| `[2]` | 推荐阅读 | 首页推荐阅读卡片读取其前 3 个可见子笔记 |
| `[3]` | DIY导航栏 | 导航页面容器：归档、留言板、友链、关于、访客统计、隐藏的标签云 |
| `[4]` | 标签 | 文章标签笔记容器（`blogTag` 笔记） |
| `[5]` | 首页 | 文章时间线根笔记（`#timeLineRoot`），归档和搜索以它为根 |

另外还有隐藏笔记：

- `未发表`：文章取消发布后由脚本移入这里，带 `#unpublishedRoot`、`#shareHiddenFromTree`。
- `Ankia-Theme`：主题子树，包含 `Ankia-Theme.ejs`、`Ankia-Theme.min.css`、`Ankia-Theme.min.js`、`toc_item`、`blogStateChange`、`博文模板`、`imgs` 图片目录及其离线附件。不要改名或删除其中笔记。

「DIY导航栏」下当前页面：

| 标题 | labels | 说明 |
|---|---|---|
| 归档 | `categoryName=归档`、`shareAlias=timeline` | 自动读取首页文章并支持摘要开关 |
| 留言板 | `categoryName=留言板`、`shareAlias=messageBoard`、`showComments` | 留言板下方加载 Twikoo（需要配置 `enableTwikoo` + `envId`） |
| 友链 | `categoryName=友链`、`shareAlias=fLinks` | 页面 JSON 编辑友链，见下文 |
| 关于 | `categoryName=关于`、`shareAlias=about` | 直接编辑笔记正文 |
| 访客统计 | `categoryName=访客统计`、`shareAlias=stats` | 仅在 Umami 三个标签都填写时显示入口和内容 |
| 标签云 | `categoryName=标签云`、`shareAlias=tagCloud`、`shareHiddenFromTree` | 不在导航栏显示，通过首页「全部标签」进入 |

导航栏支持二级菜单：给「DIY导航栏」下的某个可见子笔记再添加可见子笔记即可形成下拉菜单；任意导航项添加 `shareExternalLink` 标签（值为完整 URL）会以新窗口外链方式打开。

## 配置说明

以下配置均加在根笔记「我的博客」上，Trilium 笔记属性类型选 **Label（标签）**。

### 1. 站点基础信息

| Label | 示例值 | 说明 |
|---|---|---|
| `siteName` | `AskRabbit` | 浏览器标题、页脚站点名 |
| `bloggerName` | `兔兔` | 侧栏博主名字 |
| `motto` | `记录、分享、折腾。` | 博主签名 / 格言 |
| `blogStartTime` | `2024-01-01T00:00` | 建站时间，用于页脚运行时长计算；格式 `YYYY-MM-DDTHH:mm` |
| `showDetailTime` | `true` | 为 `true` 时页脚显示精确运行时长（天/时/分/秒），否则显示粗略天数 |
| `shareDescription` | `一个记录技术与生活的地方` | 分享描述 / SEO 描述 |
| `siteKeywords` | `博客,技术,生活` | SEO 关键词 |
| `blogUrl` | `https://blog.example.com` | 站点完整地址，用于 canonical / RSS / SEO；不要带结尾斜杠 |
| `announcement` | `欢迎来到我的博客` | 侧栏公告卡片文本；留空不显示公告内容 |

### 2. 头像、背景与 logo

- 默认使用 `Ankia-Theme → imgs` 下的图片笔记：`博主头像`、`主页背景`、`博客logo`，通过根笔记 relations `bloggerAvatar`、`homepageBG` 关联（发布包已配置好）。
- 想换成自己的图片：右键对应图片笔记（`博主头像` / `主页背景` / `博客logo`）→ **上传新版本**，保持笔记标题和关系不变。
- 或者临时改用外链：直接在「我的博客」上添加实际 label `bloggerAvatar` 或 `homepageBG`，值为图片 URL。存在该 label 时优先使用外链；删除该 label 即可恢复使用附件图片。

### 3. 社交链接

以下 label 有值时才会在侧栏/页脚显示对应图标和链接；不需要的留空或删除：

`githubLink`、`GiteeLink`、`RSSLink`、`zhihuLink`、`sspaiLink`、`netEaseCloudLink`、`bilibiliLink`、`doubanLink`、`telegramLink`、`mailLink`、`CSDNLink`。

### 4. 功能开关

| Label | 说明 |
|---|---|
| `enablePersonalDynamic` | 显示首页说说卡片和 `recentActivity` 入口；需要「说说」下至少有可见内容 |
| `enableRecommendedReading` | 显示首页推荐阅读卡片（读取「推荐阅读」前 3 个可见子笔记；为空时卡片不显示） |
| `enableCalendar` | 显示首页日历卡片（公历 + 离线农历 + 节气/节日当天提示） |
| `enableTwikoo` | 启用 Twikoo 评论；必须同时配置 `envId` |
| `disableLatestCommentPane` | 配置 `enableTwikoo` 时，设置该 label 可关闭首页「最新评论」卡片 |
| `enableVisitors` | 在文章页显示阅读量（依赖 Twikoo 的 `twikoo_visitors` 统计，需先启用 Twikoo） |
| `enableReward` | 启用文章打赏；文章自身还需 `showReward` label 才会显示打赏二维码 |

### 5. Twikoo 评论

| Label | 示例值 | 说明 |
|---|---|---|
| `enableTwikoo` | `true` | 开关（只要存在该 label 即视为启用，建议值写 `true`） |
| `envId` | `https://twikoo.example.com` 或云开发环境 ID | Twikoo 服务地址；为空时评论区不工作 |
| `disableLatestCommentPane` | `true` | 存在即隐藏首页最新评论卡 |
| `enableVisitors` | `true` | 显示文章阅读量，需同时启用 Twikoo |

需要评论的页面或文章添加 `showComments` label（留言板、博文模板默认已带）。模板当前从 `https://s4.zstatic.net/npm/twikoo@1.6.44/dist/twikoo.min.js` 加载 Twikoo 客户端。

### 6. Umami 访客统计

在「我的博客」上填写三个 label；**三个都非空才启用**：

| Label | 示例值 | 说明 |
|---|---|---|
| `umamiBaseUrl` | `https://umami.example.com` | Umami 服务地址，不要带结尾斜杠；模板据此拼接 `/script.js` 与分享接口 |
| `umamiWebsiteId` | `xxxxxxxx-xxxx-...` | 站点 ID |
| `umamiToken` | `share token` | Umami 分享 API 的 token（不是个人密码） |

行为说明：

- 三个值任一为空：不输出 Umami 统计脚本、不显示首页访客统计卡片、不显示导航栏「访客统计」入口，统计页内容也不展示。
- 三者都非空：模板前端直接向 `umamiBaseUrl` 的分享接口取数（无额外 PHP/Node 反向代理），因此需要：
  - Umami 版本支持分享 API，并已创建分享链接拿到 token；
  - Umami 允许博客域名跨域（CORS）；
  - 博客与 Umami 均可被访客浏览器直接访问。
- 统计页已对齐 Umami 原版的界面语言、时间段筛选、来源/地区/浏览器/系统/设备/页面排行和「More」弹窗；界面语言只切换显示文案，不是数据来源筛选。

### 7. 打赏

- 根笔记：`enableReward`（存在即开启），relations `wechatPay`、`aliPay` 分别指向微信、支付宝收款码图片笔记（发布包已指向 `imgs/微信收款码`、`imgs/支付宝收款码`）。
- 需要打赏的文章：添加 `showReward` label（博文模板默认带有）。
- 替换收款码：右键 `Ankia-Theme → imgs → 微信收款码` 或 `支付宝收款码` → 上传新版本，保持笔记标题不变；或者把根笔记 relations `wechatPay` / `aliPay` 改指向自己的图片笔记。

### 8. 微博热搜（可选）

首页微博热搜卡片由前端脚本请求同源接口 `GET /wbhot`，期望返回：

```json
{
  "data": [
    { "Ranking": 1, "Title": "热搜标题", "Hot": "1234567", "Link": "https://..." }
  ]
}
```

前端只取 `data` 前 10 条渲染。这个后端不在主题仓库内：

- 如果你的博客域名下部署了返回上述格式的服务（例如反代到自己的 Flask 服务），卡片会自动显示。
- 没有该服务时卡片不会报错阻塞页面，但会停留在默认占位并可能输出控制台错误；不需要时可以在模板里隐藏 `#wbHotCard` 或在部署时去掉对应区块。

## 写文章与内容维护

### 1. 创建文章

在 Trilium 中新建子笔记，使用主题子树里的 **「博文模板」**（或直接复制一篇已发布文章），在笔记上添加/修改以下 labels：

| Label | 类型 | 示例 | 说明 |
|---|---|---|---|
| `date` | 文本 | `2026-12-29T20:00` | 发布日期时间；使用 `YYYY-MM-DDTHH:mm` 格式，排序与显示都依赖它 |
| `summary` | 文本 | `文章摘要……` | 摘要；发布时若为空或不存在，`blogStateChange` 会自动生成一段纯文本摘要 |
| `tags` | 多值（value 可写多个，用逗号或逐项） | `技术`、`Trilium` | 标签；发布时脚本会在「标签」下自动创建 `blogTag` 笔记并设置 `shareAlias=tag_<标签>` |
| `category` | 单值 | `技术` | 分类名；必须与某个分类笔记的 `categoryName` 一致 |
| `headerImage` | 文本 | `https://...` | 文章头图（模板预留） |
| `publish` | 布尔/文本 | `true` / `false` | 发布开关；改动它会触发 `blogStateChange` 自动归位 |
| `showComments` | 布尔/文本 | `true` | 文章页显示 Twikoo 评论 |
| `showReward` | 布尔/文本 | `true` | 文章页显示打赏二维码（需根笔记开启 `enableReward`） |
| `showShare` | 布尔/文本 | `true` | 文章页显示分享按钮与二维码（按需添加） |
| `blogPostTop` | 布尔/文本 | `true` | 首页置顶显示 |
| `shareAlias` | 文本 | `my-first-post` | 可选，自定义文章 URL 别名；不填则使用笔记 ID。全站需唯一 |

### 2. 分类准备

在「文章分类」下创建分类笔记，给它添加 label `categoryName=<分类名>`，例如 `categoryName=技术`。文章发布时脚本会按 `category` 的值查找对应分类笔记；**如果找不到同名 `categoryName`，发布脚本会报错，文章不会归位**。分类笔记可按需设置 `sorted=date`、`sortDirection=desc` 排序。

发布包里的「说说」根笔记本身带有 `categoryName=说说`，所以 `category=说说` 的说说笔记会归位到「说说」下，且不会进入「首页」文章时间线。

### 3. 发布 / 撤回流程

主题子树里的 `blogStateChange` 脚本通过模板的 `runOnAttributeChange` 关系在文章属性变化时触发：

- **发布**（`publish=true`）：
  1. 若 `summary` 为空，按正文自动生成摘要；
  2. 文章进入「首页」（`#timeLineRoot`，`category=说说` 时跳过）；
  3. 文章同时挂到 `category` 对应的分类笔记下；
  4. 按 `tags` 创建/复用「标签」下的 `blogTag` 笔记，并把文章挂入这些标签笔记。
- **撤回**（`publish=false`）：把文章从「首页」和分类、标签中移出，移动到「未发表」（`#unpublishedRoot`）；重新设为 `true` 会再次归位。

注意事项：

- 必须先在 Trilium 里创建好对应分类笔记再发布文章。
- 不要手动把文章直接放在错误层级后改其它属性，归位逻辑依赖 `publish` 变化触发。
- 置顶、排序和首页卡片数量由模板读取，修改后刷新分享页面即可。

### 4. 说说动态

在「说说」下新建子笔记（可直接编辑正文，支持短文本和图片），添加 `date` label（`YYYY-MM-DDTHH:mm`）和 `publish` 属性按需发布。模板首页会读取「说说」下最新的可见子笔记，点击「说说」进入 `recentActivity` 页面。给说说设置 `category=说说` 时不会出现在文章时间线。

### 5. 文章标签与标签云

- 发布文章时脚本自动维护「标签」下的标签笔记：每个标签笔记带 `blogTag=<标签名>`、`shareAlias=tag_<标签名>`。
- 手动创建标签：在「标签」下新建笔记，标题写标签名，设置 `blogTag=<标签名>` 与 `shareAlias=tag_<标签名>`，再把文章作为子笔记挂进去（可见子笔记数量会作为文章数统计）。
- 首页「全部标签」区域支持按字母分组、字母导航、标签搜索和清除；「全部 →」链接到隐藏的 `标签云` 页（`shareAlias=tagCloud`）。

### 6. 推荐阅读

在「推荐阅读」下放入想要推荐的笔记（可见子笔记，按顺序取前 3 个），并在「我的博客」上添加 `enableRecommendedReading`。没有子笔记时卡片不显示。

### 7. 归档页

「DIY导航栏 → 归档」自动读取「首页」全部可见子笔记，按 `date` 展示，并提供显示/隐藏摘要开关；无需手动维护归档列表。

### 8. 友链页

打开「DIY导航栏 → 友链」笔记，将其内容切换为 JSON 编辑（笔记类型为 JSON/代码）后写入如下对象；每个键是一条友链，`myTitle`/`myLink`/`myImg`/`myDes` 是页面底部「我的友链」信息：

```json
{
  "Example": { "title": "示例博客", "link": "https://example.com/", "img": "https://example.com/avatar.png", "des": "一个示例站点" },
  "Another": { "title": "另一个朋友", "link": "https://another.example.com/", "img": "", "des": "简述" }
}
```

- 友链头像 URL 为空或加载失败时，页面回退显示名称首字，不会出现破图。
- 页面解析前会去除 JSON 中的空白字符，`img` 为空时直接走首字回退；建议 JSON 值中不要写多余空格。
- 「DIY导航栏 → 友链」本身的 labels（`notes`、`myTitle`、`myLink`、`myImg`、`myDes`）用于页面底部的友链声明/我的友链/格式说明区域，可按需修改；`notes` 为友链申请说明文本。

### 9. 留言板

「DIY导航栏 → 留言板」默认带 `showComments`，配置好 `enableTwikoo` + `envId` 后即加载 Twikoo 评论区；留言板沿用原主题的 Twikoo 默认样式。欢迎语可直接编辑该笔记正文。

### 10. 关于页

直接编辑「DIY导航栏 → 关于」笔记正文即可，支持常规文本、链接和图片；其 `shareAlias=about` 用于访问入口。

### 11. 自定义导航栏

「DIY导航栏」下可自由增加/调整可见子笔记作为导航项，每个导航项通常需要：

- `categoryName`：对应模板页面类型（`归档`、`留言板`、`友链`、`关于`、`访客统计`、`标签云`）或普通页面标题；
- `shareAlias`：URL 别名，如 `timeline`、`messageBoard`、`fLinks`、`about`、`stats`、`tagCloud`；
- `iconClass`：Boxicons 图标类名，如 `bx bx-archive`；
- 外部链接项加 `shareExternalLink=<完整 URL>`。

### 12. 标签云页

发布包已包含隐藏页面 `标签云`（`categoryName=标签云`、`shareAlias=tagCloud`、`shareHiddenFromTree`），不需要在导航栏展示；首页「全部 →」可进入。若需要直接开放 URL，可去掉 `shareHiddenFromTree`。

## 从源码修改并重新打包

### 文件对应关系

| 源文件 | 作用 |
|---|---|
| `src/Ankia-Theme.ejs` | 页面模板（首页、文章、归档、友链、留言板、关于、访客统计、标签云等分支） |
| `src/Ankia-Theme.min.css` | 站点样式（桌面 + 移动端响应式） |
| `src/Ankia-Theme.min.js` | 站点交互脚本（搜索、看板娘、日历、四季飘花、分享、Umami 取数、热力图等） |
| `src/toc_item.ejs` | 文章 TOC 片段 |
| `src/blogStateChange.js` | 文章发布/撤回脚本 |
| `src/assets/**` | 默认图片、离线看板娘/农历/qrcode、Prism、模板 HTML |

### 重新生成导入包

需要 Node.js（建议 18+，构建脚本只用 Node 内置模块，不需要 `npm install`）：

```bash
node scripts/build-release.js
```

脚本会读取 `src/` 素材并重新生成 `dist/Ankia-Theme-Modify.zip`，同时做附件完整性与 relations 目标存在性校验。生成后可以在干净的 Trilium 测试库里导入验证。

### 修改模板 / 样式 / 脚本后同步线上

线上 Trilium 实际使用的是模板笔记、`shareCss` 和 `shareJs` 三个笔记的内容，不会自动读取本仓库文件。同步方式有两种：

1. 打开对应笔记（`Ankia-Theme.ejs`、`Ankia-Theme.min.css`、`Ankia-Theme.min.js`、`toc_item`、`blogStateChange`），用「编辑」覆盖内容；
2. 或者在 Trilium 中重新导入 `dist/Ankia-Theme-Modify.zip` 到测试库验证后再手动同步到线上。

模板中的静态资源版本参数当前为 `?v=20261229`；如果只改 CSS/JS 并直接覆盖线上内容，请同步更新该版本号（或强制刷新浏览器缓存），避免访客继续加载旧文件。

### 离线附件说明

发布包内模板附件的标题必须与 EJS 中 `_ankAttUrl` 候选标题保持一致，否则看板娘或农历会回退失败：

- `ankia-l2d-lunar.min.js`
- `ankia-l2d-lib.mjs`
- `ankia-l2d-koharu.model.json`
- `ankia-l2d-koharu.physics.json`
- `ankia-l2d-koharu.moc`
- `ankia-l2d-texture_00.png`
- `ankia-l2d-idle.mtn`、`ankia-l2d-01.mtn` … `ankia-l2d-09.mtn`

手工上传附件时请不要改这些标题。

## 常见问题

**1. 导入后页面没有样式 / 布局错乱**
确认导入的是完整 `dist/Ankia-Theme-Modify.zip`，且「我的博客」根笔记有 `#shareRoot`，`Ankia-Theme` 模板笔记的 `shareTemplate`、`shareCss`、`shareJs` 三个关系指向正确；若站点此前有别的分享根，先移除旧 `#shareRoot`。另确认导入时未启用 Safe import。

**2. 看板娘、农历或二维码没有显示**
确认主题子树里附件齐全且标题未被修改（见「离线附件说明」）；看板娘和农历模块不应依赖在线 CDN。浏览器控制台若提示附件 404，重新导入发布包并清理浏览器缓存。

**3. 顶部搜索无结果**
搜索请求的是 Trilium 分享接口 `/api/notes?search=关键词&ancestorNoteId=<首页ID>`，只会检索「首页」子树内的已分享笔记。确认文章已发布并归位到「首页」下、根笔记有 `shareRoot`。搜索词为空或点击空白处会收起面板，已有搜索词时重新聚焦会再次展示。

**4. 访客统计页/首页访客卡不显示**
检查「我的博客」上 `umamiBaseUrl`、`umamiWebsiteId`、`umamiToken` 三个 label 是否都非空；三者缺一即整体隐藏。再检查 `umamiBaseUrl` 能否从浏览器直接访问、分享 token 是否有效、Umami 是否允许跨域。

**5. 评论/最新评论不显示**
检查 `enableTwikoo`、`envId`；需要评论的文章/页面要有 `showComments`；若首页最新评论不显示但希望显示，确认未设置 `disableLatestCommentPane`，并检查 Twikoo 脚本 CDN 是否可访问。阅读量还需 `enableVisitors`。

**6. 打赏二维码不显示或替换后没变化**
根笔记需有 `enableReward`，文章需有 `showReward`，且根笔记 relations `wechatPay`、`aliPay` 指向存在的图片笔记。替换图片请用「上传新版本」并保持标题为 `微信收款码` / `支付宝收款码`。

**7. 友链不显示或 JSON 报错**
检查友链笔记内容是合法 JSON 对象，每个条目包含 `title`、`link`、`img`、`des`；JSON 内不要使用注释或尾逗号。头像加载失败会自动显示首字。

**8. 发布文章后没有出现在首页/分类**
确认已有 `categoryName` 等于文章 `category` 的分类笔记；确认 `publish` 从 `false` 变为 `true` 时属性变化触发了 `blogStateChange`；若脚本未执行，检查 `博文模板` 的 `runOnAttributeChange` 关系是否还在。

**9. 微博热搜卡片空白**
主题仓库不包含 `/wbhot` 后端，需要在自己的博客域名下部署同源接口并返回 `{"data":[...]}`（字段 `Ranking`、`Title`、`Hot`、`Link`）。不需要该卡片时隐藏 `#wbHotCard` 即可，不影响其它模块。

**10. 修改了 CSS/JS 但线上没生效**
线上不会读取仓库文件；需要把改动同步到 Trilium 对应笔记内容。另外模板里的 `?v=20261229` 版本参数不变时浏览器可能使用旧缓存，覆盖内容后更新版本号并刷新。

## 原版与许可

- 原版主题：[dvai/Ankia-Theme](https://github.com/dvai/Ankia-Theme)（Apache-2.0，© 东东）。
- 本仓库为修改版，沿用原仓库许可；第三方资源（oh-my-live2d、koharu 模型、lunar-javascript、qrcodejs、PrismJS、Viewer.js、Twikoo 等）分别遵循其原始许可。
- 请勿将个人 Twikoo `envId`、Umami token、站点验证码、私人后端地址等敏感配置提交到公开仓库或发布包中。