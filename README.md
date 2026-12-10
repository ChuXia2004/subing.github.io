# Owl's Atelier · 苏饼插画作品集

一个纯静态的单页作品集，无框架、无构建步骤，图片与字体随仓库一起托管。

## 本地预览

双击 `index.html`。若浏览器拦截本地资源，可在本目录运行：

```bash
python3 -m http.server 8000   # 然后访问 http://localhost:8000
```

## 部署到 GitHub Pages

1. 把本目录**里面的内容**推到仓库根目录（`index.html` 在最外层）
2. Settings → Pages → Source 选 `main` 分支、`/ (root)`
3. 等一分钟，访问 `https://<用户名>.github.io/<仓库名>/`

## 目录

```
index.html            页面结构与文案
config/images.js      唯一的配置：图片路径、作品标题/类型、收藏分组
assets/css/style.css  配色变量、内嵌字体、布局与动画
assets/js/main.js     交互：主题、放大查看、收藏轮播、滚动进场
assets/images/        全部图片，按用途分目录，每个目录都有 README
```

## 交互

- **作品墙**：点击画框从缩略图等比放大到完整原图，其余画框弹性收缩让位；点任意位置（含图片本身）或按 Esc 返回
- **小收藏**：点开系列图，左右箭头 / 滑动 / 键盘 ←→ 环形切换；点空白或 ✕ 关闭
- **主题**：右上角三态「跟随系统 → 浅色 → 深色」

## 换图速查

| 想改 | 改哪里 |
|---|---|
| 作品图 / 标题 | 替换 `assets/images/gallery/work-XX.jpg`；标题在 `config/images.js` 的 `gallery` |
| 收藏图 | 按 `01、02…` 放进 `collection/*/`，再把该分类 `count` 改成实际张数 |
| 头像 / 立绘 / 结尾图 | 保持文件名替换 |
| 配色 | `assets/css/style.css` 顶部 `:root` 与 `html.night` |
| 动画手感 | `assets/js/main.js` 顶部的 `OPEN_MS`、`SIB_*` |

## 图片规范（重要）

为了加载速度，所有图片统一用 **WebP**：

| 类型 | 长边 | 质量 | 单张目标 |
|---|---|---|---|
| 作品 `gallery/` | 1600 | 84 | ≤ 350 KB |
| 收藏 `collection/` | 1100 | 84 | ≤ 180 KB |
| 头像 `profile/` | 400 | 88 | ≤ 60 KB |
| 立绘 `home/character` | 1400 | 88 | ≤ 200 KB |
| 结尾 `ending/` | 500 | 88 | ≤ 40 KB |

新增图片时按这个导出，再替换同名文件即可（换扩展名的话记得同步 `config/images.js`）。
