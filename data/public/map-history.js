window.SANGUO_MAP_HISTORY = {
  "convention": "以史籍为据，取当年年末的大致归属。争夺中的战场标示战事结果或守方。颜色仅对应地点，不划疆界。",
  "reviewStatus": "出处指向相关卷篇。推定和存疑条目列出判断所据的背景记载，裴注、编年史、地方志及地理考证分别注明",
  "statuses": {
    "attested": "史书明载",
    "inferred": "据史推定",
    "contested": "当年争夺",
    "unattested": "证据不足"
  },
  "factions": {
    "cao": {
      "name": "曹操",
      "tone": "wei",
      "note": "奉汉献帝，名义上仍是东汉朝廷的官员",
      "hint": "名义上奉汉献帝"
    },
    "wei": {
      "name": "魏",
      "tone": "wei",
      "note": "220年曹丕受禅建魏；263年时由司马昭主政"
    },
    "jin": {
      "name": "晋",
      "tone": "jin",
      "note": "265年司马炎代魏建晋"
    },
    "liubei": {
      "name": "刘备",
      "tone": "shu",
      "note": "219年称汉中王，221年称帝（蜀汉）"
    },
    "sun": {
      "name": "孙权",
      "tone": "wu",
      "note": "200年继兄孙策领江东"
    },
    "wu": {
      "name": "吴",
      "tone": "wu",
      "note": "229年孙权称帝"
    },
    "yuanshao": {
      "name": "袁绍",
      "tone": "yuan",
      "note": "据冀、青、幽、并四州"
    },
    "liubiao": {
      "name": "刘表",
      "tone": "jing",
      "note": "荆州牧"
    },
    "liuzhang": {
      "name": "刘璋",
      "tone": "yi",
      "note": "益州牧"
    },
    "zhanglu": {
      "name": "张鲁",
      "tone": "hanzhong",
      "note": "以五斗米道据汉中"
    },
    "alliance": {
      "name": "孙刘联军",
      "tone": "alliance",
      "note": "孙权与刘备结盟抗曹"
    },
    "local": {
      "name": "地方豪强",
      "tone": "local",
      "note": "聚众自保，未归入主要势力"
    },
    "gongsun": {
      "name": "辽东公孙氏",
      "tone": "local",
      "note": "公孙度、康、恭、渊先后掌管辽东，238年为魏所平"
    },
    "unknown": {
      "name": "归属不详",
      "tone": "unknown",
      "note": "现有依据不足以判定当年实际归属"
    }
  },
  "snapshots": [
    {
      "year": 200,
      "era": "建安五年",
      "title": "官渡之战",
      "summary": "曹操在官渡击败袁绍。刘表据荆州，孙权新继孙策领江东，刘璋据益州，张鲁据汉中。",
      "sources": [
        "sgz-wudi",
        "sgz-yuanshao",
        "sgz-liubiao",
        "sgz-wuzhu",
        "sgz-liuzhang",
        "sgz-zhanglu"
      ]
    },
    {
      "year": 208,
      "era": "建安十三年",
      "title": "赤壁之战",
      "summary": "刘琮以荆州降曹操。冬，孙刘联军在赤壁击退曹军；年末曹仁仍守江陵，周瑜正在围城。",
      "sources": [
        "sgz-wudi",
        "sgz-xianzhu",
        "sgz-wuzhu",
        "sgz-zhouyu",
        "sgz-caoren"
      ]
    },
    {
      "year": 220,
      "era": "延康元年（十月改黄初）",
      "title": "曹魏建立",
      "summary": "曹操正月去世，曹丕十月受禅建魏。刘备已取汉中、称汉中王；孙权前一年袭取荆州南郡。",
      "sources": [
        "sgz-wendi",
        "sgz-xianzhu",
        "sgz-wuzhu",
        "sgz-lvmeng"
      ]
    },
    {
      "year": 263,
      "era": "景元四年",
      "title": "蜀汉灭亡",
      "summary": "魏军分路伐蜀，钟会取汉中，邓艾经阴平入蜀，十一月刘禅出降。年末原蜀汉郡县归魏，吴仍据江东与荆州南部。",
      "sources": [
        "sgz-houzhu",
        "sgz-dengai",
        "sgz-zhonghui",
        "jinshu-geo2"
      ]
    },
    {
      "year": 280,
      "era": "太康元年",
      "title": "西晋统一",
      "summary": "晋军分路伐吴，三月孙皓出降，三国时代结束。",
      "sources": [
        "jinshu-wudi",
        "sgz-sansizhu"
      ],
      "all": {
        "faction": "jin",
        "status": "inferred",
        "sources": [
          "jinshu-wudi",
          "sgz-sansizhu"
        ],
        "note": "孙皓降晋，按西晋统一后的大势标示。具体关隘、山道和渡口的设防情况仍须另考。"
      }
    }
  ],
  "places": {
    "长安": {
      "modern": "陕西西安市西北（汉长安城遗址一带）",
      "control": {
        "200": {
          "faction": "cao",
          "status": "inferred",
          "sources": [
            "sgz-zhongyao"
          ],
          "note": "钟繇受命督关中，在长安协调马腾、韩遂等部。此处只计城中，不包括各部驻地。"
        },
        "208": {
          "faction": "cao",
          "status": "inferred",
          "sources": [
            "sgz-zhongyao"
          ],
          "note": "钟繇仍督关中；马超、韩遂等拥兵自守，211年起兵反曹。"
        },
        "220": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-caozhen",
            "sgz-mingdi"
          ],
          "note": "曹真督雍、凉军事，诸葛亮北伐时魏明帝曾亲到长安督战。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-caozhen",
            "sgz-mingdi"
          ],
          "note": "曹真督雍、凉军事，诸葛亮北伐时魏明帝曾亲到长安督战。"
        }
      }
    },
    "洛阳": {
      "modern": "河南洛阳市东（汉魏洛阳故城）",
      "control": {
        "200": {
          "faction": "cao",
          "status": "inferred",
          "sources": [
            "sgz-wudi",
            "hhs-geo1"
          ],
          "note": "献帝迁许后，洛阳仍属河南尹，据曹操奉迎献帝及其对河南的经营推定。"
        },
        "208": {
          "faction": "cao",
          "status": "inferred",
          "sources": [
            "sgz-wudi",
            "hhs-geo1"
          ],
          "note": "献帝迁许后，洛阳仍属河南尹，据曹操奉迎献帝及其对河南的经营推定。"
        },
        "220": {
          "faction": "wei",
          "status": "attested",
          "sources": [
            "sgz-wendi",
            "jinshu-geo1"
          ],
          "note": "曹丕称帝后，十二月营建洛阳宫并亲到洛阳。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-wendi",
            "sgz-sanshaodi"
          ],
          "note": "曹魏国都。司马昭在朝中执掌政务。"
        }
      }
    },
    "成都": {
      "modern": "四川成都市",
      "control": {
        "200": {
          "faction": "liuzhang",
          "status": "inferred",
          "sources": [
            "sgz-liuzhang"
          ],
          "note": "刘璋为益州牧，治成都。"
        },
        "208": {
          "faction": "liuzhang",
          "status": "inferred",
          "sources": [
            "sgz-liuzhang",
            "sgz-xianzhu"
          ],
          "note": "刘璋领益州，至214年才在成都向刘备出降。"
        },
        "220": {
          "faction": "liubei",
          "status": "inferred",
          "sources": [
            "sgz-xianzhu"
          ],
          "note": "214年刘备取成都，221年在成都称帝。"
        },
        "263": {
          "faction": "wei",
          "status": "attested",
          "sources": [
            "sgz-houzhu",
            "sgz-dengai"
          ],
          "note": "十一月刘禅在成都出降，蜀汉亡。"
        }
      }
    },
    "襄阳": {
      "modern": "湖北襄阳古城一带，汉水南岸",
      "control": {
        "200": {
          "faction": "liubiao",
          "status": "inferred",
          "sources": [
            "sgz-liubiao"
          ],
          "note": "刘表为荆州牧，治襄阳。"
        },
        "208": {
          "faction": "cao",
          "status": "attested",
          "sources": [
            "sgz-wudi",
            "sgz-xianzhu",
            "sgz-wuzhu"
          ],
          "note": "刘琮以荆州降曹。曹操北还时留乐进守襄阳。"
        },
        "220": {
          "faction": "wei",
          "status": "contested",
          "sources": [
            "sgz-caoren"
          ],
          "note": "孙权部将陈邵一度据襄阳，曹仁与徐晃击破之，复入襄阳。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "jinshu-geo2",
            "sgz-caoren"
          ],
          "note": "魏、吴各置荆州，襄阳郡归魏。"
        }
      }
    },
    "赤壁": {
      "modern": "通说在湖北赤壁市西北，地望另有多说",
      "control": {
        "200": {
          "faction": "liubiao",
          "status": "inferred",
          "sources": [
            "sgz-liubiao",
            "hhs-geo4"
          ],
          "note": "按江夏南部战场的地望说推定，黄祖为刘表部将。赤壁具体位置有争议。"
        },
        "208": {
          "faction": "alliance",
          "status": "contested",
          "sources": [
            "sgz-zhouyu",
            "sgz-xianzhu"
          ],
          "note": "孙刘联军在此击退曹军。此处标示战事结果，战后驻守情况未详。"
        },
        "220": {
          "faction": "sun",
          "status": "inferred",
          "sources": [
            "sgz-wuzhu",
            "jinshu-geo2"
          ],
          "note": "按江夏南岸的地望说，参照孙权在荆州分治后所得江夏地区推定。"
        },
        "263": {
          "faction": "wu",
          "status": "inferred",
          "sources": [
            "jinshu-geo2"
          ],
          "note": "魏、吴分据江夏，按长江南岸的地望说推定属吴。"
        }
      }
    },
    "建业": {
      "modern": "江苏南京市",
      "control": {
        "200": {
          "faction": "sun",
          "status": "inferred",
          "sources": [
            "sgz-sunce",
            "sgz-wuzhu",
            "hhs-geo4"
          ],
          "nameThen": "秣陵",
          "note": "秣陵属丹杨郡。孙策曾以吴景为太守，孙权接掌江东后继续经营此郡。"
        },
        "208": {
          "faction": "sun",
          "status": "inferred",
          "sources": [
            "sgz-sunce",
            "sgz-wuzhu",
            "hhs-geo4"
          ],
          "nameThen": "秣陵",
          "note": "秣陵属丹杨郡。孙策曾以吴景为太守，孙权接掌江东后继续经营此郡。"
        },
        "220": {
          "faction": "sun",
          "status": "inferred",
          "sources": [
            "sgz-wuzhu"
          ],
          "note": "211年孙权移治秣陵，次年改名建业。"
        },
        "263": {
          "faction": "wu",
          "status": "inferred",
          "sources": [
            "sgz-wuzhu",
            "sgz-sansizhu"
          ],
          "note": "229年孙权迁都建业。吴主孙皓到265年才迁都武昌。"
        }
      }
    },
    "许都": {
      "modern": "河南许昌市一带（汉魏许都故城在今许昌市建安区）",
      "control": {
        "200": {
          "faction": "cao",
          "status": "attested",
          "sources": [
            "sgz-wudi"
          ],
          "nameThen": "许县",
          "note": "196年曹操迎汉献帝都许。"
        },
        "208": {
          "faction": "cao",
          "status": "inferred",
          "sources": [
            "sgz-wudi"
          ],
          "nameThen": "许县",
          "note": "汉献帝仍居于许。"
        },
        "220": {
          "faction": "wei",
          "status": "attested",
          "sources": [
            "sgz-wendi",
            "hhs-geo2"
          ],
          "nameThen": "许县",
          "note": "是年汉献帝禅位于曹丕；次年改许县为许昌。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-wendi",
            "sgz-zhonghui",
            "hhs-geo2"
          ],
          "nameThen": "许昌",
          "note": "魏改许县为许昌。司马师平定毌丘俭之乱后病逝于此。"
        }
      }
    },
    "邺城": {
      "modern": "河北临漳县西南（邺城遗址）",
      "control": {
        "200": {
          "faction": "yuanshao",
          "status": "inferred",
          "sources": [
            "sgz-yuanshao"
          ],
          "note": "袁绍为冀州牧，以邺为治所。"
        },
        "208": {
          "faction": "cao",
          "status": "inferred",
          "sources": [
            "sgz-wudi"
          ],
          "note": "204年曹操攻下邺城，此后以邺为根据地。"
        },
        "220": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-wendi",
            "jinshu-geo1"
          ],
          "note": "邺为魏郡治所。曹丕继魏王位后曾从邺南行。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-wendi",
            "jinshu-geo1"
          ],
          "note": "邺为魏郡治所。曹丕继魏王位后曾从邺南行。"
        }
      }
    },
    "下邳": {
      "modern": "江苏睢宁县西北（古邳镇一带）",
      "control": {
        "200": {
          "faction": "cao",
          "status": "attested",
          "sources": [
            "sgz-wudi",
            "sgz-xianzhu"
          ],
          "note": "是年正月曹操东征刘备，守下邳的关羽投降。"
        },
        "208": {
          "faction": "cao",
          "status": "inferred",
          "sources": [
            "sgz-wudi",
            "sgz-xianzhu"
          ],
          "note": "曹操东征刘备后取得下邳，据徐州战局延续推定。"
        },
        "220": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-wudi",
            "jinshu-geo2"
          ],
          "note": "下邳是徐州旧郡，曹操取下邳后归入魏的徐州辖地。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-wudi",
            "jinshu-geo2"
          ],
          "note": "下邳是徐州旧郡，曹操取下邳后归入魏的徐州辖地。"
        }
      }
    },
    "寿春": {
      "modern": "安徽寿县",
      "control": {
        "200": {
          "faction": "cao",
          "status": "inferred",
          "sources": [
            "sgz-liufu"
          ],
          "note": "199年袁术死后，曹操任刘馥为扬州刺史经营淮南。"
        },
        "208": {
          "faction": "cao",
          "status": "inferred",
          "sources": [
            "sgz-liufu",
            "sgz-wudi"
          ],
          "note": "刘馥经营淮南，孙权攻合肥未果。按曹操对淮南的控制推定。"
        },
        "220": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "jinshu-geo2"
          ],
          "note": "《晋书》记合肥以北至寿春为魏所据。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-sanshaodi",
            "sgz-zhonghui"
          ],
          "note": "257年诸葛诞据寿春起兵，次年被司马昭平定。"
        }
      }
    },
    "南郑": {
      "modern": "陕西汉中市",
      "control": {
        "200": {
          "faction": "zhanglu",
          "status": "inferred",
          "sources": [
            "sgz-zhanglu",
            "hhs-geo5"
          ],
          "note": "南郑属汉中，张鲁在汉中施行政教，直至215年曹操西征。"
        },
        "208": {
          "faction": "zhanglu",
          "status": "inferred",
          "sources": [
            "sgz-zhanglu",
            "hhs-geo5"
          ],
          "note": "南郑属汉中，张鲁在汉中施行政教，直至215年曹操西征。"
        },
        "220": {
          "faction": "liubei",
          "status": "inferred",
          "sources": [
            "sgz-xianzhu",
            "hhs-geo5"
          ],
          "note": "219年刘备夺取汉中并称汉中王，南郑随郡归刘备。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-zhonghui",
            "hhs-geo5"
          ],
          "note": "钟会率魏军进入汉中，年底汉中随蜀汉降魏。"
        }
      }
    },
    "江陵": {
      "modern": "湖北荆州市",
      "control": {
        "200": {
          "faction": "liubiao",
          "status": "inferred",
          "sources": [
            "sgz-liubiao",
            "hhs-geo4"
          ],
          "note": "江陵为荆州南郡治所，按刘表所领郡县推定。"
        },
        "208": {
          "faction": "cao",
          "status": "contested",
          "sources": [
            "sgz-caoren",
            "sgz-zhouyu"
          ],
          "note": "曹操留曹仁守江陵；周瑜围攻一年多，209年曹仁撤出。"
        },
        "220": {
          "faction": "sun",
          "status": "inferred",
          "sources": [
            "sgz-lvmeng",
            "sgz-guanyu"
          ],
          "note": "219年冬吕蒙袭取南郡，关羽败亡。"
        },
        "263": {
          "faction": "wu",
          "status": "inferred",
          "sources": [
            "jinshu-geo2",
            "sgz-wuzhu"
          ],
          "note": "吴控制荆州南郡，江陵是其长江中游的重镇。"
        }
      }
    },
    "柴桑": {
      "modern": "江西九江市西南",
      "control": {
        "200": {
          "faction": "sun",
          "status": "inferred",
          "sources": [
            "sgz-wuzhu",
            "sgz-sunce",
            "hhs-geo4"
          ],
          "note": "柴桑属豫章郡，孙策已任孙贲为太守，孙权继领江东。"
        },
        "208": {
          "faction": "sun",
          "status": "attested",
          "sources": [
            "sgz-zhugeliang"
          ],
          "note": "孙权驻柴桑观望战局，诸葛亮来此联络结盟。"
        },
        "220": {
          "faction": "sun",
          "status": "inferred",
          "sources": [
            "sgz-zhugeliang",
            "jinshu-geo2"
          ],
          "note": "孙权曾驻柴桑，后柴桑列入由孙权设置的武昌郡。"
        },
        "263": {
          "faction": "wu",
          "status": "inferred",
          "sources": [
            "sgz-zhugeliang",
            "jinshu-geo2"
          ],
          "note": "孙权曾驻柴桑，后柴桑列入由孙权设置的武昌郡。"
        }
      }
    },
    "宛城": {
      "modern": "河南南阳市",
      "control": {
        "200": {
          "faction": "cao",
          "status": "inferred",
          "sources": [
            "sgz-wudi"
          ],
          "note": "199年张绣率众降曹操。"
        },
        "208": {
          "faction": "cao",
          "status": "inferred",
          "sources": [
            "sgz-wudi"
          ],
          "note": "张绣举众降曹，曹操南征时又取得荆州北部。"
        },
        "220": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-caoren"
          ],
          "note": "218年宛城守将侯音反，次年正月被曹仁平定。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "jinshu-geo2",
            "sgz-caoren"
          ],
          "note": "宛地属南阳郡，魏、吴分治荆州后南阳归魏。"
        }
      }
    },
    "新野": {
      "modern": "河南新野县",
      "control": {
        "200": {
          "faction": "liubiao",
          "status": "inferred",
          "sources": [
            "sgz-xianzhu",
            "sgz-liubiao"
          ],
          "note": "刘备投奔刘表后屯于新野，由此推测此前刘表已能调度此地。"
        },
        "208": {
          "faction": "cao",
          "status": "attested",
          "sources": [
            "sgz-wudi"
          ],
          "note": "九月曹操到新野，刘琮投降。"
        },
        "220": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-wudi",
            "hhs-geo4",
            "jinshu-geo2"
          ],
          "note": "新野为南阳郡旧县。曹操南下后取得此地，南阳郡后来归魏。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-wudi",
            "hhs-geo4",
            "jinshu-geo2"
          ],
          "note": "新野为南阳郡旧县。曹操南下后取得此地，南阳郡后来归魏。"
        }
      }
    },
    "平原": {
      "modern": "山东平原县一带",
      "control": {
        "200": {
          "faction": "yuanshao",
          "status": "inferred",
          "sources": [
            "sgz-yuanshao"
          ],
          "note": "属青州，袁绍长子袁谭任青州刺史。"
        },
        "208": {
          "faction": "cao",
          "status": "inferred",
          "sources": [
            "sgz-wudi"
          ],
          "note": "205年曹操击灭袁谭，平定青州。"
        },
        "220": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-wudi",
            "sgz-mingdi",
            "hhs-geo4"
          ],
          "note": "曹操灭袁谭后控制平原一带，曹叡在魏初曾受封平原王。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-wudi",
            "sgz-mingdi",
            "hhs-geo4"
          ],
          "note": "曹操灭袁谭后控制平原一带，曹叡在魏初曾受封平原王。"
        }
      }
    },
    "小沛": {
      "modern": "江苏沛县",
      "control": {
        "200": {
          "faction": "cao",
          "status": "attested",
          "sources": [
            "sgz-xianzhu"
          ],
          "note": "刘备曾据小沛，是年正月被曹操击败，北投袁绍。"
        },
        "208": {
          "faction": "cao",
          "status": "inferred",
          "sources": [
            "sgz-xianzhu",
            "sgz-wudi"
          ],
          "note": "刘备在沛地败走后，曹操控制徐州、豫州相邻地区。"
        },
        "220": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-xianzhu",
            "jinshu-geo1",
            "hhs-geo2"
          ],
          "note": "小沛即沛县，按曹操东征后沛地归入魏的豫州辖地推定。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-xianzhu",
            "jinshu-geo1",
            "hhs-geo2"
          ],
          "note": "小沛即沛县，按曹操东征后沛地归入魏的豫州辖地推定。"
        }
      }
    },
    "上庸": {
      "modern": "湖北竹山县西南",
      "control": {
        "200": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "sgz-liufeng-weilue",
            "hy-gz2"
          ],
          "note": "裴注引《魏略》记申耽在上庸一带聚众，后与张鲁往来，又受曹操任命。几次转变未标确年，不能断定这时由谁控制。"
        },
        "208": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "sgz-liufeng-weilue",
            "hy-gz2"
          ],
          "note": "裴注引《魏略》记申耽在上庸一带聚众，后与张鲁往来，又受曹操任命。几次转变未标确年，不能断定这时由谁控制。"
        },
        "220": {
          "faction": "wei",
          "status": "attested",
          "sources": [
            "sgz-wendi",
            "sgz-liufeng"
          ],
          "note": "刘备部将孟达降魏，申耽亦降，刘封败归成都。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "jinshu-geo2"
          ],
          "note": "魏明帝从新城郡分置上庸郡，属魏的荆州。"
        }
      }
    },
    "江州": {
      "modern": "重庆市",
      "control": {
        "200": {
          "faction": "liuzhang",
          "status": "inferred",
          "sources": [
            "sgz-liuzhang",
            "hhs-geo5"
          ],
          "note": "江州属巴郡，按益州牧刘璋控制的巴地推定。"
        },
        "208": {
          "faction": "liuzhang",
          "status": "inferred",
          "sources": [
            "sgz-liuzhang",
            "hhs-geo5"
          ],
          "note": "江州属巴郡，按益州牧刘璋控制的巴地推定。"
        },
        "220": {
          "faction": "liubei",
          "status": "inferred",
          "sources": [
            "sgz-zhangfei"
          ],
          "note": "张飞溯江入蜀，在江州击败刘璋的巴郡太守严颜。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-houzhu"
          ],
          "note": "刘禅投降后，原蜀汉郡县归魏。"
        }
      }
    },
    "永安": {
      "modern": "重庆奉节县东（白帝城一带）",
      "control": {
        "200": {
          "faction": "liuzhang",
          "status": "inferred",
          "sources": [
            "sgz-liuzhang",
            "hhs-geo5",
            "jinshu-geo1"
          ],
          "nameThen": "鱼复",
          "note": "鱼复为巴地旧县，按益州牧刘璋治理巴郡及分郡的记载推定。"
        },
        "208": {
          "faction": "liuzhang",
          "status": "inferred",
          "sources": [
            "sgz-liuzhang",
            "hhs-geo5",
            "jinshu-geo1"
          ],
          "nameThen": "鱼复",
          "note": "鱼复为巴地旧县，按益州牧刘璋治理巴郡及分郡的记载推定。"
        },
        "220": {
          "faction": "liubei",
          "status": "inferred",
          "sources": [
            "sgz-xianzhu",
            "sgz-zhangfei"
          ],
          "nameThen": "鱼复",
          "note": "刘备取得巴地后控制鱼复。222年他从夷陵退到这里，改名永安。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "jinshu-luoxian"
          ],
          "note": "守将罗宪在刘禅降后归魏，次年击退来攻的吴军。"
        }
      }
    },
    "武昌": {
      "modern": "湖北鄂州市（不是今武汉市武昌区）",
      "control": {
        "200": {
          "faction": "liubiao",
          "status": "inferred",
          "sources": [
            "sgz-liubiao",
            "hhs-geo4"
          ],
          "nameThen": "鄂县",
          "note": "属江夏郡，江夏太守黄祖为刘表部将。"
        },
        "208": {
          "faction": "unknown",
          "status": "unattested",
          "nameThen": "鄂县",
          "sources": [
            "zztj-65",
            "sgz-xianzhu-jiangbiaozhuan",
            "sgz-wuzhu"
          ],
          "note": "《江表传》和《通鉴》记刘备在赤壁战前进驻鄂县樊口。临时驻军地点在县境内，尚不足以确认战后县城由谁掌握。"
        },
        "220": {
          "faction": "sun",
          "status": "inferred",
          "sources": [
            "sgz-wuzhu"
          ],
          "nameThen": "鄂县",
          "note": "次年孙权自公安迁都于此，改名武昌。"
        },
        "263": {
          "faction": "wu",
          "status": "inferred",
          "sources": [
            "sgz-wuzhu",
            "jinshu-geo2"
          ],
          "note": "孙权迁往鄂县并改名武昌，后来又设武昌郡。"
        }
      }
    },
    "陈留": {
      "modern": "河南开封市东南（陈留镇）",
      "control": {
        "200": {
          "faction": "cao",
          "status": "inferred",
          "sources": [
            "sgz-wudi",
            "sgz-lvbu"
          ],
          "note": "张邈迎吕布反曹，曹操平定兖州并攻克张超据守的雍丘，陈留郡随之归曹。"
        },
        "208": {
          "faction": "cao",
          "status": "inferred",
          "sources": [
            "sgz-wudi",
            "sgz-lvbu"
          ],
          "note": "张邈迎吕布反曹，曹操平定兖州并攻克张超据守的雍丘，陈留郡随之归曹。"
        },
        "220": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-wudi",
            "jinshu-geo1"
          ],
          "note": "陈留郡是兖州旧郡，按曹操平定兖州后到魏的沿革推定。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-wudi",
            "jinshu-geo1"
          ],
          "note": "陈留郡是兖州旧郡，按曹操平定兖州后到魏的沿革推定。"
        }
      }
    },
    "合肥": {
      "modern": "安徽合肥市",
      "control": {
        "200": {
          "faction": "cao",
          "status": "inferred",
          "sources": [
            "sgz-liufu"
          ],
          "note": "刘馥单骑入合肥空城，建立扬州治所。"
        },
        "208": {
          "faction": "cao",
          "status": "contested",
          "sources": [
            "sgz-wudi",
            "sgz-wuzhu"
          ],
          "note": "是年冬孙权围合肥，未能攻克。"
        },
        "220": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-zhangliao",
            "jinshu-geo2"
          ],
          "note": "215年张辽在此击退孙权。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-manchong",
            "jinshu-geo2"
          ],
          "note": "魏守淮南，满宠曾将合肥守军迁到新城，图上只标合肥地区。"
        }
      }
    },
    "涿郡": {
      "modern": "河北涿州市",
      "control": {
        "200": {
          "faction": "yuanshao",
          "status": "inferred",
          "sources": [
            "sgz-yuanshao"
          ],
          "note": "属幽州。199年袁绍灭公孙瓒，以次子袁熙为幽州刺史。"
        },
        "208": {
          "faction": "cao",
          "status": "inferred",
          "sources": [
            "sgz-wudi"
          ],
          "note": "205年起曹操取幽州，207年北征乌桓。"
        },
        "220": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-wudi",
            "jinshu-geo1"
          ],
          "note": "曹操平定幽州后涿郡归曹氏。魏改涿郡为范阳郡。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-wudi",
            "jinshu-geo1"
          ],
          "nameThen": "范阳郡",
          "note": "曹操平定幽州后涿郡归曹氏。魏改涿郡为范阳郡。"
        }
      }
    },
    "汝南": {
      "modern": "河南平舆县一带（东汉郡治平舆）",
      "control": {
        "200": {
          "faction": "cao",
          "status": "contested",
          "sources": [
            "sgz-manchong",
            "sgz-xianzhu"
          ],
          "note": "曹操以满宠为汝南太守；郡中刘辟等响应袁绍，刘备也曾到此活动。"
        },
        "208": {
          "faction": "cao",
          "status": "inferred",
          "sources": [
            "sgz-manchong",
            "sgz-wudi"
          ],
          "note": "满宠为曹操平定汝南，刘备离开汝南后转投刘表。"
        },
        "220": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-manchong",
            "jinshu-geo1",
            "hhs-geo2"
          ],
          "note": "汝南为豫州旧郡，按满宠平郡及魏辖豫州的记录推定。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-manchong",
            "jinshu-geo1",
            "hhs-geo2"
          ],
          "note": "汝南为豫州旧郡，按满宠平郡及魏辖豫州的记录推定。"
        }
      }
    },
    "天水": {
      "modern": "甘肃甘谷县一带（郡治冀县）",
      "control": {
        "200": {
          "faction": "unknown",
          "status": "unattested",
          "nameThen": "汉阳郡",
          "sources": [
            "sgz-yangfu",
            "sgz-xiahouyuan"
          ],
          "note": "韦端曾派杨阜赴许，韦康继任刺史。后来韦康在冀城抵抗马超，早年是否听曹操调兵，尚难确认。"
        },
        "208": {
          "faction": "unknown",
          "status": "unattested",
          "nameThen": "汉阳郡",
          "sources": [
            "sgz-yangfu",
            "sgz-xiahouyuan"
          ],
          "note": "韦端曾派杨阜赴许，韦康继任刺史。后来韦康在冀城抵抗马超，早年是否听曹操调兵，尚难确认。"
        },
        "220": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-xiahouyuan",
            "sgz-yangfu",
            "sgz-wendi"
          ],
          "nameThen": "汉阳郡",
          "note": "马超争夺冀城后，夏侯渊进兵陇右。按曹军击退马超后的局势推定。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-mingdi",
            "sgz-jiangwei"
          ],
          "note": "228年天水一度响应诸葛亮，魏军取胜后收复，姜维随蜀军南归。"
        }
      }
    },
    "隆中": {
      "modern": "湖北襄阳市西，今隆中景区一带",
      "control": {
        "200": {
          "faction": "liubiao",
          "status": "inferred",
          "sources": [
            "sgz-zhugeliang",
            "sgz-zhugeliang-hanjinchunqiu",
            "sgz-liubiao"
          ],
          "note": "裴注引《汉晋春秋》说隆中在邓县、襄阳城西。按刘表驻襄阳及诸葛玄投靠刘表的记载推定。"
        },
        "208": {
          "faction": "cao",
          "status": "inferred",
          "sources": [
            "sgz-zhugeliang-hanjinchunqiu",
            "sgz-wuzhu"
          ],
          "note": "按裴注所记襄阳城西的地望推定。曹操南下后留乐进守襄阳。"
        },
        "220": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-zhugeliang-hanjinchunqiu",
            "sgz-caoren",
            "jinshu-geo2"
          ],
          "note": "按裴注所指邓县一带推定。魏守襄阳，邓县列在襄阳郡下。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-zhugeliang-hanjinchunqiu",
            "sgz-caoren",
            "jinshu-geo2"
          ],
          "note": "按裴注所指邓县一带推定。魏守襄阳，邓县列在襄阳郡下。"
        }
      }
    },
    "公安": {
      "modern": "湖北公安县一带",
      "control": {
        "200": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "hhs-geo4",
            "sgz-hanji",
            "zztj-66"
          ],
          "note": "《郡国志》在武陵郡孱陵县下注及公安。《韩暨传》记韩暨避居孱陵，刘表征辟他，但无确年。后来分给刘备的油口营地，当年归属未详。"
        },
        "208": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "zztj-66",
            "sgz-xianzhu",
            "sgz-zhouyu"
          ],
          "note": "《通鉴》将周瑜分给刘备江南岸土地、刘备在油口立营改名公安系在次年。不能据此倒推赤壁战后当年年底的守方。"
        },
        "220": {
          "faction": "sun",
          "status": "inferred",
          "sources": [
            "sgz-wuzhu",
            "sgz-lvmeng"
          ],
          "note": "吕蒙袭取公安，守将士仁归降。次年孙权由公安迁往鄂县。"
        },
        "263": {
          "faction": "wu",
          "status": "inferred",
          "sources": [
            "sgz-wuzhu",
            "sgz-lukang"
          ],
          "note": "吕蒙取得公安后，吴继续在江陵一带设防，陆抗后来都督公安等地军事。"
        }
      }
    },
    "官渡": {
      "modern": "河南中牟县一带",
      "control": {
        "200": {
          "faction": "cao",
          "status": "attested",
          "sources": [
            "sgz-wudi",
            "sgz-yuanshao"
          ],
          "note": "曹操在官渡击败袁绍，袁绍渡河北撤。"
        },
        "208": {
          "faction": "cao",
          "status": "inferred",
          "sources": [
            "sgz-wudi"
          ],
          "note": "袁绍败退后，曹操以官渡为北渡黄河的据点，继而平定河北。"
        },
        "220": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-wudi",
            "hhs-geo1",
            "jinshu-geo1"
          ],
          "note": "按官渡在中牟一带的地望说，参照曹操取得官渡后河南尹的沿革推定。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-wudi",
            "hhs-geo1",
            "jinshu-geo1"
          ],
          "note": "按官渡在中牟一带的地望说，参照曹操取得官渡后河南尹的沿革推定。"
        }
      }
    },
    "五丈原": {
      "modern": "陕西岐山县南、渭水南岸一带",
      "control": {
        "200": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "zztj-hu72",
            "sgz-machao",
            "sgz-zhongyao"
          ],
          "note": "胡三省注记五丈原在郿县以西。马腾早年曾屯郿，后来退往凉州，钟繇督关中也不能证明他直接驻守此原。"
        },
        "208": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "zztj-hu72",
            "sgz-machao",
            "sgz-zhongyao"
          ],
          "note": "胡三省注记五丈原在郿县以西。马腾早年曾屯郿，后来退往凉州，钟繇督关中也不能证明他直接驻守此原。"
        },
        "220": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-wudi",
            "sgz-zhugeliang"
          ],
          "note": "曹操平定关中后据有渭水流域。按《诸葛亮传》所称武功的辖地推定。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-zhugeliang",
            "sgz-mingdi"
          ],
          "note": "诸葛亮曾在五丈原与司马懿对峙。蜀军撤回汉中后，渭南仍由魏控制。"
        }
      }
    },
    "汉津": {
      "modern": "湖北沙洋一带的古汉水渡口范围",
      "control": {
        "200": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "sjz-28",
            "sgz-liubiao",
            "sgz-xianzhu"
          ],
          "note": "《水经注》据刘备渡河记述汉津。刘表控制汉水一带，尚不能据此确定这处渡口当年的驻防。"
        },
        "208": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "sjz-28",
            "sgz-xianzhu",
            "sgz-guanyu",
            "sgz-xuhuang"
          ],
          "note": "刘备在汉津与关羽会合后渡河。徐晃也曾与满宠在汉津进攻关羽，传文未定具体年月，难断年末渡口守方。"
        },
        "220": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "sjz-28",
            "sgz-wenpin",
            "sgz-xuhuang"
          ],
          "note": "文聘曾在汉津袭击关羽的辎重，徐晃也曾在这里与关羽交战。均为早年战事，未见当年守渡记载。"
        },
        "263": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "sjz-28",
            "sgz-xuhuang",
            "sgz-wenpin"
          ],
          "note": "《水经注》可供考察渡口位置。徐晃、文聘在汉津作战已是数十年前，不能据此判断魏、吴此时谁控制渡口。"
        }
      }
    },
    "麦城": {
      "modern": "湖北当阳市两河镇一带",
      "control": {
        "200": {
          "faction": "liubiao",
          "status": "inferred",
          "sources": [
            "hhs-geo4",
            "sgz-liubiao"
          ],
          "note": "《郡国志》当阳条注记麦城在县东南，按刘表所领南郡推定。"
        },
        "208": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "hhs-geo4",
            "zztj-65",
            "sgz-xianzhu",
            "sgz-wuzhu"
          ],
          "note": "麦城在当阳境内。曹军曾在当阳追及刘备，赤壁战后双方又争夺江陵。经过县境和攻守邻城均不足以判定年底麦城守方。"
        },
        "220": {
          "faction": "sun",
          "status": "inferred",
          "sources": [
            "sgz-wuzhu"
          ],
          "note": "关羽退保麦城后弃城而走，孙权部将阻断其退路，随后取得南郡。"
        },
        "263": {
          "faction": "wu",
          "status": "inferred",
          "sources": [
            "hhs-geo4",
            "jinshu-geo2"
          ],
          "note": "据当阳条注所记麦城位置，按吴所领南郡当阳县推定。"
        }
      }
    },
    "临沮": {
      "modern": "湖北远安县一带",
      "control": {
        "200": {
          "faction": "liubiao",
          "status": "inferred",
          "sources": [
            "hhs-geo4",
            "sgz-liubiao"
          ],
          "note": "临沮是南郡旧县，据刘表控制荆州的记载推定。"
        },
        "208": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "hhs-geo4",
            "sgz-xianglang",
            "sgz-xuhuang",
            "sgz-yuejin"
          ],
          "note": "刘表所任临沮长向朗在刘表死后转投刘备。徐晃曾在临沮作战，乐进也曾攻破刘备所置临沮长杜普，未见足以断定年末归属的日期。"
        },
        "220": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "sgz-panzhang",
            "sgz-guanyu",
            "sgz-mingdi",
            "hhs-geo4"
          ],
          "note": "219 年潘璋等在临沮夹石截获关羽，不能据此断定已占领县城。《明帝纪》后来记临沮属魏襄阳郡，易手时间未明。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-mingdi",
            "jinshu-geo2"
          ],
          "note": "《明帝纪》记临沮为襄阳郡四县之一。其后襄阳郡仍属魏。"
        }
      }
    },
    "吴郡": {
      "modern": "江苏苏州市一带（吴郡治吴县）",
      "control": {
        "200": {
          "faction": "sun",
          "status": "attested",
          "sources": [
            "sgz-wuzhu",
            "sgz-sunce"
          ],
          "note": "孙策曾以朱治为吴郡太守。孙权继位后屯兵吴县。"
        },
        "208": {
          "faction": "sun",
          "status": "inferred",
          "sources": [
            "sgz-sunce",
            "sgz-wuzhu"
          ],
          "note": "孙氏平定江东后置吴郡太守，孙权起初也在吴县驻军。"
        },
        "220": {
          "faction": "sun",
          "status": "inferred",
          "sources": [
            "sgz-sunce",
            "sgz-wuzhu"
          ],
          "note": "孙氏平定江东后置吴郡太守，孙权起初也在吴县驻军。"
        },
        "263": {
          "faction": "wu",
          "status": "inferred",
          "sources": [
            "jinshu-geo2"
          ],
          "note": "吴郡属吴的扬州。后来孙皓又从吴郡分置吴兴郡。"
        }
      }
    },
    "广陵": {
      "modern": "江苏扬州市一带",
      "control": {
        "200": {
          "faction": "cao",
          "status": "inferred",
          "sources": [
            "sgz-zhangmiao",
            "sgz-wudi"
          ],
          "note": "曹操授陈登广陵太守，又击败吕布、刘备。此处按郡的辖属推定，不代表江边各处都设有守军。"
        },
        "208": {
          "faction": "cao",
          "status": "inferred",
          "sources": [
            "sgz-zhangmiao",
            "sgz-wudi"
          ],
          "note": "曹操授陈登广陵太守，又击败吕布、刘备。此处按郡的辖属推定，不代表江边各处都设有守军。"
        },
        "220": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-wendi"
          ],
          "note": "魏文帝后来东巡到广陵并在故城观兵，按江北徐州辖区推定。"
        },
        "263": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "sgz-sansizhu",
            "zztj-76",
            "sgz-wendi"
          ],
          "note": "《三嗣主传》载吴派冯朝筑广陵城。《通鉴》另记工程最终未成。先前魏军临江观兵和吴任命太守都不足以判定此年实控。"
        }
      }
    },
    "襄平": {
      "modern": "辽宁辽阳市一带（辽东郡治襄平）",
      "control": {
        "200": {
          "faction": "gongsun",
          "status": "inferred",
          "sources": [
            "sgz-gongsundu",
            "hhs-geo5"
          ],
          "note": "公孙度任辽东太守后据有辽东，襄平为郡治。"
        },
        "208": {
          "faction": "gongsun",
          "status": "inferred",
          "sources": [
            "sgz-gongsundu"
          ],
          "note": "204年公孙康继任，后来获封襄平侯。辽东仍由公孙氏掌管。"
        },
        "220": {
          "faction": "gongsun",
          "status": "inferred",
          "sources": [
            "sgz-gongsundu"
          ],
          "note": "公孙康死后，郡中拥立公孙恭。魏文帝加授将军号，公孙氏仍掌辽东。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-mingdi",
            "jinshu-geo1"
          ],
          "note": "238年司马懿在襄平击败公孙渊，辽东归魏。"
        }
      }
    },
    "当阳长坂": {
      "modern": "湖北当阳市一带",
      "control": {
        "200": {
          "faction": "liubiao",
          "status": "inferred",
          "sources": [
            "sgz-liubiao",
            "hhs-geo4"
          ],
          "note": "按长坂所在的当阳县推定。当阳为荆州南郡旧县。"
        },
        "208": {
          "faction": "cao",
          "status": "contested",
          "sources": [
            "sgz-xianzhu",
            "sgz-guanyu"
          ],
          "note": "曹操追及刘备，在长坂击溃其部众。这里标战事胜方，无法确定战后是否驻军。"
        },
        "220": {
          "faction": "sun",
          "status": "inferred",
          "sources": [
            "sgz-wuzhu",
            "hhs-geo4"
          ],
          "note": "关羽退到当阳、转守麦城后兵败。按孙权取得当阳县所在的南郡推定。"
        },
        "263": {
          "faction": "wu",
          "status": "inferred",
          "sources": [
            "jinshu-geo2"
          ],
          "note": "按吴的荆州南郡当阳县推定，长坂具体战场只作区域参考。"
        }
      }
    },
    "宕渠": {
      "modern": "四川渠县一带",
      "control": {
        "200": {
          "faction": "liuzhang",
          "status": "inferred",
          "sources": [
            "sgz-liuzhang",
            "hhs-geo5",
            "jinshu-geo1"
          ],
          "note": "按益州牧刘璋所领巴地推定。《郡国志》将此县列入巴郡，刘璋后来在巴地分郡。"
        },
        "208": {
          "faction": "liuzhang",
          "status": "inferred",
          "sources": [
            "sgz-liuzhang",
            "hhs-geo5",
            "jinshu-geo1"
          ],
          "note": "按益州牧刘璋所领巴地推定。《郡国志》将此县列入巴郡，刘璋后来在巴地分郡。"
        },
        "220": {
          "faction": "liubei",
          "status": "inferred",
          "sources": [
            "sgz-zhangfei",
            "sgz-xianzhu"
          ],
          "note": "张飞任巴西太守，曾在宕渠一带击退张郃，守住巴地。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-houzhu",
            "jinshu-geo1"
          ],
          "note": "此县见于巴西郡县表，按刘禅出降后巴地的归属推定。"
        }
      }
    },
    "阆中": {
      "modern": "四川阆中市一带",
      "control": {
        "200": {
          "faction": "liuzhang",
          "status": "inferred",
          "sources": [
            "sgz-liuzhang",
            "hhs-geo5",
            "jinshu-geo1"
          ],
          "note": "按益州牧刘璋所领巴地推定。《郡国志》将此县列入巴郡，刘璋后来在巴地分郡。"
        },
        "208": {
          "faction": "liuzhang",
          "status": "inferred",
          "sources": [
            "sgz-liuzhang",
            "hhs-geo5",
            "jinshu-geo1"
          ],
          "note": "按益州牧刘璋所领巴地推定。《郡国志》将此县列入巴郡，刘璋后来在巴地分郡。"
        },
        "220": {
          "faction": "liubei",
          "status": "inferred",
          "sources": [
            "sgz-zhangfei",
            "jinshu-geo1"
          ],
          "note": "张飞任巴西太守，次年奉命从阆中出军前往江州。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-houzhu",
            "jinshu-geo1"
          ],
          "note": "此县见于巴西郡县表，按刘禅出降后巴地的归属推定。"
        }
      }
    },
    "桂阳": {
      "modern": "湖南郴州市一带（桂阳郡治郴县）",
      "control": {
        "200": {
          "faction": "liubiao",
          "status": "inferred",
          "sources": [
            "zztj-63",
            "sgz-liubiao",
            "sgz-huanjie",
            "hhs-geo4"
          ],
          "note": "《通鉴》在建安五年记刘表攻平零陵、桂阳。《刘表传》亦载收取二郡，据此推定桂阳郡治郴县年末归刘表。"
        },
        "208": {
          "faction": "liubei",
          "status": "inferred",
          "sources": [
            "zztj-65",
            "sgz-xianzhu",
            "sgz-zhugeliang",
            "sgz-wudi"
          ],
          "note": "《通鉴》把桂阳太守赵范投降刘备、诸葛亮督桂阳等郡系在建安十三年，与《先主传》所载次序相合。按此推定，交接月日未详。"
        },
        "220": {
          "faction": "sun",
          "status": "inferred",
          "sources": [
            "sgz-lvmeng",
            "sgz-xianzhu"
          ],
          "note": "215年吕蒙取得桂阳，孙权和刘备议和时把桂阳划给孙权。"
        },
        "263": {
          "faction": "wu",
          "status": "inferred",
          "sources": [
            "jinshu-geo2"
          ],
          "note": "孙、刘划分荆州后桂阳归孙氏，后属吴的荆州。"
        }
      }
    },
    "箕谷": {
      "modern": "陕西宝鸡天王镇南至太白塘口一带",
      "control": {
        "200": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "zztj-hu71",
            "sgz-zhugeliang",
            "sgz-zhaoyun"
          ],
          "note": "胡三省将箕谷系于褒县以北，与图中采用的宝鸡一带之说不同。228年赵云在此作战，早年谷道由谁掌握仍难确认。"
        },
        "208": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "zztj-hu71",
            "sgz-zhugeliang",
            "sgz-zhaoyun"
          ],
          "note": "胡三省将箕谷系于褒县以北，与图中采用的宝鸡一带之说不同。228年赵云在此作战，早年谷道由谁掌握仍难确认。"
        },
        "220": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "zztj-hu71",
            "sgz-zhugeliang",
            "sgz-zhaoyun"
          ],
          "note": "胡三省将箕谷系于褒县以北，与图中采用的宝鸡一带之说不同。228年赵云在此作战，早年谷道由谁掌握仍难确认。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-zhugeliang",
            "sgz-zhonghui"
          ],
          "note": "箕谷在关中与汉中之间。魏军夺取汉中后，按谷道两端的局势推定。"
        }
      }
    },
    "巴丘": {
      "modern": "湖南岳阳市一带（采用裴松之的巴陵说）",
      "control": {
        "200": {
          "faction": "liubiao",
          "status": "inferred",
          "sources": [
            "yuanhe-27",
            "hhs-geo4",
            "zztj-63",
            "sgz-liubiao"
          ],
          "note": "本图取巴陵说。《元和郡县图志》记巴陵原是汉代下隽县的巴丘，下隽属长沙郡。按《通鉴》所载刘表当年平定长沙推定。"
        },
        "208": {
          "faction": "liubei",
          "status": "inferred",
          "sources": [
            "yuanhe-27",
            "hhs-geo4",
            "zztj-65",
            "sgz-xianzhu",
            "sgz-zhugeliang"
          ],
          "note": "依巴陵说，巴丘在汉代长沙郡下隽县。《通鉴》将长沙归刘备系于建安十三年，据此推定。曹军途经巴丘的记载另有地望之争。"
        },
        "220": {
          "faction": "sun",
          "status": "inferred",
          "sources": [
            "sgz-wuzhu"
          ],
          "note": "按巴陵说，孙权争夺荆州时曾遣鲁肃屯巴丘抵御关羽。"
        },
        "263": {
          "faction": "wu",
          "status": "inferred",
          "sources": [
            "sgz-wuzhu",
            "jinshu-geo2"
          ],
          "note": "按巴陵说及长沙郡归吴的记载推定，其他同名地点不在此列。"
        }
      }
    },
    "益阳": {
      "modern": "湖南益阳市一带",
      "control": {
        "200": {
          "faction": "liubiao",
          "status": "inferred",
          "sources": [
            "hhs-geo4",
            "zztj-63",
            "sgz-liubiao"
          ],
          "note": "《郡国志》列益阳为长沙郡属县。《通鉴》记刘表在建安五年平定长沙张怿，按郡的控制推定，县内驻军未详。"
        },
        "208": {
          "faction": "liubei",
          "status": "inferred",
          "sources": [
            "hhs-geo4",
            "zztj-65",
            "sgz-xianzhu",
            "sgz-zhugeliang"
          ],
          "note": "益阳属长沙郡。《通鉴》将韩玄归降刘备、诸葛亮督长沙等郡系于建安十三年。据郡推定，未见另记驻军。"
        },
        "220": {
          "faction": "sun",
          "status": "inferred",
          "sources": [
            "sgz-lusu",
            "sgz-lvmeng",
            "sgz-xianzhu"
          ],
          "note": "鲁肃曾屯益阳对峙关羽。双方以湘水为界议和，益阳所在长沙郡归孙权。"
        },
        "263": {
          "faction": "wu",
          "status": "inferred",
          "sources": [
            "jinshu-geo2"
          ],
          "note": "孙权从长沙分置衡阳郡，益阳见于衡阳郡县表。"
        }
      }
    },
    "夷陵": {
      "modern": "湖北宜昌市一带",
      "control": {
        "200": {
          "faction": "liubiao",
          "status": "inferred",
          "sources": [
            "sgz-liubiao",
            "hhs-geo4"
          ],
          "note": "按刘表所领南郡推定。夷陵是南郡旧县，扼守峡口。"
        },
        "208": {
          "faction": "sun",
          "status": "contested",
          "sources": [
            "sgz-wuzhu",
            "sgz-zhouyu"
          ],
          "note": "甘宁前往占领夷陵，曹仁派兵围攻，周瑜领兵解围。"
        },
        "220": {
          "faction": "sun",
          "status": "inferred",
          "sources": [
            "sgz-wuzhu",
            "sgz-luxun"
          ],
          "note": "陆逊取得宜都后回屯夷陵，守住峡口。"
        },
        "263": {
          "faction": "wu",
          "status": "inferred",
          "sources": [
            "sgz-lukang",
            "sgz-sansizhu"
          ],
          "nameThen": "西陵",
          "note": "陆抗都督西陵。魏军次年进攻西陵，迫使陆抗等从永安撤军。"
        }
      }
    },
    "街亭": {
      "modern": "甘肃秦安县陇城镇一带（一种地望说）",
      "control": {
        "200": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "zztj-hu71",
            "sgz-xiahouyuan"
          ],
          "note": "街亭有略阳县街泉亭等不同地望说。夏侯渊进兵略阳在214年，不能由此倒推此前的控制者。"
        },
        "208": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "zztj-hu71",
            "sgz-xiahouyuan"
          ],
          "note": "街亭有略阳县街泉亭等不同地望说。夏侯渊进兵略阳在214年，不能由此倒推此前的控制者。"
        },
        "220": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "zztj-hu71",
            "sgz-xiahouyuan",
            "sgz-wudi"
          ],
          "note": "按街亭在略阳县街泉亭一说。214年夏侯渊击败韩遂后回到略阳，再攻兴国，年内平定凉州。由此推定，古战场位置仍有争议。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-mingdi",
            "sgz-zhanghe"
          ],
          "note": "张郃在街亭击败马谡，魏收复陇右三郡。按战场在陇右的记载推定，具体地点有争议。"
        }
      }
    },
    "陈仓": {
      "modern": "陕西宝鸡市陈仓区一带",
      "control": {
        "200": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "hhs-geo1",
            "sgz-machao",
            "sgz-xiahouyuan"
          ],
          "note": "陈仓属右扶风。马腾、韩遂在关中各拥部众，张郃从陈仓进兵则在214年，两者都不能确定当年陈仓的守军。"
        },
        "208": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "hhs-geo1",
            "sgz-machao",
            "sgz-xiahouyuan"
          ],
          "note": "陈仓属右扶风。马腾、韩遂在关中各拥部众，张郃从陈仓进兵则在214年，两者都不能确定当年陈仓的守军。"
        },
        "220": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-zhanghe",
            "sgz-caozhen"
          ],
          "note": "曹操从汉中撤军，张郃退屯陈仓。魏军继续经营这处关中门户。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-caozhen",
            "sgz-mingdi"
          ],
          "note": "曹真曾派郝昭、王生戍守陈仓，蜀军围攻未克。"
        }
      }
    },
    "乌巢": {
      "modern": "河南延津县一带",
      "control": {
        "200": {
          "faction": "cao",
          "status": "contested",
          "sources": [
            "sgz-zhanghe",
            "sgz-wudi"
          ],
          "note": "袁绍遣淳于琼等在乌巢督运。曹操夜袭得胜，此处只标战事结果。"
        },
        "208": {
          "faction": "cao",
          "status": "inferred",
          "sources": [
            "hhs-geo3",
            "sgz-wudi"
          ],
          "note": "《郡国志》酸枣县条注记乌巢在县东。按曹操平定河北后控制黄河两岸推定。"
        },
        "220": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "hhs-geo3",
            "jinshu-geo1"
          ],
          "note": "据酸枣县条注所记乌巢位置，按魏所领兖州陈留郡推定。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "hhs-geo3",
            "jinshu-geo1"
          ],
          "note": "据酸枣县条注所记乌巢位置，按魏所领兖州陈留郡推定。"
        }
      }
    },
    "长沙": {
      "modern": "湖南长沙市一带（长沙郡治临湘）",
      "control": {
        "200": {
          "faction": "liubiao",
          "status": "inferred",
          "sources": [
            "zztj-63",
            "sgz-liubiao",
            "sgz-huanjie",
            "hhs-geo4"
          ],
          "note": "《通鉴》在建安五年记刘表攻平张怿。《刘表传》也记长沙抵抗终止，按此编年推定郡治临湘年末归刘表。"
        },
        "208": {
          "faction": "liubei",
          "status": "inferred",
          "sources": [
            "zztj-65",
            "sgz-xianzhu",
            "sgz-zhugeliang",
            "sgz-wudi"
          ],
          "note": "《通鉴》将韩玄降刘备、诸葛亮督长沙等郡系在建安十三年。《武帝纪》也在次年条目前记刘备取得江南诸郡。按此推定，未详交接月日。"
        },
        "220": {
          "faction": "sun",
          "status": "inferred",
          "sources": [
            "sgz-xianzhu",
            "sgz-lvmeng"
          ],
          "note": "215年吕蒙取长沙，孙、刘议和后长沙归孙权。"
        },
        "263": {
          "faction": "wu",
          "status": "inferred",
          "sources": [
            "jinshu-geo2",
            "sgz-wuzhu"
          ],
          "note": "吴辖荆州长沙郡。孙权晚年曾封孙和为南阳王，让他住在长沙。"
        }
      }
    },
    "鲁阳": {
      "modern": "河南鲁山县一带",
      "control": {
        "200": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "hhs-geo4",
            "sgz-wudi",
            "sgz-liubiao"
          ],
          "note": "《郡国志》列鲁阳为南阳属县。张绣此前降曹，刘表仍在荆州用兵，未见南阳全郡或鲁阳县随张绣交接的明确记载。"
        },
        "208": {
          "faction": "cao",
          "status": "inferred",
          "sources": [
            "hhs-geo4",
            "sgz-wudi"
          ],
          "note": "鲁阳为南阳旧县，在张绣降曹、刘琮以荆州降曹后按郡的局势推定。"
        },
        "220": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "jinshu-geo2"
          ],
          "note": "鲁阳列在南阳郡下，魏、吴分治荆州时南阳归魏。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "jinshu-geo2"
          ],
          "note": "鲁阳列在南阳郡下，魏、吴分治荆州时南阳归魏。"
        }
      }
    },
    "会稽": {
      "modern": "浙江绍兴市一带（会稽郡治山阴）",
      "control": {
        "200": {
          "faction": "sun",
          "status": "attested",
          "sources": [
            "sgz-sunce",
            "sgz-wuzhu"
          ],
          "note": "孙策平定会稽后自领太守，孙权接掌江东后也领会稽太守。"
        },
        "208": {
          "faction": "sun",
          "status": "inferred",
          "sources": [
            "sgz-wuzhu",
            "sgz-luxun"
          ],
          "note": "孙权曾领会稽太守，孙氏在会稽置吏治理。"
        },
        "220": {
          "faction": "sun",
          "status": "inferred",
          "sources": [
            "sgz-wuzhu",
            "sgz-luxun"
          ],
          "note": "孙权曾领会稽太守，孙氏在会稽置吏治理。"
        },
        "263": {
          "faction": "wu",
          "status": "inferred",
          "sources": [
            "jinshu-geo2",
            "sgz-sansizhu"
          ],
          "note": "会稽是吴辖扬州的一郡，孙休又分其一部置建安郡。"
        }
      }
    },
    "丹徒": {
      "modern": "江苏镇江市丹徒一带",
      "control": {
        "200": {
          "faction": "sun",
          "status": "inferred",
          "sources": [
            "hhs-geo4",
            "sgz-sunce",
            "sgz-wuzhu"
          ],
          "note": "丹徒为吴郡旧县，按孙氏任命吴郡太守并控制江东推定。"
        },
        "208": {
          "faction": "sun",
          "status": "inferred",
          "sources": [
            "hhs-geo4",
            "sgz-sunce",
            "sgz-wuzhu"
          ],
          "note": "丹徒为吴郡旧县，按孙氏任命吴郡太守并控制江东推定。"
        },
        "220": {
          "faction": "sun",
          "status": "inferred",
          "sources": [
            "hhs-geo4",
            "sgz-sunce",
            "sgz-wuzhu"
          ],
          "note": "丹徒为吴郡旧县，按孙氏任命吴郡太守并控制江东推定。"
        },
        "263": {
          "faction": "wu",
          "status": "inferred",
          "sources": [
            "sgz-wuzhu",
            "jinshu-geo2"
          ],
          "note": "《吴主传》记孙权曾改丹徒为武进，此地仍在吴辖扬州。"
        }
      }
    },
    "濮阳": {
      "modern": "河南濮阳市一带",
      "control": {
        "200": {
          "faction": "cao",
          "status": "inferred",
          "sources": [
            "sgz-wudi",
            "sgz-lvbu"
          ],
          "note": "吕布一度据濮阳，曹操击败吕布后平定兖州。"
        },
        "208": {
          "faction": "cao",
          "status": "inferred",
          "sources": [
            "sgz-wudi",
            "sgz-lvbu"
          ],
          "note": "吕布一度据濮阳，曹操击败吕布后平定兖州。"
        },
        "220": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "hhs-geo3",
            "sgz-wudi",
            "jinshu-geo1"
          ],
          "note": "濮阳原属东郡，按曹操平兖州后东郡的沿革推定。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "hhs-geo3",
            "sgz-wudi",
            "jinshu-geo1"
          ],
          "note": "濮阳原属东郡，按曹操平兖州后东郡的沿革推定。"
        }
      }
    },
    "陆口": {
      "modern": "湖北嘉鱼县陆溪镇一带",
      "control": {
        "200": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "sjz-35",
            "yuanhe-27",
            "hhs-geo4",
            "sgz-wuzhu"
          ],
          "note": "《水经注》记陆水从下隽流入蒲圻境。《元和郡县图志》另述蒲圻与汉代沙羡的沿革，未能确定入江口当时属哪个县。"
        },
        "208": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "sjz-35",
            "zztj-66",
            "sgz-lusu",
            "sgz-wuzhu"
          ],
          "note": "《通鉴》记周瑜去世后鲁肃屯陆口。《水经注》所记吕蒙城也属于后来争夺长沙等郡时的驻防，不能倒推至赤壁战后。"
        },
        "220": {
          "faction": "sun",
          "status": "inferred",
          "sources": [
            "sgz-lvmeng",
            "sgz-luxun"
          ],
          "note": "鲁肃、吕蒙先后驻守，陆逊接替吕蒙时也到陆口交接。"
        },
        "263": {
          "faction": "wu",
          "status": "inferred",
          "sources": [
            "sgz-luxun",
            "jinshu-geo2"
          ],
          "note": "按吴在陆口的驻防和所领长江南岸江夏地区推定。"
        }
      }
    },
    "皖城": {
      "modern": "安徽潜山市一带",
      "control": {
        "200": {
          "faction": "sun",
          "status": "contested",
          "sources": [
            "sgz-liufu",
            "sgz-wuzhu-jiangbiao"
          ],
          "note": "裴注引《江表传》记李术拒绝听命，孙权在皖城击败李术并迁走其部众。"
        },
        "208": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "sgz-zangba",
            "sgz-liufu",
            "zztj-67",
            "sgz-lvmeng"
          ],
          "note": "《臧霸传》记讨陈兰时臧霸至皖攻吴将韩当。《通鉴》又记朱光屯皖，孙权于214年攻克。未见可确定208年底守方的交接时间。"
        },
        "220": {
          "faction": "sun",
          "status": "inferred",
          "sources": [
            "sgz-wuzhu",
            "sgz-lvmeng"
          ],
          "note": "214年孙权攻克皖城，俘获庐江太守朱光，吕蒙随后领庐江太守。"
        },
        "263": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "sgz-wuzhu",
            "sgz-mingdi",
            "zztj-71"
          ],
          "note": "《吴主传》记243年诸葛恪从皖移驻柴桑。此事在石亭之战以后，但调防不等于交出皖城，仍缺263年城中守方的依据。"
        }
      }
    },
    "祁山": {
      "modern": "甘肃礼县一带",
      "control": {
        "200": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "sgz-xiahouyuan",
            "sgz-mingdi"
          ],
          "note": "马超从汉中回军围祁山，姜叙等向夏侯渊求救，已是214年。这一场围攻不足以确定此前的守方。"
        },
        "208": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "sgz-xiahouyuan",
            "sgz-mingdi"
          ],
          "note": "马超从汉中回军围祁山，姜叙等向夏侯渊求救，已是214年。这一场围攻不足以确定此前的守方。"
        },
        "220": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-mingdi",
            "sgz-xiahouyuan"
          ],
          "note": "夏侯渊平定陇右，魏明帝又追述文帝时巩固祁山防务。设防的确切年份未明。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-houzhu",
            "sgz-dengai"
          ],
          "note": "诸葛亮围祁山后撤军，邓艾后来仍将祁山列为魏须分兵驻守之处。"
        }
      }
    },
    "剑阁": {
      "modern": "四川剑阁县一带",
      "control": {
        "200": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "hhs-liuyan",
            "dsyj-68-jianmen"
          ],
          "note": "剑门一带原属广汉郡葭萌县。这一年赵韪攻刘璋，广汉有人响应，叛乱虽被平定，尚难确认年底山道归属。"
        },
        "208": {
          "faction": "liuzhang",
          "status": "inferred",
          "sources": [
            "dsyj-68-jianmen",
            "sgz-liuzhang",
            "sgz-xianzhu",
            "hy-gz2"
          ],
          "note": "剑门一带原属广汉郡葭萌县。刘璋遣张肃出使后，张肃任广汉太守。刘璋后来还能调遣白水军、让刘备进驻葭萌。按其所辖县地推定。"
        },
        "220": {
          "faction": "liubei",
          "status": "inferred",
          "sources": [
            "sgz-xianzhu",
            "jinshu-geo1"
          ],
          "note": "刘备已取得益州、汉中，并在蜀中分置梓潼郡。按剑阁所在区域推定。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-zhonghui",
            "sgz-dengai"
          ],
          "note": "姜维守剑阁阻挡钟会，得知刘禅出降后，奉命率军投降。"
        }
      }
    },
    "沓中": {
      "modern": "甘肃舟曲县一带（一种地望说）",
      "control": {
        "200": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "zztj-hu78",
            "sgz-jiangwei"
          ],
          "note": "胡三省把沓中考订在羌人聚居区，具体位置仍有争议。姜维后来在这里屯田，无法说明早年谁能在此驻军。"
        },
        "208": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "zztj-hu78",
            "sgz-jiangwei"
          ],
          "note": "胡三省把沓中考订在羌人聚居区，具体位置仍有争议。姜维后来在这里屯田，无法说明早年谁能在此驻军。"
        },
        "220": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "zztj-hu78",
            "sgz-jiangwei"
          ],
          "note": "胡三省把沓中考订在羌人聚居区，具体位置仍有争议。姜维后来在这里屯田，无法说明早年谁能在此驻军。"
        },
        "263": {
          "faction": "wei",
          "status": "contested",
          "sources": [
            "sgz-zhonghui",
            "sgz-dengai"
          ],
          "note": "邓艾奉命向沓中进军牵制姜维。姜维撤往阴平，后来随蜀汉降魏。地望仍有争议。"
        }
      }
    },
    "绵竹": {
      "modern": "四川德阳市旌阳区黄许镇一带",
      "control": {
        "200": {
          "faction": "liuzhang",
          "status": "inferred",
          "sources": [
            "hhs-geo5",
            "sgz-liuzhang"
          ],
          "note": "绵竹是广汉郡旧县。刘璋为益州牧，广汉太守也听命于他。"
        },
        "208": {
          "faction": "liuzhang",
          "status": "inferred",
          "sources": [
            "hhs-geo5",
            "sgz-liuzhang"
          ],
          "note": "绵竹是广汉郡旧县。刘璋为益州牧，广汉太守也听命于他。"
        },
        "220": {
          "faction": "liubei",
          "status": "inferred",
          "sources": [
            "hhs-geo5",
            "sgz-xianzhu"
          ],
          "note": "绵竹原属广汉。刘备称汉中王时将广汉等郡列为所领之地。"
        },
        "263": {
          "faction": "wei",
          "status": "attested",
          "sources": [
            "sgz-dengai",
            "sgz-houzhu"
          ],
          "note": "邓艾在绵竹击败诸葛瞻，随后进至成都，刘禅出降。"
        }
      }
    },
    "江油": {
      "modern": "四川平武县江油关镇一带（原南坝镇）",
      "control": {
        "200": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "hy-gz2",
            "sgz-dengai",
            "sgz-zhonghui"
          ],
          "note": "《华阳国志》记景谷通往江由的山道，魏军到江由、守将马邈投降则在263年。沿途关尉设置不足以断定江由早年由谁驻守。"
        },
        "208": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "hy-gz2",
            "sgz-dengai",
            "sgz-zhonghui"
          ],
          "note": "《华阳国志》记景谷通往江由的山道，魏军到江由、守将马邈投降则在263年。沿途关尉设置不足以断定江由早年由谁驻守。"
        },
        "220": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "hy-gz2",
            "sgz-dengai",
            "sgz-zhonghui"
          ],
          "note": "《华阳国志》记景谷通往江由的山道，魏军到江由、守将马邈投降则在263年。沿途关尉设置不足以断定江由早年由谁驻守。"
        },
        "263": {
          "faction": "wei",
          "status": "attested",
          "sources": [
            "sgz-dengai",
            "sgz-zhonghui"
          ],
          "nameThen": "江由",
          "note": "邓艾经阴平险道到达江由，蜀汉守将马邈投降。"
        }
      }
    },
    "狄道": {
      "modern": "甘肃临洮县一带",
      "control": {
        "200": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "hhs-geo5",
            "sgz-zhangji",
            "sgz-xiahouyuan"
          ],
          "note": "狄道属陇西。张既分兵攻取狄道时，夏侯渊正征讨宋建。宋建割据枹罕，也不能据此断定他控制狄道。"
        },
        "208": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "hhs-geo5",
            "sgz-zhangji",
            "sgz-xiahouyuan"
          ],
          "note": "狄道属陇西。张既分兵攻取狄道时，夏侯渊正征讨宋建。宋建割据枹罕，也不能据此断定他控制狄道。"
        },
        "220": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-zhangji",
            "sgz-xiahouyuan"
          ],
          "note": "张既随夏侯渊讨宋建时，分兵平定临洮、狄道。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-jiangwei",
            "sgz-dengai"
          ],
          "note": "姜维围攻狄道，魏军解围后姜维撤走。此后邓艾仍将狄道列入防守要地。"
        }
      }
    },
    "段谷": {
      "modern": "甘肃天水市秦州区一带",
      "control": {
        "200": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "zztj-hu77",
            "hhs-geo5",
            "sgz-yangfu"
          ],
          "note": "按段谷水在上邽县一说，此地属汉阳郡。韦端派杨阜赴许，仍不足以说明当年控制上邽的军队。"
        },
        "208": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "zztj-hu77",
            "hhs-geo5",
            "sgz-yangfu"
          ],
          "note": "按段谷水在上邽县一说，此地属汉阳郡。韦端派杨阜赴许，仍不足以说明当年控制上邽的军队。"
        },
        "220": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "zztj-hu77",
            "hhs-geo5",
            "sgz-wudi",
            "sgz-wendi"
          ],
          "note": "据胡三省注引杜佑，段谷水在上邽县。上邽属汉阳，曹军214年平定凉州，220年又安置归附部众于汉阳。按这一区域推定。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-jiangwei",
            "sgz-dengai"
          ],
          "note": "邓艾在段谷击败姜维，按魏军此后防守陇右的局势推定。"
        }
      }
    },
    "沔阳": {
      "modern": "陕西勉县一带",
      "control": {
        "200": {
          "faction": "zhanglu",
          "status": "inferred",
          "sources": [
            "hhs-geo5",
            "sgz-zhanglu"
          ],
          "note": "沔阳是汉中旧县，按张鲁据汉中的记载推定。"
        },
        "208": {
          "faction": "zhanglu",
          "status": "inferred",
          "sources": [
            "hhs-geo5",
            "sgz-zhanglu"
          ],
          "note": "沔阳是汉中旧县，按张鲁据汉中的记载推定。"
        },
        "220": {
          "faction": "liubei",
          "status": "inferred",
          "sources": [
            "sgz-xianzhu"
          ],
          "note": "刘备取得汉中后，在沔阳设坛接受汉中王印绶。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-zhonghui",
            "jinshu-geo1"
          ],
          "note": "钟会进军汉中，按汉中郡沔阳县的归属推定。"
        }
      }
    },
    "阳平关": {
      "modern": "陕西勉县武侯镇一带",
      "control": {
        "200": {
          "faction": "zhanglu",
          "status": "inferred",
          "sources": [
            "sgz-zhanglu",
            "sgz-wudi"
          ],
          "note": "张鲁据有汉中，215年曹操西征时张鲁之弟张卫等守阳平关。早年驻守者未详。"
        },
        "208": {
          "faction": "zhanglu",
          "status": "inferred",
          "sources": [
            "sgz-zhanglu",
            "sgz-wudi"
          ],
          "note": "张鲁据有汉中，215年曹操西征时张鲁之弟张卫等守阳平关。早年驻守者未详。"
        },
        "220": {
          "faction": "liubei",
          "status": "inferred",
          "sources": [
            "sgz-xianzhu",
            "sgz-xiahouyuan"
          ],
          "note": "刘备与夏侯渊在阳平关相持，随后夺得汉中。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-zhonghui",
            "sgz-xianzhu"
          ],
          "note": "按汉中随蜀汉归魏推定。《钟会传》所记关城与这里标示的汉末关址未必完全重合。"
        }
      }
    },
    "石亭": {
      "modern": "安徽潜山至桐城一带（取桐城市作区域参照）",
      "control": {
        "200": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "sgz-mingdi",
            "sgz-wuzhu",
            "zztj-71"
          ],
          "note": "魏、吴两方纪传及《通鉴》记载的是228年石亭之战。古战场地望有异说，无法由当年皖城的情况倒推出此地归属。"
        },
        "208": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "sgz-mingdi",
            "sgz-wuzhu",
            "zztj-71"
          ],
          "note": "魏、吴两方纪传及《通鉴》记载的是228年石亭之战。古战场地望有异说，无法由当年皖城的情况倒推出此地归属。"
        },
        "220": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "sgz-mingdi",
            "sgz-wuzhu",
            "zztj-71"
          ],
          "note": "魏、吴两方纪传及《通鉴》记载的是228年石亭之战。古战场地望有异说，无法由当年皖城的情况倒推出此地归属。"
        },
        "263": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "sgz-mingdi",
            "sgz-wuzhu",
            "zztj-71"
          ],
          "note": "《通鉴》在太和二年记陆逊于石亭击败曹休。战场位置有异说，三十五年前的胜负也不能确定此时归属。"
        }
      }
    },
    "阴平": {
      "modern": "甘肃文县一带",
      "control": {
        "200": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "hhs-geo5",
            "hy-gz2"
          ],
          "note": "东汉有阴平道。当地氐、羌部族众多，郡治也曾迁徙，尚难确认当年谁控制这一带。"
        },
        "208": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "hhs-geo5",
            "hy-gz2"
          ],
          "note": "东汉有阴平道。当地氐、羌部族众多，郡治也曾迁徙，尚难确认当年谁控制这一带。"
        },
        "220": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "jinshu-geo1",
            "hy-gz2",
            "sgz-wudi",
            "sgz-zhugeliang"
          ],
          "note": "《晋书》总叙将阴平列在曹操所置郡中。刘备争夺武都、阴平未得，直到229年郭淮退兵，蜀军才取得二郡。按郡域推定。"
        },
        "263": {
          "faction": "wei",
          "status": "contested",
          "sources": [
            "sgz-dengai",
            "sgz-zhonghui"
          ],
          "note": "姜维退经阴平，邓艾由此取小道进入蜀地。刘禅出降后，阴平随蜀地归魏。"
        }
      }
    },
    "樊城": {
      "modern": "湖北襄阳市樊城区，汉水北岸",
      "control": {
        "200": {
          "faction": "liubiao",
          "status": "inferred",
          "sources": [
            "sgz-liubiao",
            "hhs-geo4"
          ],
          "note": "刘表驻军襄阳，领荆州。樊城与襄阳隔汉水相望，按这一带的防区推定。"
        },
        "208": {
          "faction": "cao",
          "status": "inferred",
          "sources": [
            "sgz-wudi",
            "sgz-xuhuang"
          ],
          "note": "刘琮降曹，刘备撤离樊城。徐晃随曹操征荆州时曾分兵驻樊，按曹军控制的襄樊地区推定。"
        },
        "220": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "jinshu-xuandi",
            "sgz-caoren"
          ],
          "note": "《晋书》记曹仁一度撤出樊城和襄阳。《曹仁传》记魏军收复襄阳，未说明当年底樊城是否也已恢复驻军。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-sanshaodi",
            "jinshu-geo2"
          ],
          "note": "魏军曾在樊城抵御吴将朱然。《晋书》记襄阳郡归魏，按襄樊防区推定。"
        }
      }
    },
    "夏口": {
      "modern": "湖北武汉汉阳龟山附近，江汉交会水域",
      "control": {
        "200": {
          "faction": "liubiao",
          "status": "inferred",
          "sources": [
            "sgz-sunjian",
            "sgz-lingtong",
            "hhs-geo4"
          ],
          "note": "刘表派黄祖抵御孙氏。孙权后来进攻江夏，水军曾进入夏口。据此推定汉水入江口一带当时属刘表一方。"
        },
        "208": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "sgz-wuzhu",
            "sgz-xianzhu",
            "sgz-lusu"
          ],
          "note": "孙权击败黄祖后，刘备与江夏太守刘琦会合到达夏口。双方将领在此往来，难据此确定年底由哪一方独守。"
        },
        "220": {
          "faction": "sun",
          "status": "inferred",
          "sources": [
            "sgz-wuzhu",
            "sgz-sunjiao",
            "sgz-sunhuan-jiangxia"
          ],
          "note": "孙刘分荆州后，孙权部将孙皎督夏口。孙皎于219年去世，孙奂接掌部众、领江夏太守。据此推定。"
        },
        "263": {
          "faction": "wu",
          "status": "inferred",
          "sources": [
            "sgz-sansizhu",
            "sgz-sunhuan-jiangxia"
          ],
          "note": "吴在夏口设督。257年夏口督孙壹奔魏，吴将朱异率军至夏口。此后吴仍在当地设防，据前后记载推定。"
        }
      }
    },
    "涪城": {
      "modern": "四川绵阳涪城区，古涪县一带",
      "control": {
        "200": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "hhs-geo5",
            "hhs-liuzhang"
          ],
          "note": "涪县属广汉郡。赵韪起兵攻刘璋，广汉郡有人响应。未能确定当年底涪县城由哪一方驻守。"
        },
        "208": {
          "faction": "liuzhang",
          "status": "inferred",
          "sources": [
            "hhs-geo5",
            "sgz-liuzhang"
          ],
          "note": "涪县属广汉郡。刘璋当时领益州，后来还亲赴涪县迎接刘备，按会面前的辖区推定。"
        },
        "220": {
          "faction": "liubei",
          "status": "inferred",
          "sources": [
            "sgz-xianzhu",
            "jinshu-geo1"
          ],
          "note": "刘备攻刘璋时占领涪城，取得益州后把涪城等县划入梓潼郡。"
        },
        "263": {
          "faction": "wei",
          "status": "attested",
          "sources": [
            "sgz-zhonghui",
            "sgz-jiangwei"
          ],
          "note": "钟会在奏报中说明魏军已占据涪县。姜维等奉刘禅之命到涪县军前投降。"
        }
      }
    },
    "葭萌": {
      "modern": "四川广元昭化镇一带",
      "control": {
        "200": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "hhs-geo5",
            "hhs-liuzhang"
          ],
          "note": "葭萌属广汉郡。赵韪起兵时，郡内有人响应。现有记载不足以确定葭萌城在当年底的守方。"
        },
        "208": {
          "faction": "liuzhang",
          "status": "inferred",
          "sources": [
            "hhs-geo5",
            "sgz-liuzhang",
            "sgz-xianzhu"
          ],
          "note": "葭萌属广汉郡。刘璋后来请刘备北上抵御张鲁，给他增兵，刘备进至葭萌。据此推定此前由刘璋一方控制。"
        },
        "220": {
          "faction": "liubei",
          "status": "inferred",
          "nameThen": "汉寿",
          "sources": [
            "sgz-huojun",
            "jinshu-geo1"
          ],
          "note": "刘备南下攻刘璋时，霍峻留守葭萌，击退来攻的军队。刘备取得益州后改葭萌为汉寿，划入梓潼郡。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "nameThen": "汉寿",
          "sources": [
            "sgz-jiangwei",
            "sgz-zhonghui",
            "jinshu-geo1"
          ],
          "note": "张翼、董厥到汉寿后与姜维等合兵，退守剑阁。随后魏军进至涪县，蜀军奉命投降，按战局推定。"
        }
      }
    },
    "定军山": {
      "modern": "陕西勉县汉水以南，定军山一带",
      "control": {
        "200": {
          "faction": "zhanglu",
          "status": "inferred",
          "sources": [
            "sgz-zhanglu",
            "sgz-huangzhong"
          ],
          "note": "张鲁据汉中，刘璋多次派军攻打未能取胜。定军山在汉中，按郡域推定，未见当年山上驻军的记载。"
        },
        "208": {
          "faction": "zhanglu",
          "status": "inferred",
          "sources": [
            "sgz-zhanglu",
            "sgz-huangzhong"
          ],
          "note": "张鲁控制汉中，直到215年曹操西征。此处按定军山所在的汉中地区推定。"
        },
        "220": {
          "faction": "liubei",
          "status": "inferred",
          "sources": [
            "sgz-xianzhu",
            "sgz-huangzhong"
          ],
          "note": "219年刘备在定军山立营，黄忠击败夏侯渊。曹操退兵后，刘备取得汉中。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-zhonghui",
            "sgz-zhugeliang"
          ],
          "note": "钟会入汉中后曾派人祭诸葛亮墓。诸葛亮葬于定军山，据此及魏军取得汉中的战局推定。"
        }
      }
    },
    "长社": {
      "modern": "河南长葛老城镇一带",
      "control": {
        "200": {
          "faction": "cao",
          "status": "inferred",
          "sources": [
            "hhs-geo2",
            "sgz-wudi"
          ],
          "note": "长社与许县同属颍川郡。曹操奉天子都许，官渡之战时许为其后方，长社据郡域推定。"
        },
        "208": {
          "faction": "cao",
          "status": "inferred",
          "sources": [
            "hhs-geo2",
            "sgz-wudi"
          ],
          "note": "曹操据许，建安十三年南征荆州。长社按许县所在的颍川郡推定，未见该年县城驻军记载。"
        },
        "220": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "hhs-geo2",
            "sgz-wendi",
            "jinshu-geo1"
          ],
          "note": "曹丕受禅建魏，许都所在的颍川郡归魏。长社据郡属推定。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-sanshaodi",
            "jinshu-geo1"
          ],
          "note": "魏景元四年，许昌所在的颍川郡仍在魏境。长社按郡域推定。"
        }
      }
    },
    "荥阳汴水": {
      "modern": "河南郑州古荥镇附近，古汴水沿线",
      "control": {
        "200": {
          "faction": "cao",
          "status": "inferred",
          "sources": [
            "hhs-geo1",
            "sgz-xiahoudun",
            "sgz-wudi"
          ],
          "note": "《郡国志》列荥阳为河南尹属县。夏侯惇为曹操领河南尹，按曹军控制下的县境推定，未详河岸守备。"
        },
        "208": {
          "faction": "cao",
          "status": "inferred",
          "sources": [
            "hhs-geo1",
            "sgz-xiahoudun",
            "sgz-wudi"
          ],
          "note": "荥阳属河南尹。曹操已平定河北，河南地区仍在其控制下。这里只标县域。"
        },
        "220": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "hhs-geo1",
            "sgz-wendi",
            "jinshu-geo1"
          ],
          "note": "魏文帝即位后以洛阳为都，后曾到荥阳校猎。按荥阳所在的河南地区推定。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-sunli",
            "sgz-wendi",
            "jinshu-geo1"
          ],
          "note": "魏文帝曾在荥阳校猎，孙礼曾任荥阳都尉。晋初另置荥阳郡，按此前曹魏辖区推定。"
        }
      }
    },
    "白马": {
      "modern": "河南滑县，东郡白马一带",
      "control": {
        "200": {
          "faction": "cao",
          "status": "contested",
          "sources": [
            "sgz-wudi",
            "sgz-guanyu"
          ],
          "note": "颜良围攻东郡太守刘延，曹操派张辽、关羽等解围。曹操随后迁走居民，沿河西行。此处标解围结果。"
        },
        "208": {
          "faction": "cao",
          "status": "inferred",
          "sources": [
            "hhs-geo3",
            "sgz-wudi"
          ],
          "note": "白马是东郡旧县。官渡战后曹操北渡黄河，又攻下邺城、平定河北，按东郡归属推定。"
        },
        "220": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "hhs-geo3",
            "sgz-wudi",
            "sgz-caobiao"
          ],
          "note": "白马属曹操控制的东郡。曹丕建立魏国后，黄初七年又把曹彪改封到白马。按其前后沿革推定。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-wangling",
            "jinshu-geo1"
          ],
          "note": "魏嘉平元年，令狐愚曾遣人到白马联络曹彪。晋初白马又从东郡划入濮阳国，按前后沿革推定。"
        }
      }
    },
    "濡须口": {
      "modern": "安徽芜湖裕溪口，裕溪河入江一带",
      "control": {
        "200": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "hhs-geo4",
            "dsyj-26",
            "sgz-wuzhu"
          ],
          "note": "这是濡须水入江的水口。孙权修筑濡须坞在十余年后，庐江一带当时有多股力量，未见当年守口记载。"
        },
        "208": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "dsyj-26",
            "sgz-wuzhu",
            "sgz-lvmeng"
          ],
          "note": "孙权在赤壁战后攻合肥，后来又采纳吕蒙的建议筑坞。尚不能据后来的防线确定本年年底水口守方。"
        },
        "220": {
          "faction": "sun",
          "status": "inferred",
          "sources": [
            "sgz-wudi",
            "sgz-zhoutai",
            "sgz-zhuhuan"
          ],
          "note": "孙权在濡须口筑城拒曹，战后周泰留督濡须。朱桓继任，黄武初在这里抵御曹仁。按前后吴军驻防推定。"
        },
        "263": {
          "faction": "wu",
          "status": "inferred",
          "sources": [
            "sgz-zhuhuan",
            "sgz-zhonglimu",
            "dsyj-26"
          ],
          "note": "朱桓曾任濡须督、守濡须城，蜀亡后钟离牧也曾任濡须督。据吴在此处的长期设防推定，当年守将未详。"
        }
      }
    },
    "建威": {
      "modern": "甘肃西和县城至北郊一带",
      "control": {
        "200": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "dsyj-59-longnan",
            "sgz-zhugeliang"
          ],
          "note": "《方舆纪要》称建威在汉末曾设防，未指明守将。诸葛亮进至建威在229年，不能据此确定早年归属。"
        },
        "208": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "dsyj-59-longnan",
            "sgz-zhugeliang"
          ],
          "note": "《方舆纪要》称建威在汉末曾设防，未指明守将。诸葛亮进至建威在229年，不能据此确定早年归属。"
        },
        "220": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-wudi",
            "sgz-yangfu",
            "sgz-zhugeliang",
            "dsyj-59-longnan"
          ],
          "note": "按建威在今西和一带的地望说，曹军已平陇右，武都也尚未被蜀军攻取。由此推定该区域属魏，未能确定城中守军。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-jiangwei",
            "sgz-houzhu",
            "dsyj-59-longnan"
          ],
          "note": "姜维曾在建威等处设防。魏军入蜀时，张翼等听说诸葛绪将进向建威。按刘禅出降后的局势推定，不据此断定谁攻下了城。"
        }
      }
    },
    "合肥新城": {
      "modern": "安徽合肥庐阳区三十岗乡一带",
      "control": {
        "200": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "sgz-liufu",
            "sgz-wuzhu",
            "sgz-manchong"
          ],
          "note": "此时尚未修筑合肥新城。刘馥入合肥、建立扬州治所的记载涉及旧城。"
        },
        "208": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "sgz-liufu",
            "sgz-wuzhu",
            "sgz-manchong"
          ],
          "note": "此时尚未修筑合肥新城。孙权本年进攻的是合肥旧城，旧城守军不能计作新城守军。"
        },
        "220": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "sgz-wuzhu",
            "sgz-manchong"
          ],
          "note": "此时尚未建城。《吴主传》在230年记魏建新城，《满宠传》在233年记移城设防。两条记载都晚于此年。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-manchong",
            "sgz-sanshaodi",
            "jinshu-geo2"
          ],
          "note": "满宠建议将合肥守军移往新城。253年诸葛恪围攻未克，此后按魏军在淮南的防务推定。"
        }
      }
    },
    "繁阳亭": {
      "modern": "河南临颍繁城镇一带",
      "control": {
        "200": {
          "faction": "cao",
          "status": "inferred",
          "sources": [
            "hhs-geo2",
            "sgz-wendi",
            "sgz-xiahouyuan",
            "sgz-lidian"
          ],
          "note": "曹丕受禅的繁阳亭旧属颍川颍阴。曹操曾任夏侯渊为颍川太守，李典任颍阴令。按颍川治下推定。"
        },
        "208": {
          "faction": "cao",
          "status": "inferred",
          "sources": [
            "hhs-geo2",
            "sgz-wendi",
            "sgz-zhaoyan"
          ],
          "note": "《文帝纪》指明繁阳亭在颍阴。《赵俨传》载于禁曾屯颍阴，按曹操对这一带的控制推定。"
        },
        "220": {
          "faction": "wei",
          "status": "attested",
          "nameThen": "繁昌县",
          "sources": [
            "sgz-wendi",
            "hhs-geo2"
          ],
          "note": "曹丕在颍阴县繁阳亭筑坛受禅，随即以此地设置繁昌县。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "nameThen": "繁昌县",
          "sources": [
            "sgz-wendi",
            "jinshu-geo1"
          ],
          "note": "魏文帝在受禅地设置繁昌县。晋初才分置襄城郡，繁昌在其县目中。据魏地沿革推定。"
        }
      }
    },
    "下辩": {
      "modern": "甘肃陇南成县一带",
      "control": {
        "200": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "hhs-geo5",
            "sgz-xiahouyuan"
          ],
          "note": "下辩又写作下辨，东汉属武都郡。夏侯渊进击下辩的记载在这之后，当年县城由谁把守仍未明。"
        },
        "208": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "hhs-geo5",
            "sgz-xiahouyuan"
          ],
          "note": "下辩又写作下辨，东汉属武都郡。夏侯渊进击下辩的记载在这之后，当年县城由谁把守仍未明。"
        },
        "220": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-zhangji",
            "sgz-yangfu",
            "sgz-zhugeliang"
          ],
          "note": "曹洪等在下辩击退吴兰。刘备取汉中后，杨阜迁走郡治和部分居民。按229年蜀军攻取武都前的局势推定，旧城驻军未详。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-zhonghui",
            "dsyj-59-longnan",
            "jinshu-geo1"
          ],
          "note": "《方舆纪要》将武街城系于下辩。魏伐蜀时命诸葛绪进向武街，按蜀汉出降后武都郡的归属推定。"
        }
      }
    },
    "江阳": {
      "modern": "四川泸州江阳区，沱江入长江一带",
      "control": {
        "200": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "hhs-geo5",
            "hhs-liuzhang"
          ],
          "note": "江阳原属犍为郡。赵韪起兵时，犍为郡有人响应。史书未交代当年底江阳一地的守方。"
        },
        "208": {
          "faction": "liuzhang",
          "status": "inferred",
          "sources": [
            "hhs-geo5",
            "sgz-chengji"
          ],
          "note": "刘璋分犍为郡置江阳郡，又任命程畿为江阳太守。按刘璋治理益州时的建置推定。"
        },
        "220": {
          "faction": "liubei",
          "status": "inferred",
          "sources": [
            "sgz-xianzhu",
            "sgz-zhaoyun"
          ],
          "note": "刘备攻取益州时，赵云奉命沿外水向江阳进军。《先主传》将江阳列在已经平定的地方中。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-houzhu",
            "sgz-dengai",
            "hhs-geo5"
          ],
          "note": "刘禅在成都向邓艾投降。按蜀汉益州郡县的归属变化推定，未见江阳单独交接的记载。"
        }
      }
    },
    "曲阿": {
      "modern": "江苏丹阳一带",
      "control": {
        "200": {
          "faction": "sun",
          "status": "inferred",
          "sources": [
            "sgz-sunce",
            "sgz-zhouyu",
            "sgz-wuzhu",
            "hhs-geo4"
          ],
          "note": "孙策与周瑜攻入曲阿，刘繇退走。曲阿属吴郡，孙权在这一年继领孙策旧部，吴郡在所领之内。"
        },
        "208": {
          "faction": "sun",
          "status": "inferred",
          "sources": [
            "sgz-sunshao",
            "sgz-wuzhu",
            "hhs-geo4"
          ],
          "note": "孙权平定丹杨内乱后，把曲阿、丹徒两县交给孙韶，允许他自行任命长吏。据此推定曲阿仍由孙氏控制。"
        },
        "220": {
          "faction": "sun",
          "status": "inferred",
          "sources": [
            "sgz-sunshao",
            "sgz-wuzhu"
          ],
          "note": "孙权曾让孙韶在曲阿设置长吏，黄武年间《吴主传》仍记曲阿上报地方事务。按前后记载推定。"
        },
        "263": {
          "faction": "wu",
          "status": "inferred",
          "nameThen": "云阳",
          "sources": [
            "sgz-wuzhu",
            "sgz-sansizhu",
            "jinshu-geo2"
          ],
          "note": "孙权曾改曲阿为云阳。孙休即位前赴都时经过此地，吴地始终由孙氏控制。"
        }
      }
    },
    "易京": {
      "modern": "河北容城晾马台镇南阳村一带",
      "control": {
        "200": {
          "faction": "yuanshao",
          "status": "inferred",
          "sources": [
            "hhs-gongsunzan",
            "sgz-yuanshao",
            "sgz-wudi"
          ],
          "note": "袁绍在前一年攻破公孙瓒据守的易京，派袁熙掌幽州。据攻取结果推定，仅指旧营垒所在地区。"
        },
        "208": {
          "faction": "cao",
          "status": "inferred",
          "sources": [
            "hhs-gongsunzan",
            "hhs-geo2",
            "sgz-wudi"
          ],
          "note": "《后汉书》注将易京系于易县，东汉属河间。曹操平定河北，袁氏已败亡，按河间地区推定。"
        },
        "220": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "hhs-gongsunzan",
            "hhs-geo2",
            "sgz-wudi",
            "sgz-cuilin"
          ],
          "note": "易京故址按东汉易县、河间一带推定。曹操已平河北，魏初仍设置河间太守。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "hhs-gongsunzan",
            "hhs-geo2",
            "sgz-cuilin",
            "jinshu-geo1"
          ],
          "note": "易京故址位于河间、涿郡交界一带，两地都已归入魏的河北辖区。只标故址所在地区。"
        }
      }
    },
    "武关": {
      "modern": "陕西丹凤武关一带",
      "control": {
        "200": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "sgz-lvbu",
            "hhs-geo1",
            "hhs-geo4"
          ],
          "note": "武关在商县以东、析县以西。吕布在192年曾从这里出关，通行记录不能说明八年后的守方。"
        },
        "208": {
          "faction": "cao",
          "status": "inferred",
          "sources": [
            "hhs-geo1",
            "hhs-geo4",
            "sgz-wudi",
            "zztj-hu65"
          ],
          "note": "武关在京兆商县与南阳析县之间。上洛都尉曾截获南逃的高干，刘琮又于本年降曹。按关道两端的局势推定。"
        },
        "220": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "hhs-geo1",
            "hhs-geo4",
            "sgz-zhangji",
            "sgz-caoren"
          ],
          "note": "张既在曹操平定关中后治理京兆，曹仁又平定南阳的宛城之乱。按商县、析县分属的京兆和南阳推定。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "hhs-geo1",
            "jinshu-geo1",
            "jinshu-geo2"
          ],
          "note": "武关在商县以东，通往荆州。晋初从京兆南部分置上洛郡，商县在其中。按魏末京兆、南阳的辖区推定。"
        }
      }
    },
    "白狼山": {
      "modern": "辽宁喀左白塔子镇一带",
      "control": {
        "200": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "sgz-wuwan",
            "sgz-wudi",
            "zztj-hu65"
          ],
          "note": "袁绍与辽西乌丸首领蹋顿结好，双方有军事合作。山地位置有异说，也未见袁军在此设防的记录。"
        },
        "208": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "sgz-wudi",
            "sgz-tianchou",
            "zztj-hu65"
          ],
          "note": "曹操在207年击破蹋顿，九月从柳城撤军。按《田畴传》白狼堆距柳城仍有二百余里，战果不能说明次年留守。"
        },
        "220": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "sgz-wuwan",
            "sgz-tianchou",
            "zztj-hu65"
          ],
          "note": "胡三省注列石城、凡城等地望线索。乌丸部众降曹的记载不能说明白狼山在魏初的实际守方。"
        },
        "263": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "jinshu-geo1",
            "sgz-mingdi",
            "zztj-hu65"
          ],
          "note": "魏已消灭辽东公孙氏，但白狼山具体地望尚难确定。未能核到当年山地所在县及实控依据。"
        }
      }
    },
    "居巢": {
      "modern": "安徽巢湖市，巢湖东岸一带",
      "control": {
        "200": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "hhs-geo4",
            "sgz-zhouyu",
            "sgz-lusu"
          ],
          "note": "居巢属庐江郡。周瑜曾任居巢长，已在198年东归孙策。袁术死后，未见当年县城交接的明确记载。"
        },
        "208": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "sgz-zangba",
            "sgz-wudi",
            "dsyj-26"
          ],
          "note": "《臧霸传》记曹军攻破居巢，在讨陈兰一事之前，未明记破城年月。不能据此确定208年末守方。"
        },
        "220": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "sgz-wudi",
            "sgz-xiahoudun",
            "sgz-zhangliao",
            "sgz-zangba"
          ],
          "note": "曹操217年留军屯居巢。后来夏侯惇督军还寿春，张辽还屯陈郡，臧霸也调任青州。未见本年年底接防记录。"
        },
        "263": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "jinshu-geo2",
            "sgz-mingdi",
            "dsyj-26"
          ],
          "note": "《晋书》明确合肥以北至寿春属魏，居巢在合肥以南。孙权曾从居巢湖口进兵，不能据此判定县城此年的归属。"
        }
      }
    },
    "乌林": {
      "modern": "湖北洪湖乌林镇，长江北岸",
      "control": {
        "200": {
          "faction": "liubiao",
          "status": "inferred",
          "sources": [
            "sgz-liubiao",
            "hhs-geo4"
          ],
          "note": "按今洪湖乌林的地望，参照刘表所领荆州南郡、江夏一带推定。具体水寨的位置未详。"
        },
        "208": {
          "faction": "alliance",
          "status": "contested",
          "sources": [
            "sgz-lvmeng",
            "sgz-zhouyu",
            "sgz-xianzhu"
          ],
          "note": "吕蒙与周瑜、程普等在乌林击破曹军，刘备与吴军合力追击。此处标示孙刘联军的战果，战后驻军未详。"
        },
        "220": {
          "faction": "sun",
          "status": "inferred",
          "sources": [
            "sgz-lvmeng",
            "sgz-luxun",
            "sgz-wuzhu"
          ],
          "note": "吕蒙曾屯陆口，食邑包括州陵。孙权又取得南郡，按今洪湖乌林所在的沿江地带推定。"
        },
        "263": {
          "faction": "wu",
          "status": "inferred",
          "sources": [
            "jinshu-geo2",
            "sgz-lvmeng"
          ],
          "note": "《晋书》记南郡属吴，州陵列在南郡。按今洪湖乌林与州陵一带的地望推定，不能推广到整个长江北岸。"
        }
      }
    },
    "海昌": {
      "modern": "浙江海宁一带",
      "control": {
        "200": {
          "faction": "sun",
          "status": "inferred",
          "sources": [
            "taiping-93",
            "hhs-geo4",
            "sgz-zhuzhi",
            "sgz-wuzhu"
          ],
          "note": "《太平寰宇记》把盐官旧地系于海盐、由拳，两县均属吴郡。朱治击败许贡后接掌吴郡，孙策死后拥立孙权。按郡推定。"
        },
        "208": {
          "faction": "sun",
          "status": "inferred",
          "sources": [
            "sgz-zhuzhi",
            "sgz-luxun",
            "sgz-luxun-lushicitang",
            "taiping-93"
          ],
          "note": "朱治为孙权治理吴郡，陆逊也曾受命在海昌屯田并兼领县事。据吴郡辖地推定，陆逊任职确年未详。"
        },
        "220": {
          "faction": "sun",
          "status": "inferred",
          "sources": [
            "sgz-luxun",
            "sgz-luxun-lushicitang",
            "sgz-zhuzhi",
            "jinshu-geo2"
          ],
          "note": "《陆逊传》载海昌屯田，裴注将海昌对应到盐官。孙权持续经营吴郡，据此推定。"
        },
        "263": {
          "faction": "wu",
          "status": "inferred",
          "sources": [
            "sgz-luxun-lushicitang",
            "jinshu-geo2",
            "taiping-93"
          ],
          "note": "按裴注所记海昌与盐官的对应关系及吴郡沿革推定。县名和建置变化的具体年代尚有异说。"
        }
      }
    },
    "侯和": {
      "modern": "甘肃临潭县新城镇一带",
      "control": {
        "200": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "sgz-sanshaodi",
            "zztj-hu78-houhe"
          ],
          "note": "胡三省结合洮水沿岸的古地名考证侯和。可核的战事在262年，当年当地的军队归属未明。"
        },
        "208": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "sgz-sanshaodi",
            "zztj-hu78-houhe"
          ],
          "note": "胡三省结合洮水沿岸的古地名考证侯和。可核的战事在262年，当年当地的军队归属未明。"
        },
        "220": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "sgz-zhangji",
            "zztj-hu78-houhe"
          ],
          "note": "张既曾攻取临洮、狄道。侯和的古址和所属县境仍有疑问，不能由这两处的战果认定侯和此年的归属。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-sanshaodi",
            "sgz-dengai",
            "zztj-hu78-houhe"
          ],
          "note": "上年邓艾在侯和击败姜维，姜维退住沓中。按胡三省考证的塞内地望和魏军在洮水一带的防务推定。"
        }
      }
    },
    "雒县": {
      "modern": "四川广汉雒城，鸭子河南岸一带",
      "control": {
        "200": {
          "faction": "unknown",
          "status": "unattested",
          "sources": [
            "hhs-geo5",
            "hhs-liuzhang"
          ],
          "note": "雒县属广汉郡。赵韪攻刘璋，广汉郡有人响应。仅凭郡级记载，无法判断年底县城的归属。"
        },
        "208": {
          "faction": "liuzhang",
          "status": "inferred",
          "sources": [
            "hhs-geo5",
            "sgz-liuzhang",
            "sgz-xianzhu"
          ],
          "note": "雒县属广汉郡。刘璋领益州，后来由其子刘循守雒城，按刘备入蜀前的辖区推定。"
        },
        "220": {
          "faction": "liubei",
          "status": "inferred",
          "sources": [
            "sgz-xianzhu"
          ],
          "note": "214年夏，刘备攻破刘循所守的雒城，随后进围成都。此后刘备领益州。"
        },
        "263": {
          "faction": "wei",
          "status": "inferred",
          "sources": [
            "sgz-dengai",
            "sgz-houzhu"
          ],
          "note": "邓艾攻破绵竹后进军到雒县，刘禅派使者送降书。按魏军进驻和蜀汉出降推定。"
        }
      }
    },
    "固陵": {
      "modern": "浙江杭州滨江区西兴一带",
      "control": {
        "200": {
          "faction": "sun",
          "status": "inferred",
          "sources": [
            "hhs-geo4",
            "sgz-sunjing",
            "sgz-wuzhu"
          ],
          "note": "固陵在浙江南岸，属会稽郡余暨县一带。孙策击败王朗后据会稽，孙权继领会稽太守，据郡域推定。"
        },
        "208": {
          "faction": "sun",
          "status": "inferred",
          "sources": [
            "hhs-geo4",
            "sgz-sunjing",
            "sgz-wuzhu"
          ],
          "note": "孙权承孙策所据江东诸郡，赤壁之战时会稽仍在其境。固陵按余暨县所属的会稽郡推定。"
        },
        "220": {
          "faction": "sun",
          "status": "inferred",
          "sources": [
            "hhs-geo4",
            "sgz-wuzhu",
            "jinshu-geo2"
          ],
          "note": "孙权据江东，固陵按会稽郡余暨县一带推定。此时孙权尚未称帝。"
        },
        "263": {
          "faction": "wu",
          "status": "inferred",
          "sources": [
            "sgz-sansizhu",
            "jinshu-geo2"
          ],
          "note": "吴已分会稽东部置临海郡。固陵所在的永兴县一带仍属会稽，按郡域推定归吴。"
        }
      }
    }
  }
};
