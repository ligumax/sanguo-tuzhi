/* Literary illustrations are artistic interpretations, not historical evidence. */
window.SANGUO_VISUALS = (() => {
  const artwork = window.SANGUO_ILLUSTRATIONS || { portraits: {}, chapters: {} };
  const source = {
    type: '艺术创作',
    title: '本站主题插画',
    note: '人物为艺术形象；场景为主题意象，不是历史现场复原。',
  };
  const scenes = {
    cottage: {
      src: 'assets/images/illustrations/longzhong-cottage.webp',
      preview: 'assets/images/illustrations/longzhong-cottage-640.webp',
      width: 1536,
      alt: '竹林草庐间，两位文士相对交谈',
      label: '草庐问策',
    },
    library: {
      src: 'assets/images/illustrations/library-desk.webp',
      preview: 'assets/images/illustrations/library-desk-640.webp',
      width: 1536,
      alt: '卷轴、竹简与笔墨铺陈的古典书案',
      label: '书卷寻踪',
    },
    peach: {
      src: 'assets/images/illustrations/peach-garden.webp',
      preview: 'assets/images/illustrations/peach-garden-640.webp',
      width: 1536,
      alt: '桃花树下刘备、关羽、张飞结义的文学想象',
      label: '桃园结义',
    },
    court: {
      src: 'assets/images/illustrations/imperial-court.webp',
      alt: '深远宫门与殿前群臣的朝堂主题插画',
      label: '朝堂风云',
    },
    journey: {
      src: 'assets/images/illustrations/mountain-journey.webp',
      alt: '行旅穿过青绿山川与蜿蜒栈道',
      label: '山河行旅',
    },
    camp: {
      src: 'assets/images/illustrations/northern-camp.webp',
      alt: '北地山峦下的营帐、军旗与行军队伍',
      label: '北地军营',
    },
    alliance: {
      src: 'assets/images/illustrations/river-alliance.webp',
      alt: '临江亭中两位文士对坐议事',
      label: '江亭议盟',
    },
    fleet: {
      src: 'assets/images/illustrations/river-fleet.webp',
      alt: '江面上列阵的古代战船',
      label: '江上舟师',
    },
    chibi: {
      src: 'assets/images/illustrations/chibi-hero.webp',
      preview: 'assets/images/illustrations/chibi-hero-640.webp',
      width: 2172,
      alt: '赤壁主题的江上战船与暮色',
      label: '赤壁风云',
    },
    landscape: {
      src: 'assets/images/illustrations/map-base.webp',
      alt: '青绿山水与城邑组成的三国绘卷',
      label: '山河长卷',
    },
    people: {
      src: 'assets/images/illustrations/people-banner.webp',
      preview: 'assets/images/illustrations/people-banner-640.webp',
      width: 1983,
      alt: '三国人物群像插画',
      label: '群英众相',
    },
  };
  const chapterGroups = [
    'court',
    'camp',
    'journey',
    'cottage',
    'fleet',
    'alliance',
    'journey',
    'camp',
    'journey',
    'camp',
    'court',
    'landscape',
  ];
  const chapterOverrides = {
    1: 'peach',
    37: 'cottage',
    38: 'cottage',
    43: 'alliance',
    44: 'fleet',
    45: 'fleet',
    46: 'fleet',
    47: 'fleet',
    48: 'fleet',
    49: 'chibi',
    50: 'chibi',
  };
  const portraits = {
    'cao-cao': 'assets/images/portraits/cao-cao.webp',
    'cao-pi': 'assets/images/portraits/cao-pi.webp',
    'liu-bei': 'assets/images/portraits/liu-bei.webp',
    'lu-su': 'assets/images/portraits/lu-su.webp',
    'zhang-fei': 'assets/images/portraits/zhang-fei.webp',
    'zhao-yun': 'assets/images/portraits/zhao-yun.webp',
    'guan-yu': 'assets/images/portraits/guan-yu.webp',
    'sun-quan': 'assets/images/portraits/sun-quan.webp',
    'zhou-yu': 'assets/images/portraits/zhou-yu.webp',
    'sima-yi': 'assets/images/portraits/sima-yi.webp',
    'liu-shan': 'assets/images/portraits/liu-shan.webp',
    // Reuse the small portraits from the relief map for the same five profiles.
    'p-5f20-8fbd': 'assets/images/portraits/scroll/zhang-liao.webp',
    'p-5415-8499': 'assets/images/portraits/scroll/lu-meng.webp',
    'p-9646-900a': 'assets/images/portraits/scroll/lu-xun.webp',
    'p-59dc-7ef4': 'assets/images/portraits/scroll/jiang-wei.webp',
    'p-9093-827e': 'assets/images/portraits/scroll/deng-ai.webp',
    ...Object.fromEntries(Object.entries(artwork.portraits).map(([id, item]) => [id, item.src])),
  };
  function attachPortraits(people) {
    for (const person of people) {
      if (portraits[person.id]) person.portrait = portraits[person.id];
      person.portraitCrop = person.id === 'zhuge-liang' ? '160 65 650 740' : '100 40 824 980';
    }
  }
  if (window.SANGUO_DATA.people) attachPortraits(window.SANGUO_DATA.people);
  const chapter = (number) =>
    artwork.chapters[number] ||
    scenes[chapterOverrides[number] || chapterGroups[Math.floor((number - 1) / 10)] || 'landscape'];
  return {
    source,
    scenes,
    portraits,
    chapter,
    attachPortraits,
    eraPaintings: {
      184: 'assets/images/illustrations/scroll-scenes/05-uprising.webp',
      190: 'assets/images/illustrations/scroll-scenes/07-journey.webp',
      200: 'assets/images/illustrations/scroll-scenes/03-guandu.webp',
      208: 'assets/images/illustrations/scroll-scenes/01-chibi.webp',
      220: 'assets/images/illustrations/scroll-scenes/06-court.webp',
      263: 'assets/images/illustrations/scroll-scenes/09-pass.webp',
      280: 'assets/images/illustrations/scroll-scenes/11-river.webp',
    },
    storyParts: [
      ['camp', 'alliance', 'fleet'],
      ['alliance', 'fleet', 'chibi'],
      ['camp', 'alliance', 'landscape'],
    ],
  };
})();
