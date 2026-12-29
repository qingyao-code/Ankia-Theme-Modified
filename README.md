# Ankia-Theme-Modified
本仓库Fork自: [https://github.com/dvai/Ankia-Theme](https://github.com/dvai/Ankia-Theme)。

原仓库的说明文档与使用方法请参考上方链接。

本仓库在原项目的基础上，新增了一些功能、调整了布局、优化了用户体验，并修复了已知问题。详细更新内容如下：


## 新增功能

1、飘花效果，随着季节切换不同的落花。

2、社交方式新增CSDN博客主页、Gitee主页。

3、日历模块，实时显示当前日期、星期、农历、节假日信息，公休日和节假日会标红。

4、随机古诗，每次刷新随机获得一句古诗词。

5、页脚信息显示精确站点运行时长，可切换成粗略显示的模式。

6、文章分享功能，点击会自动复制URL链接，同时支持扫描二维码查看页面。

7、归档页面增加摘要显示，且支持切换摘要显示隐藏状态。

8、增加图片缩放查看功能。


## 结构调整

1、将说说调整到上方导航栏中。

2、隐藏分类属性。

3、博文发布时间会显示精确的日期时间。

4、点此催更功能更名为充电。

5、首页显示全部标签，并且可搜索。


## 体验优化

1、头像和背景可采用云存储外链的方式，加快加载速度。

2、推荐阅读即使开启了开关，在无内容时也不展示。

3、当文章存在摘要时，取消发布后再次发布时，不会自动重新生成摘要以免覆盖原有摘要。

4、在小屏幕下，当博主信息和菜单卡片过场时，增加滚动效果，避免溢出。

5、模版增加别名设置，可以方便地设置博文端点。


## 问题修复
1、当字数统计元素不存在时，强行显示字数会导致控制台报错。

2、修复代码笔记无法直接复制的问题。


## 导入 Trilium / 重新打包

仓库的 `dist/Ankia-Theme.zip` 是可直接导入 Trilium 的发布包（不是普通源码压缩包）。导入后会在目标位置生成一个「我的博客」笔记树，包含首页、说说、文章分类、推荐阅读、DIY 导航栏、标签、未发表和 `Ankia-Theme` 主题子树，以及离线看板娘、农历库、Prism 等资源。

- 在 Trilium 中右键目标父笔记 → 导入 → 选择 `dist/Ankia-Theme.zip`。
- 修改主题源码后重新生成发布包：

```bash
node scripts/build-release.js
```

打包脚本会读取 `src/Ankia-Theme.ejs`、`src/Ankia-Theme.min.css`、`src/Ankia-Theme.min.js`、`src/toc_item.ejs`、`src/blogStateChange.js` 与 `src/assets/` 下的离线资源，生成带 `!!!meta.json` 的 Trilium 压缩笔记。模板中的看板娘、农历和二维码附件通过附件标题动态解析 URL，导入后附件 ID 被重新分配时仍可正常加载。

### 主题配置

站点配置位于「我的博客」根笔记的标签属性中：

- 基础信息：`siteName`、`bloggerName`、`motto`、`blogStartTime`、`shareDescription`、`siteKeywords`、`blogUrl`、`announcement`。
- Umami 访客统计：填写 `umamiBaseUrl`、`umamiWebsiteId`、`umamiToken` 三个标签；任一为空时自动隐藏首页访客卡片、导航中的访客统计入口、访客统计页及统计脚本。
- Twikoo 评论：添加 `enableTwikoo` 标签，并将 `envId` 设置为 Twikoo 服务地址；留言板笔记已带 `showComments` 标签。
- 友链：编辑导航栏「友链」笔记中的 JSON 内容，并在该笔记标签中维护 `notes`、`myTitle`、`myLink`、`myImg`、`myDes`。
