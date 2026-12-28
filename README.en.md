# Three Kingdoms Atlas · 三国图志

[简体中文](README.md) · English　|　**[Explore the atlas ↗](https://www.babyplanetai.com/learn.html?id=sanguo)**　|　[License](LICENSE) · [Credits](NOTICE.md)

Read *Romance of the Three Kingdoms* alongside the historical *Records of the Three Kingdoms*. Start with a person, a place or a passage and see how two accounts tell the same story. The interface and reading material are in Chinese.

[![Open the atlas from a painted river landscape](assets/images/illustrations/home-hero.webp)](https://www.babyplanetai.com/learn.html?id=sanguo)

> **Noncommercial study and modification are welcome.** Commercial use of original project code or assets requires prior written permission from the relevant rights holder. Wikisource texts, fonts, map data and other third-party materials retain [their own terms](NOTICE.md).

## Two ways in

**Did Liu Bei, Guan Yu and Zhang Fei swear an oath in a peach garden?** Open the pop-up book in Chapter 1. Turn to the oath scene and select 来源对读 to compare sources. Then read Guan Yu’s biography in Volume 36 of the *Records*. How does the historian describe the bond between the three men?

**What changed at Red Cliffs?** Open the Red Cliffs essay under 问题专题 and compare the positions of Cao Cao, Zhou Yu, Liu Bei and Zhuge Liang. Set the map to 208 CE, follow the river to Red Cliffs, then return to Chapters 43–50 of the novel.

## Feature status

| Explore | What you’ll find | Status |
| --- | --- | :---: |
| Library | All 120 chapters of the novel with individual covers, plus 65 volumes of the *Records* with Pei Songzhi’s commentary. Search a passage to jump to its section in the novel. | ✅ Available |
| Picture books | The first 20 chapters retold in 143 illustrated scenes with optional pinyin, links to the original and printable pages. Chapter 1 also has a 3D pop-up book. | ✅ Available |
| People | Browse 1,241 entries for people, names and groups. Filter 220 relationships by chapter or historical period. | ✅ Available |
| Maps | Follow 20 figures across 89 places, switch between a painted landscape and 3D terrain, and trace events to their sources. | ✅ Available |
| Essays | Explore 12 questions about decisions, battles, geography and differences between fiction and history. | ✅ Available |
| Night gathering · Preview | Choose from 11 figures, switch periods and explore suggested questions and biographies. | ✅ Available |
| Night gathering · Conversation | Ask a figure your own questions and see how they might respond at that point in their life. | 🗓️ Planned |

![Five figures gather by lamplight in an imagined scene](assets/images/illustrations/dialogue-night.webp)

## Run locally

Download and extract the repository or clone it with Git. If you already have the files, run the last command from the directory containing `index.html`.

```sh
git clone https://github.com/ligumax/sanguo-tuzhi.git
cd sanguo-tuzhi
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [http://127.0.0.1:8000/](http://127.0.0.1:8000/). On Windows, use `py -m http.server 8000 --bind 127.0.0.1`. Press Ctrl+C in the terminal to stop the server.

The site uses HTML, CSS and JavaScript with no package installation, build step or account required. Serve it over HTTP so the browser can load JSON files on demand. A WebGL 2 browser is recommended for the terrain and pop-up book.

- Reading, search, illustrations and maps work offline once the local server is running. The film poster opens the live site. The film and external references need an internet connection.
- Font size and pinyin preferences last only for the current page session. Check for search terms in the URL before sharing a link.

## Find your way around the code

| Area | Files |
| --- | --- |
| Layout and navigation | [index.html](index.html), [app.js](app.js), [styles.css](styles.css) |
| Readers and search | [reader.js](reader.js), [history-reader.js](history-reader.js), [search.js](search.js) |
| Picture books | [picturebook.js](picturebook.js), [picturebook-turn.js](picturebook-turn.js), [peach-stage.js](peach-stage.js) |
| Relationships and terrain | [people-star.js](people-star.js), [map-explorer.js](map-explorer.js), [scroll-world.js](scroll-world.js) |
| Text, art and credits | [Reading data](data/public), [assets](assets), [source records](data/public/credits.js) |

## Sources and permissions

Portraits and landscapes are artistic interpretations. Modern locations and connecting lines are reading aids. They do not establish exact historical sites, borders or troop movements. Some figures are known only by name. Consult the cited texts and commentary when interpreting an entry.

The [project license](LICENSE) allows noncommercial study, modification and conditional sharing of the source. Keep the notices and identify your changes. Paid products, paid courses, advertising revenue and commercial client work require prior written authorization. You can start an inquiry in this repository’s Issues. Please keep personal contact details and confidential material out of public posts.

[Third-party terms](NOTICE.md) apply separately. The Chinese Wikisource editions, adapted roster and applicable adaptations retain [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Each chapter guide and volume links to its source revision and contributors.
