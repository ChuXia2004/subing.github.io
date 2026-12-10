# css

`style.css` 是全站唯一样式表。

- 顶部 `:root` 与 `html.night` 是**浅色 / 夜间两套配色变量**，改色只改这里
- `@font-face` 里的三个字体是 **base64 内嵌**，不依赖外部文件，也不需要联网
- 动画相关：`--ease`、`OPEN_MS`（时长在 JS 里）、`SIB_*`（挤压参数在 JS 里）
- 响应式断点：`@media(max-width:760px)`
