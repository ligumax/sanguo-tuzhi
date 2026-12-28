# 三国图志

简体中文 · [English](README.en.md)　｜　**[在线体验 ↗](https://www.babyplanetai.com/learn.html?id=sanguo)**　｜　[使用许可](LICENSE) · [资料来源](NOTICE.md)

一边读《三国演义》，一边翻《三国志》。从一个人、一座城或一句原文出发，看看小说和史书怎样讲述同一件事。

[![三国图志的山水长卷，点击进入在线体验](assets/images/illustrations/home-hero.webp)](https://www.babyplanetai.com/learn.html?id=sanguo)

> **欢迎非商业学习与修改。** 使用本项目原创代码或自有素材进行商业活动，须事先取得相应权利人的书面授权。维基文库文本、字体、地图数据等各自遵循原许可。[查看适用范围](NOTICE.md)

## 从哪儿读起

**想知道刘备、关羽、张飞有没有在桃园结义？** 打开故事馆第一回的立体绘本，翻到结义一幕，点「来源对读」。再看《三国志》卷三十六的《关羽传》，找找史书里怎样形容三人的交情。

**想知道赤壁之战改变了什么？** 进入「问题专题」，对照曹操、周瑜、刘备和诸葛亮的处境。把地图拨到 208 年，沿着江面找赤壁，再回到小说第四十三至五十回看故事怎样展开。

## 功能进度

| 入口 | 可以探索的内容 | 进度 |
| --- | --- | :---: |
| 故事馆 | 《三国演义》120 回原文与独立回封，《三国志》65 卷正文与裴松之注。搜索一句话，可直接跳到小说对应分节。 | ✅ 已上线 |
| 儿童绘本 | 前 20 回共 143 幕白话故事，支持拼音、翻页、回查原文和打印。第一回另有《桃园结义》立体绘本。 | ✅ 已上线 |
| 人物与星图 | 1,241 个人物、名号与群体条目，220 条关系。可按小说回目或史料年代筛选。 | ✅ 已上线 |
| 地图 | 89 个地点，20 位人物的足迹。可切换山水绘卷与立体地形，沿时间轴查看事件依据。 | ✅ 已上线 |
| 问题专题 | 12 个问题，涵盖人物抉择、战局、地理和小说与史实的比较。 | ✅ 已上线 |
| 三国夜话 · 情境预览 | 从 11 位人物中选一位，切换时期，阅读引导问题和人物生平。 | ✅ 已上线 |
| 三国夜话 · 人物对话 | 自己输入问题，与所选时期的三国人物展开对话。 | 🗓️ 排期中 |

![三国夜话，五位人物围灯对坐的文学想象](assets/images/illustrations/dialogue-night.webp)

## 在自己的电脑上运行

下载并解压仓库，或使用 Git 克隆。已下载的读者可直接在包含 `index.html` 的目录运行第三行命令。

```sh
git clone https://github.com/ligumax/sanguo-tuzhi.git
cd sanguo-tuzhi
python3 -m http.server 8000 --bind 127.0.0.1
```

打开 [http://127.0.0.1:8000/](http://127.0.0.1:8000/)。Windows 可用 `py -m http.server 8000 --bind 127.0.0.1`。在终端按 Ctrl+C 停止。

网页使用原生 HTML、CSS 和 JavaScript，无需安装前端依赖、构建或注册账号。正文按需读取 JSON 文件，直接双击 HTML 可能无法加载。立体地图和立体绘本建议使用支持 WebGL 2 的浏览器。

- 正文、检索、插画和地图可在启动静态服务后离线使用。首页影片《一卷三国》通过封面进入体验站观看。影片和外部史料链接需要联网。
- 字号和拼音开关只在当前页面保留。分享网址前，请留意地址中是否包含搜索词。

## 阅读源码

| 想修改的部分 | 入口 |
| --- | --- |
| 页面结构与路由 | [index.html](index.html)、[app.js](app.js)、[styles.css](styles.css) |
| 双书阅读、全文检索 | [reader.js](reader.js)、[history-reader.js](history-reader.js)、[search.js](search.js) |
| 绘本与翻页 | [picturebook.js](picturebook.js)、[picturebook-turn.js](picturebook-turn.js)、[peach-stage.js](peach-stage.js) |
| 关系星图与立体地图 | [people-star.js](people-star.js)、[map-explorer.js](map-explorer.js)、[scroll-world.js](scroll-world.js) |
| 正文、图像和署名 | [公开数据](data/public)、[插画与资源](assets)、[来源记录](data/public/credits.js) |

## 引用与授权

人物画和地图含艺术想象。地点对应和路线用于辅助阅读，不能据此确定古城精确位置、历史疆界或行军路线。部分人物只留有姓名线索，请结合原文和注文判断。

[项目许可](LICENSE)允许非商业学习、修改和按条件分享源码。请保留署名和许可，说明你的改动。收费产品、付费课程、广告变现和商业交付须先获书面授权。可以在本仓库的 Issues 中简述用途发起咨询，请勿公开个人联系方式或保密资料。

[第三方来源和许可](NOTICE.md)单独适用。中文维基文库贡献者整理的电子文本、相关名录及适用的改编沿用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.zh-hans)。你可以在每回导读与各卷末尾查阅底本和贡献者记录。
