# config

`images.js` 是站点唯一的配置文件，页面加载时读取它。

| 字段 | 作用 |
|---|---|
| `site` | 品牌名、作品区标题与副标题 |
| `homeBackground` / `character` | 首页背景图、角色立绘 |
| `avatar` | 关于区头像 |
| `ending` | 结尾插图 |
| `gallery` | 拾光小展的作品列表，每条 `{ src, title, type }`，顺序即展示顺序 |
| `collections` | 三个小收藏：`{ title, type, dir, ext, count }` |

修改作品只改这个文件，不要去动 `main.js`。
