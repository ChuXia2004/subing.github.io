/* Owl's Atelier 图片路径配置
 * ── 替换图片时，优先保持文件名不变；若改名，请同步修改下方路径。
 * ── 作品区标题、简介文案统一在 index.html 中修改。
 */
window.OWL_ATELIER_IMAGES = {
  site: {
    brand: "苏饼 · ATELIER",
    worksTitle: "拾光小展",
    worksSub: "A little exhibition of colors, characters & stories."
  },

  homeBackground: "assets/images/home/background.jpg",
  character: "assets/images/home/character.webp",
  avatar: "assets/images/profile/avatar.webp",

  /* 大型作品展示：数量可增删，布局会自动重排（PC 三列错落 / 手机两列错落） */
  gallery: [
    { src: "assets/images/gallery/work-01.webp", title: "圣诞夜", type: "贺图插画" },
    { src: "assets/images/gallery/work-02.webp", title: "玫瑰与鲜血", type: "角色插画" },
    { src: "assets/images/gallery/work-03.webp", title: "新春贺图", type: "贺图插画" },
    { src: "assets/images/gallery/work-04.webp", title: "新形象 · 头像", type: "头像插画" },
    { src: "assets/images/gallery/work-05.webp", title: "小fa朵实验室", type: "角色插画" },
    { src: "assets/images/gallery/work-06.webp", title: "星夜女巫", type: "角色插画" },
    { src: "assets/images/gallery/work-07.webp", title: "双人 · 夜谈", type: "双人插画" },
    { src: "assets/images/gallery/work-08.webp", title: "夏日 · Bear Ice Cream", type: "角色插画" },
    { src: "assets/images/gallery/work-09.webp", title: "新形象 · LIVE2D", type: "角色设计" },
    { src: "assets/images/gallery/work-10.webp", title: "抱枕 · 赤蝶", type: "抱枕设计" },
    { src: "assets/images/gallery/work-11.webp", title: "抱枕 · 甜梦", type: "抱枕设计" },
    { src: "assets/images/gallery/work-12.webp", title: "角色 · LIVE2D", type: "角色设计" }
  ],


  collections: [
    { title: "头像小收藏", type: "头像", dir: "assets/images/collection/avatars/", ext: "webp", count: 7 },
    { title: "表情小收藏", type: "表情包", dir: "assets/images/collection/emotes/", ext: "webp", count: 3 },
    { title: "立牌小收藏", type: "亚克力立牌", dir: "assets/images/collection/standee/", ext: "webp", count: 3 }
  ],

  ending: "assets/images/ending/ending.webp"   // 结尾插图（页面最后那张）
};
