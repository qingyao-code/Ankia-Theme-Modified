'use strict';

/**
 * 生成可直接导入 Trilium 的主题压缩包：dist/Ankia-Theme-Modify.zip
 *
 * Trilium 的笔记导入包不是普通文件夹压缩：
 *   1. 压缩包根目录必须有 !!!meta.json（formatVersion: 2），描述每篇笔记、属性、子节点和附件；
 *   2. 压缩包里的目录名/文件名必须与 meta 中每篇笔记的 dirFileName / dataFileName 对应；
 *   3. 离线看板娘和农历库作为模板笔记的附件写进包里，模板运行时按附件标题取 URL，
 *      这样导入后附件 ID 被重新分配也不会失效。
 *
 * 用法：node scripts/build-release.js
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const OUT_DIR = path.join(ROOT, 'dist');
const OUT_FILE = path.join(OUT_DIR, 'Ankia-Theme-Modify.zip');

// ---------------------------------------------------------------------------
// ZIP 写入（不依赖第三方包；UTF-8 文件名 + deflate）
// ---------------------------------------------------------------------------
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}

function dosTime() {
  // 固定时间戳，保证重复构建产物稳定：2026-01-01 00:00:00
  return { time: 0, date: ((2026 - 1980) << 9) | (1 << 5) | 1 };
}

function buildZip(entries) {
  const chunks = [];
  const central = [];
  let offset = 0;
  const { time, date } = dosTime();

  for (const entry of entries) {
    const name = Buffer.from(entry.name, 'utf8');
    const raw = entry.data || Buffer.alloc(0);
    const isDir = entry.name.endsWith('/');
    let method = 0;
    let payload = raw;
    if (!isDir) {
      const deflated = zlib.deflateRawSync(raw, { level: 9 });
      if (deflated.length < raw.length) {
        method = 8;
        payload = deflated;
      }
    }
    const crc = crc32(raw);
    const flags = 0x0800; // UTF-8 filename

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(flags, 6);
    local.writeUInt16LE(method, 8);
    local.writeUInt16LE(time, 10);
    local.writeUInt16LE(date, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(payload.length, 18);
    local.writeUInt32LE(raw.length, 22);
    local.writeUInt16LE(name.length, 26);
    local.writeUInt16LE(0, 28);
    chunks.push(local, name, payload);

    const cd = Buffer.alloc(46);
    cd.writeUInt32LE(0x02014b50, 0);
    cd.writeUInt16LE(20, 4);
    cd.writeUInt16LE(20, 6);
    cd.writeUInt16LE(flags, 8);
    cd.writeUInt16LE(method, 10);
    cd.writeUInt16LE(time, 12);
    cd.writeUInt16LE(date, 14);
    cd.writeUInt32LE(crc, 16);
    cd.writeUInt32LE(payload.length, 20);
    cd.writeUInt32LE(raw.length, 24);
    cd.writeUInt16LE(name.length, 28);
    cd.writeUInt16LE(0, 30); // extra
    cd.writeUInt16LE(0, 32); // comment
    cd.writeUInt16LE(0, 34); // disk
    cd.writeUInt16LE(0, 36); // internal attrs
    cd.writeUInt32LE(0, 38); // external attrs
    cd.writeUInt32LE(offset, 42);
    central.push(cd, name);

    offset += local.length + name.length + payload.length;
  }

  const centralBuf = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(centralBuf.length, 12);
  end.writeUInt32LE(offset, 16);
  end.writeUInt16LE(0, 20);

  return Buffer.concat([...chunks, centralBuf, end]);
}

// ---------------------------------------------------------------------------
// meta 辅助
// ---------------------------------------------------------------------------
function label(name, value = '', extra = {}) {
  return { type: 'label', name, value, isInheritable: !!extra.inheritable, position: extra.position ?? 10 };
}

function relation(name, value, extra = {}) {
  return { type: 'relation', name, value, isInheritable: !!extra.inheritable, position: extra.position ?? 10 };
}

/** 生成笔记 meta，并把正文/子目录文件写进 entries 清单。 */
function makeNote(def, files) {
  const {
    id, title, position = 10, type = 'text', mime,
    dataFileName, dirFileName, content, attributes = [],
    attachments = [], children = [], isExpanded = false,
    format
  } = def;
  const resolvedMime = mime || (type === 'text' ? 'text/html' : 'application/octet-stream');
  const meta = {
    noteId: id,
    notePath: [id],
    isClone: false,
    title,
    notePosition: position,
    prefix: null,
    isExpanded,
    type,
    mime: resolvedMime
  };
  if (type === 'text') meta.format = format || 'html';
  if (dataFileName) meta.dataFileName = dataFileName;
  if (dirFileName) meta.dirFileName = dirFileName;
  meta.noImport = false;
  meta.attributes = attributes;
  meta.attachments = attachments;
  if (children.length) meta.children = children;

  if (dataFileName && content !== undefined) {
    files.set(dataFileName, Buffer.isBuffer(content) ? content : Buffer.from(content, 'utf8'));
  }
  return { meta, children, dirFileName };
}

function fillNotePaths(node, ancestors = []) {
  node.notePath = [...ancestors, node.noteId];
  if (node.children) {
    for (const child of node.children) fillNotePaths(child, node.notePath);
  }
}

/** 按官方导出格式展开 ZIP 条目顺序。 */
function layoutNote(meta, files, prefix, entries) {
  if (meta.dataFileName) {
    entries.push({ name: prefix + meta.dataFileName, data: files.get(meta.dataFileName) });
  }
  for (const att of meta.attachments || []) {
    entries.push({ name: prefix + att.dataFileName, data: files.get(att.dataFileName) });
  }
  if (meta.dirFileName && meta.children) {
    const dirPrefix = prefix + meta.dirFileName + '/';
    entries.push({ name: dirPrefix, data: Buffer.alloc(0) });
    for (const child of meta.children) layoutNote(child, files, dirPrefix, entries);
  }
}

function readSrc(rel) {
  return fs.readFileSync(path.join(SRC, rel));
}

function readSrcText(rel) {
  return fs.readFileSync(path.join(SRC, rel), 'utf8');
}

// ---------------------------------------------------------------------------
// 构建笔记树
// ---------------------------------------------------------------------------
const files = new Map();
const children = [];

// 1) 说说
const dynSample = makeNote({
  id: 'ankDynS001', title: '示例说说', position: 10,
  dataFileName: 'dynamic-sample.html',
  content: '<p>欢迎使用 Ankia-Theme-Modified，这里是示例说说。你可以在 Trilium 里直接编辑或删除它。</p>',
  attributes: [label('date', '2026-01-01T12:00', { position: 10 })]
}, files).meta;

const dynRoot = makeNote({
  id: 'ankDyn0001', title: '说说', position: 10,
  dirFileName: 'dynamic',
  attributes: [
    label('categoryName', '说说'), label('sorted', 'date'), label('sortDirection', 'desc'),
    label('blogItemOrder', '1'), label('shareAlias', 'recentActivity'), label('iconClass', 'bx bx-message-rounded-detail')
  ],
  children: [dynSample]
}, files).meta;
children.push(dynRoot);

// 2) 文章分类（分类菜单已隐藏，保留结构供后续使用）
const catRoot = makeNote({
  id: 'ankCat0001', title: '文章分类', position: 20,
  attributes: [label('blogItemOrder', '2'), label('iconClass', 'bx bxs-grid-alt')]
}, files).meta;
children.push(catRoot);

// 3) 推荐阅读（默认为空，不展示卡片）
const recRoot = makeNote({
  id: 'ankRec0001', title: '推荐阅读', position: 30,
  attributes: [label('blogItemOrder', '3'), label('shareAlias', 'recommendedReading'), label('iconClass', 'bx bxs-hot')]
}, files).meta;
children.push(recRoot);

// 4) DIY 导航栏页面
const archivePage = makeNote({
  id: 'ankArchv01', title: '归档', position: 10,
  dataFileName: 'nav-timeline.html',
  content: '<p>文章归档</p>',
  attributes: [label('categoryName', '归档'), label('shareAlias', 'timeline'), label('iconClass', 'bx bx-archive')]
}, files).meta;

const messageBoardPage = makeNote({
  id: 'ankMsgBd01', title: '留言板', position: 20,
  dataFileName: 'nav-messageBoard.html',
  content: '<p>欢迎在这里留言交流。</p>',
  attributes: [label('categoryName', '留言板'), label('shareAlias', 'messageBoard'), label('showComments'), label('iconClass', 'bx bx-comment-dots')]
}, files).meta;

const friendJson = JSON.stringify({
  trilium: {
    title: 'Trilium',
    link: 'https://github.com/TriliumNext/Trilium',
    img: '',
    des: '示例友链，可直接替换为自己的链接'
  }
}, null, 4);

const friendsPage = makeNote({
  id: 'ankLinks01', title: '友链', position: 30,
  type: 'code', mime: 'application/json', dataFileName: 'nav-friends.json',
  content: friendJson,
  attributes: [
    label('categoryName', '友链'), label('shareAlias', 'fLinks'),
    label('notes', '本站友链仅为示例，可直接编辑本笔记的 JSON 内容替换。'),
    label('myTitle', '我的博客'), label('myLink', 'https://example.com'),
    label('myImg', 'https://example.com/avatar.png'), label('myDes', '博客简介'),
    label('iconClass', 'bx bx-link')
  ]
}, files).meta;

const aboutPage = makeNote({
  id: 'ankAbout01', title: '关于', position: 40,
  dataFileName: 'nav-about.html',
  content: '<h2>关于本站</h2><p>这里是示例关于页面，直接在 Trilium 中编辑这篇笔记即可替换内容。</p>',
  attributes: [label('categoryName', '关于'), label('shareAlias', 'about'), label('iconClass', 'bx bx-user')]
}, files).meta;

// 访客统计页：没有填写 Umami 三个 label 时，模板会自动隐藏导航入口并跳过统计脚本
const statsPage = makeNote({
  id: 'ankStats01', title: '访客统计', position: 50,
  attributes: [label('categoryName', '访客统计'), label('shareAlias', 'stats'), label('iconClass', 'bx bx-bar-chart-alt-2')]
}, files).meta;

// 标签云页：不在导航栏显示，但首页「全部标签 →」会通过 shareAlias=tagCloud 访问
const tagCloudPage = makeNote({
  id: 'ankTagCl01', title: '标签云', position: 60,
  attributes: [label('categoryName', '标签云'), label('shareAlias', 'tagCloud'), label('shareHiddenFromTree'), label('iconClass', 'bx bx-purchase-tag-alt')]
}, files).meta;

const navRoot = makeNote({
  id: 'ankNav0001', title: 'DIY导航栏', position: 40,
  dirFileName: 'nav',
  attributes: [label('blogItemOrder', '4'), label('iconClass', 'bx bxs-wrench')],
  children: [archivePage, messageBoardPage, friendsPage, aboutPage, statsPage, tagCloudPage]
}, files).meta;
children.push(navRoot);

// 5) 标签
const tagRoot = makeNote({
  id: 'ankTag0001', title: '标签', position: 50,
  attributes: [
    label('blogTagRoot'), label('blogItemOrder', '5'), label('categoryName', '标签'),
    label('iconClass', 'bx bx-purchase-tag')
  ]
}, files).meta;
children.push(tagRoot);

// 6) 首页（博文挂在首页下；归档、分类与首页卡片都读取这里）
const samplePost = makeNote({
  id: 'ankPost001', title: '示例文章', position: 10,
  dataFileName: 'post-example.html',
  content: [
    '<h2>欢迎使用 Ankia-Theme-Modified</h2>',
    '<p>这是一篇示例文章，用来展示首页卡片、文章详情页目录和归档页效果。你可以在 Trilium 中直接编辑或删除它。</p>',
    '<h2>自定义你的主题</h2>',
    '<ul>',
    '<li>在根笔记「我的博客」的属性里修改站点名称、博主昵称、座右铭、建站时间等。</li>',
    '<li>在「访客统计」页对应的根属性里填写 Umami 地址、网站 ID 和分享 Token 后，统计页会自动显示。</li>',
    '<li>需要评论时，在根笔记上添加 enableTwikoo 与 envId 属性即可启用 Twikoo。</li>',
    '</ul>'
  ].join('\n'),
  attributes: [
    label('date', '2026-01-01T12:00', { position: 10 }),
    label('summary', '这是一篇示例文章，介绍主题的基本配置方式。', { position: 20 })
  ]
}, files).meta;

const homeRoot = makeNote({
  id: 'ankHome001', title: '首页', position: 60,
  dirFileName: 'home',
  attributes: [
    label('shareAlias', 'Index'), label('sorted', 'date'), label('sortDirection', 'desc'),
    label('timeLineRoot'), label('categoryName', '首页'), label('blogItemOrder', '6'), label('iconClass', 'bx bxs-home')
  ],
  children: [samplePost]
}, files).meta;
children.push(homeRoot);

// 7) 未发表（隐藏）
const unpubRoot = makeNote({
  id: 'ankUnpub01', title: '未发表', position: 70,
  attributes: [label('unpublishedRoot'), label('shareHiddenFromTree'), label('blogItemOrder', '999'), label('iconClass', 'bx bxs-minus-circle')]
}, files).meta;
children.push(unpubRoot);

// 8) Ankia-Theme 主题子树（隐藏）
const tocItem = makeNote({
  id: 'ankToc0001', title: 'toc_item', position: 10,
  type: 'code', mime: 'application/x-ejs', dataFileName: 'toc_item.dat',
  content: readSrc('toc_item.ejs')
}, files).meta;

// 模板笔记的附件：看板娘 + 农历 + 二维码等离线资源
const attachmentDefs = [
  ['ankia-l2d-lunar.min.js', 'ankia-l2d-lunar.min.js', 'text/javascript', 'assets/offline/lunar.min.js'],
  ['ankia-l2d-lib.mjs', 'ankia-l2d-lib.mjs', 'text/javascript', 'assets/offline/oh-my-live2d.offline.mjs'],
  ['ankia-l2d-koharu.model.json', 'ankia-l2d-koharu.model.json', 'application/json', 'assets/offline/koharu.model.json'],
  ['ankia-l2d-koharu.physics.json', 'ankia-l2d-koharu.physics.json', 'application/json', 'assets/offline/koharu.physics.json'],
  ['ankia-l2d-koharu.moc', 'ankia-l2d-koharu.moc', 'application/octet-stream', 'assets/offline/koharu.moc'],
  ['ankia-l2d-texture_00.png', 'ankia-l2d-texture_00.png', 'image/png', 'assets/offline/texture_00.png'],
  ['ankia-l2d-idle.mtn', 'ankia-l2d-idle.mtn', 'text/plain', 'assets/offline/mtn/idle.mtn'],
  ...Array.from({ length: 9 }, (_, idx) => {
    const n = String(idx + 1).padStart(2, '0');
    return [`ankia-l2d-${n}.mtn`, `ankia-l2d-${n}.mtn`, 'text/plain', `assets/offline/mtn/${n}.mtn`];
  })
];

const templateAttachments = attachmentDefs.map(([title, safeName, mime, srcRel], idx) => {
  const dataFileName = `Ankia-Theme.ejs_${safeName}`;
  files.set(dataFileName, readSrc(srcRel));
  return {
    attachmentId: `ankL2dAtt${String(idx + 1).padStart(2, '0')}`,
    title,
    role: 'file',
    mime,
    position: (idx + 1) * 10,
    dataFileName
  };
});

const templateNote = makeNote({
  id: 'ankTpl0001', title: 'Ankia-Theme.ejs', position: 10,
  type: 'code', mime: 'application/x-ejs',
  dataFileName: 'Ankia-Theme.ejs', dirFileName: '1_Ankia-Theme.ejs',
  content: readSrc('Ankia-Theme.ejs'),
  attributes: [label('shareHiddenFromTree', '', { inheritable: true }), label('archived', '', { inheritable: true })],
  attachments: templateAttachments,
  children: [tocItem]
}, files).meta;

const cssNote = makeNote({
  id: 'ankCss0001', title: 'Ankia-Theme.min.css', position: 20,
  type: 'file', mime: 'text/css', dataFileName: 'Ankia-Theme.min.css',
  content: readSrc('Ankia-Theme.min.css'),
  attributes: [label('originalFileName', 'Ankia-Theme.min.css'), label('archived', '')]
}, files).meta;

const jsNote = makeNote({
  id: 'ankJs00001', title: 'Ankia-Theme.min.js', position: 30,
  type: 'file', mime: 'text/javascript', dataFileName: 'Ankia-Theme.min.js',
  content: readSrc('Ankia-Theme.min.js'),
  attributes: [label('originalFileName', 'Ankia-Theme.min.js'), label('archived', '')]
}, files).meta;

const stateChangeNote = makeNote({
  id: 'ankBsc0001', title: 'blogStateChange', position: 40,
  type: 'code', mime: 'application/javascript;env=backend', dataFileName: 'blogStateChange.js',
  content: readSrc('blogStateChange.js'),
  attributes: [label('archived', '')]
}, files).meta;

const articleTemplateNote = makeNote({
  id: 'ankTplArt1', title: '博文模板', position: 50,
  dataFileName: 'post-template.html',
  content: readSrc('assets/vendor/博文模板.html'),
  attributes: [
    relation('runOnAttributeChange', 'ankBsc0001'),
    label('template', ''),
    label('label:summary', 'alias=概要,single,text'),
    label('label:category', 'promoted,alias=分类,single,text'),
    label('label:tags', 'promoted,alias=标签,multi,text'),
    label('label:headerImage', 'promoted,alias=头图,single,text'),
    label('label:date', 'promoted,alias=时间,single,datetime'),
    label('iconClass', 'bx bxs-file'),
    label('label:publish', 'promoted,alias=发布,single,boolean'),
    label('showComments', ''),
    label('showReward', '')
  ]
}, files).meta;

const prismCss = makeNote({
  id: 'ankPrismC1', title: 'prism.css', position: 10,
  type: 'file', mime: 'text/css', dataFileName: 'prism.css',
  content: readSrc('assets/vendor/prism.css')
}, files).meta;

const prismJs = makeNote({
  id: 'ankPrismJ1', title: 'prism.js', position: 20,
  type: 'file', mime: 'text/javascript', dataFileName: 'prism.js',
  content: readSrc('assets/vendor/prism.js')
}, files).meta;

const prismPlugin = makeNote({
  id: 'ankPrism001', title: 'Code highlighting plugin', position: 60,
  dirFileName: 'prism',
  attributes: [label('archived', '')],
  children: [prismCss, prismJs]
}, files).meta;

const qrCodeNote = makeNote({
  id: 'ankQr00001', title: 'qrcode.min.js', position: 70,
  type: 'file', mime: 'text/javascript', dataFileName: 'qrcode.min.js',
  content: readSrc('assets/offline/qrcode.min.js'),
  attributes: [label('archived', '')]
}, files).meta;

const avatarImage = makeNote({
  id: 'ankAvtImg1', title: '博主头像', position: 10,
  type: 'image', mime: 'image/jpeg', dataFileName: 'avatar.jpg',
  content: readSrc('assets/imgs/博主头像.jpg')
}, files).meta;

const bgImage = makeNote({
  id: 'ankBgImg01', title: '主页背景', position: 20,
  type: 'image', mime: 'image/webp', dataFileName: 'homepage-bg.webp',
  content: readSrc('assets/imgs/主页背景.webp')
}, files).meta;

const logoImage = makeNote({
  id: 'ankLogoImg1', title: '博客logo', position: 30,
  type: 'image', mime: 'image/jpeg', dataFileName: 'logo.jpg',
  content: readSrc('assets/imgs/博客logo.jpg')
}, files).meta;

const wechatPayImage = makeNote({
  id: 'ankWxImg01', title: '微信收款码', position: 40,
  type: 'image', mime: 'image/webp', dataFileName: 'wechat-pay.webp',
  content: readSrc('assets/imgs/微信收款码.webp')
}, files).meta;

const alipayImage = makeNote({
  id: 'ankAliImg1', title: '支付宝收款码', position: 50,
  type: 'image', mime: 'image/webp', dataFileName: 'alipay.webp',
  content: readSrc('assets/imgs/支付宝收款码.webp')
}, files).meta;

const imgsNote = makeNote({
  id: 'ankImgs001', title: 'imgs', position: 80,
  dirFileName: 'imgs',
  children: [avatarImage, bgImage, logoImage, wechatPayImage, alipayImage]
}, files).meta;

const readmeNote = makeNote({
  id: 'ankReadme1', title: '使用说明', position: 90,
  dataFileName: 'readme.html',
  content: [
    '<h2>Ankia-Theme-Modified 使用说明</h2>',
    '<ol>',
    '<li>导入后会得到一个「我的博客」笔记树，根笔记已带 <code>#shareRoot</code> 标签；如果当前 Trilium 已经有其他分享根，请先移除旧分享根的 <code>#shareRoot</code>，或导入到干净的测试库。</li>',
    '<li>站点信息在「我的博客」的标签属性里修改：siteName、bloggerName、motto、blogStartTime、shareDescription、siteKeywords、blogUrl。</li>',
    '<li>如果使用 Umami 访客统计，在「我的博客」上填写 umamiBaseUrl、umamiWebsiteId、umamiToken 三个标签；任一为空时统计入口和统计脚本会自动隐藏。</li>',
    '<li>如果需要 Twikoo 评论，在「我的博客」上添加 enableTwikoo 标签，并把 envId 设置为 Twikoo 服务地址。</li>',
    '<li>文章发布使用主题子树中的「博文模板」，分类笔记放在「文章分类」下并设置 categoryName；详细用法见仓库 README。</li>',
    '<li>看板娘、农历库、二维码、Prism 等离线资源已作为模板笔记的附件打进压缩包，无需额外上传。</li>',
    '</ol>'
  ].join('\n'),
  attributes: [label('shareHiddenFromTree'), label('archived', '')]
}, files).meta;

const themeRoot = makeNote({
  id: 'ankTheme01', title: 'Ankia-Theme', position: 80,
  dirFileName: 'theme',
  attributes: [label('shareHiddenFromTree'), label('blogItemOrder', '9999')],
  children: [templateNote, prismPlugin, cssNote, jsNote, stateChangeNote, articleTemplateNote, qrCodeNote, imgsNote, readmeNote]
}, files).meta;
children.push(themeRoot);

// 根笔记「我的博客」
const rootAttrs = [
  relation('shareJs', 'ankJs00001', { inheritable: true, position: 10 }),
  relation('shareTemplate', 'ankTpl0001', { inheritable: true, position: 20 }),
  relation('shareCss', 'ankCss0001', { inheritable: true, position: 30 }),
  label('newNotesOnTop', '', { inheritable: true, position: 40 }),
  relation('shareFavicon', 'ankLogoImg1', { inheritable: true, position: 50 }),
  relation('prismCSS', 'ankPrismC1', { inheritable: true, position: 60 }),
  relation('prismJS', 'ankPrismJ1', { inheritable: true, position: 70 }),
  relation('qrCodeJS', 'ankQr00001', { inheritable: true, position: 75 }),
  label('iconClass', 'bx bx-highlight', { position: 90 }),
  label('shareRoot', '', { position: 100 }),
  label('siteName', '我的博客', { position: 110 }),
  label('bloggerName', '博主昵称', { position: 120 }),
  label('blogStartTime', '2024-01-01T00:00', { position: 130 }),
  label('motto', '做有趣的事，写想写的字。', { position: 140 }),
  relation('bloggerAvatar', 'ankAvtImg1', { position: 150 }),
  relation('homepageBG', 'ankBgImg01', { position: 160 }),
  relation('wechatPay', 'ankWxImg01', { position: 165 }),
  relation('aliPay', 'ankAliImg1', { position: 166 }),
  label('shareDescription', '输入你的网站介绍', { inheritable: true, position: 170 }),
  label('siteKeywords', '博客,技术,生活', { position: 180 }),
  label('sorted', 'blogItemOrder', { position: 190 }),
  label('showDetailTime', 'true', { position: 200 }),
  label('enablePersonalDynamic', '', { position: 210 }),
  label('enableRecommendedReading', '', { position: 220 }),
  label('enableCalendar', '', { position: 230 }),
  label('umamiBaseUrl', '', { position: 240 }),
  label('umamiWebsiteId', '', { position: 250 }),
  label('umamiToken', '', { position: 260 }),
  // 以下是属性编辑器里的字段说明（label:* 不会影响模板取值）
  label('label:siteName', 'promoted,alias=网站名称,single,text', { position: 300 }),
  label('label:bloggerName', 'promoted,alias=博主昵称,single,text', { position: 310 }),
  label('label:bloggerAvatar', 'promoted,alias=头像外链,single,text', { position: 320 }),
  label('label:motto', 'promoted,alias=座右铭,single,text', { position: 330 }),
  label('label:blogStartTime', 'promoted,alias=建站时间,single,datetime', { position: 340 }),
  label('label:homepageBG', 'promoted,alias=背景图片外链,single,text', { position: 350 }),
  label('label:announcement', 'promoted,alias=公告,single,text', { position: 360 }),
  label('label:shareDescription', 'promoted,alias=分享描述,single,text', { position: 370 }),
  label('label:siteKeywords', 'promoted,alias=网页关键词,single,text', { position: 380 }),
  label('label:blogUrl', 'promoted,alias=站点完整地址,single,text', { position: 390 }),
  label('label:showDetailTime', 'promoted,alias=页脚显示详细建站时间,,boolean', { position: 400 }),
  label('label:umamiBaseUrl', 'promoted,alias=Umami 地址,single,text', { position: 410 }),
  label('label:umamiWebsiteId', 'promoted,alias=Umami 网站 ID,single,text', { position: 420 }),
  label('label:umamiToken', 'promoted,alias=Umami 分享 Token,single,text', { position: 430 }),
  label('label:enableTwikoo', 'promoted,alias=启用 Twikoo 评论,,boolean', { position: 440 }),
  label('label:envId', 'promoted,alias=Twikoo 环境地址,single,text', { position: 450 }),
  label('label:showComments', 'promoted,alias=显示评论,,boolean', { position: 460 }),
  label('label:enableReward', 'promoted,alias=开启打赏,,boolean', { position: 470 }),
  label('label:showReward', 'promoted,alias=文章显示打赏,,boolean', { position: 480 })
];

const rootNote = makeNote({
  id: 'ankRoot001', title: '我的博客', position: 340,
  dirFileName: 'blog',
  attributes: rootAttrs,
  children
}, files).meta;

fillNotePaths(rootNote);

// 修正 note.id 引用：makeNote 返回的是 meta 对象，direct children 是 meta 数组；为其补充父路径时已递归处理。
// 生成 files map 中只保留实际用到的文件，按 meta 展开写入 ZIP。
const metaFile = {
  formatVersion: 2,
  appVersion: '0.109.0',
  files: [rootNote]
};

const entries = [];
entries.push({
  name: '!!!meta.json',
  data: Buffer.from(JSON.stringify(metaFile, null, 2), 'utf8')
});
layoutNote(rootNote, files, '', entries);

// 完整性校验：meta 引用的文件必须全部存在且被写入
function assertIntegrity(meta, files) {
  if (meta.dataFileName && !files.has(meta.dataFileName)) throw new Error('缺少笔记文件: ' + meta.dataFileName);
  for (const att of meta.attachments || []) {
    if (!files.has(att.dataFileName)) throw new Error('缺少附件文件: ' + att.dataFileName);
  }
  for (const child of meta.children || []) assertIntegrity(child, files);
}
assertIntegrity(rootNote, files);
const allNoteIds = new Set();
(function collectIds(note) {
  allNoteIds.add(note.noteId);
  for (const child of note.children || []) collectIds(child);
})(rootNote);
(function checkRelations(note) {
  for (const attr of note.attributes || []) {
    if (attr.type === 'relation' && !allNoteIds.has(attr.value) && !attr.value.startsWith('_') && attr.value !== 'root') {
      throw new Error(`关系 ${attr.name} 指向不存在的笔记: ${attr.value}`);
    }
  }
  for (const child of note.children || []) checkRelations(child);
})(rootNote);

fs.mkdirSync(OUT_DIR, { recursive: true });
const zip = buildZip(entries);
fs.writeFileSync(OUT_FILE, zip);

console.log(`已生成 ${OUT_FILE}`);
console.log(`笔记数: ${entries.filter((e) => e.name !== '!!!meta.json' && !e.name.endsWith('/')).length} 个文件条目，ZIP 大小: ${zip.length} 字节`);
console.log(`模板附件: ${templateAttachments.length} 个`);