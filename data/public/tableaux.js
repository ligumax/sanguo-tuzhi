window.SANGUO_TABLEAUX = {
  "source": {
    "type": "art",
    "title": "一卷三国 · 史事意绘",
    "note": "取材自所选事件及人物足迹。人物造型、队伍、数量、景物、光色和动作均为艺术想象，连线只示地点关联或先后。"
  },
  "mesh": "assets/models/scroll-miniatures.bin",
  "flow": "assets/images/geography/scroll-flow.png",
  "trees": "assets/images/geography/scroll-groves.png",
  "paintings": {
    "01-chibi": "assets/images/illustrations/scroll-scenes/01-chibi.webp",
    "02-exodus": "assets/images/illustrations/scroll-scenes/02-exodus.webp",
    "03-guandu": "assets/images/illustrations/scroll-scenes/03-guandu.webp",
    "04-flood": "assets/images/illustrations/scroll-scenes/04-flood.webp",
    "05-uprising": "assets/images/illustrations/scroll-scenes/05-uprising.webp",
    "06-court": "assets/images/illustrations/scroll-scenes/06-court.webp",
    "07-journey": "assets/images/illustrations/scroll-scenes/07-journey.webp",
    "08-visit": "assets/images/illustrations/scroll-scenes/08-visit.webp",
    "09-pass": "assets/images/illustrations/scroll-scenes/09-pass.webp",
    "10-surrender": "assets/images/illustrations/scroll-scenes/10-surrender.webp",
    "11-river": "assets/images/illustrations/scroll-scenes/11-river.webp",
    "12-vigil": "assets/images/illustrations/scroll-scenes/12-vigil.webp"
  },
  "scenes": {
    "yellow-turbans": {
      "name": "黄巾聚众",
      "kind": "rally",
      "lead": "张角",
      "light": "dawn",
      "art": "05-uprising",
      "tone": "ochre",
      "regional": true
    },
    "dong-zhuo-enters": {
      "name": "车骑入京",
      "kind": "entry",
      "lead": "董卓",
      "light": "dust",
      "tone": "iron"
    },
    "coalition-and-move": {
      "name": "西迁长安",
      "kind": "caravan",
      "lead": "汉献帝",
      "light": "dusk",
      "art": "07-journey",
      "route": [
        "洛阳",
        "长安"
      ],
      "tone": "red"
    },
    "dong-zhuo-killed": {
      "name": "长安惊变",
      "kind": "coup",
      "lead": "吕布",
      "light": "dusk",
      "tone": "iron"
    },
    "liu-bei-xuzhou": {
      "name": "入主徐州",
      "kind": "entry",
      "lead": "刘备",
      "light": "dawn",
      "tone": "jade"
    },
    "emperor-to-xu": {
      "name": "奉驾东行",
      "kind": "caravan",
      "lead": "汉献帝",
      "light": "autumn",
      "art": "07-journey",
      "route": [
        "洛阳",
        "许都"
      ],
      "tone": "gold"
    },
    "yuan-shu-emperor": {
      "name": "寿春称帝",
      "kind": "court",
      "lead": "袁术",
      "light": "dawn",
      "art": "06-court",
      "tone": "ochre"
    },
    "lu-bu-xiapi": {
      "name": "下邳围城",
      "kind": "siege",
      "lead": "吕布",
      "light": "frost",
      "tone": "iron"
    },
    "sun-quan-succeeds": {
      "name": "江东易主",
      "kind": "audience",
      "lead": "孙权",
      "light": "rain",
      "tone": "red",
      "regional": true
    },
    "guandu": {
      "name": "乌巢火起",
      "kind": "campfire",
      "lead": "曹操",
      "light": "dusk",
      "art": "03-guandu",
      "tone": "iron",
      "at": "乌巢"
    },
    "liu-bei-xinye": {
      "name": "屯驻新野",
      "kind": "garrison",
      "lead": "刘备",
      "light": "dawn",
      "tone": "jade"
    },
    "ye-taken": {
      "name": "邺城易手",
      "kind": "siege",
      "lead": "曹操",
      "light": "rain",
      "tone": "iron"
    },
    "longzhong": {
      "name": "草庐问策",
      "kind": "visit",
      "lead": "诸葛亮",
      "light": "mist",
      "art": "08-visit",
      "tone": "jade"
    },
    "cao-cao-south": {
      "name": "长坂南撤",
      "kind": "refugees",
      "lead": "刘备",
      "light": "dust",
      "art": "02-exodus",
      "tone": "jade",
      "route": [
        "樊城",
        "当阳长坂"
      ]
    },
    "chibi": {
      "name": "赤壁火起",
      "kind": "firefleet",
      "lead": "周瑜",
      "light": "fire",
      "art": "01-chibi",
      "tone": "red"
    },
    "jiangling-taken": {
      "name": "江陵易守",
      "kind": "siege",
      "lead": "周瑜",
      "light": "mist",
      "tone": "red"
    },
    "tongguan": {
      "name": "潼关相持",
      "kind": "battle",
      "lead": "马超",
      "light": "dust",
      "tone": "ochre",
      "regional": true
    },
    "liu-bei-into-yi": {
      "name": "涪城相会",
      "kind": "audience",
      "lead": "刘备",
      "light": "frost",
      "tone": "jade",
      "at": "涪城",
      "route": [
        "涪城",
        "葭萌"
      ]
    },
    "duke-of-wei": {
      "name": "邺城受封",
      "kind": "audience",
      "lead": "曹操",
      "light": "dawn",
      "tone": "iron"
    },
    "chengdu-taken": {
      "name": "成都出迎",
      "kind": "submit",
      "lead": "刘璋",
      "light": "dawn",
      "art": "10-surrender",
      "tone": "jade"
    },
    "hanzhong-cao": {
      "name": "阳平破关",
      "kind": "pass",
      "lead": "曹操",
      "light": "mist",
      "tone": "iron",
      "at": "阳平关"
    },
    "hefei": {
      "name": "合肥突阵",
      "kind": "battle",
      "lead": "张辽",
      "light": "dust",
      "tone": "iron"
    },
    "dingjunshan": {
      "name": "沔阳称王",
      "kind": "audience",
      "lead": "刘备",
      "light": "dawn",
      "tone": "jade",
      "at": "沔阳"
    },
    "fancheng": {
      "name": "汉水秋涨",
      "kind": "flood",
      "lead": "关羽",
      "light": "rain",
      "art": "04-flood",
      "tone": "jade",
      "at": "樊城"
    },
    "jingzhou-lost": {
      "name": "白衣渡江",
      "kind": "stealth",
      "lead": "吕蒙",
      "light": "mist",
      "tone": "ivory",
      "route": [
        "公安",
        "江陵"
      ]
    },
    "cao-cao-dies": {
      "name": "洛阳举哀",
      "kind": "mourning",
      "lead": "曹操",
      "light": "frost",
      "tone": "ivory",
      "trailPeople": [
        "曹操"
      ]
    },
    "wei-founded": {
      "name": "魏受汉禅",
      "kind": "court",
      "lead": "曹丕",
      "light": "autumn",
      "art": "06-court",
      "tone": "iron",
      "at": "繁阳亭"
    },
    "liu-bei-emperor": {
      "name": "成都即位",
      "kind": "court",
      "lead": "刘备",
      "light": "dawn",
      "art": "06-court",
      "tone": "jade"
    },
    "sun-quan-wuchang": {
      "name": "移治武昌",
      "kind": "flotilla",
      "lead": "孙权",
      "light": "mist",
      "tone": "red",
      "route": [
        "公安",
        "武昌"
      ]
    },
    "yiling": {
      "name": "夷陵连营",
      "kind": "campfire",
      "lead": "陆逊",
      "light": "fire",
      "tone": "red"
    },
    "baidi": {
      "name": "永安托孤",
      "kind": "mourning",
      "lead": "诸葛亮",
      "light": "rain",
      "tone": "jade"
    },
    "southern-campaign": {
      "name": "南中行军",
      "kind": "march",
      "lead": "诸葛亮",
      "light": "mist",
      "tone": "jade",
      "regional": true
    },
    "jieting": {
      "name": "街亭失守",
      "kind": "battle",
      "lead": "马谡",
      "light": "dust",
      "tone": "jade"
    },
    "sun-quan-emperor": {
      "name": "武昌登极",
      "kind": "court",
      "lead": "孙权",
      "light": "dawn",
      "art": "06-court",
      "tone": "red",
      "route": [
        "武昌",
        "建业"
      ]
    },
    "wuzhangyuan": {
      "name": "秋夜军帐",
      "kind": "vigil",
      "lead": "诸葛亮",
      "light": "night",
      "art": "12-vigil",
      "tone": "jade"
    },
    "gaopingling": {
      "name": "洛阳政变",
      "kind": "coup",
      "lead": "司马懿",
      "light": "frost",
      "tone": "ochre"
    },
    "shu-falls": {
      "name": "剑阁相持",
      "kind": "pass",
      "lead": "姜维",
      "light": "autumn",
      "art": "09-pass",
      "tone": "jade",
      "at": "剑阁",
      "secondary": "10-surrender"
    },
    "jin-founded": {
      "name": "西晋受禅",
      "kind": "court",
      "lead": "司马炎",
      "light": "frost",
      "art": "06-court",
      "tone": "violet"
    },
    "wu-falls": {
      "name": "楼船东下",
      "kind": "flotilla",
      "lead": "王濬",
      "light": "dawn",
      "art": "11-river",
      "tone": "violet",
      "route": [
        "武昌",
        "建业"
      ]
    }
  }
};
