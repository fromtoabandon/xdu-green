// 各页的介绍和互动内容。使用说明中列有导出网页、补充相册的方法。
const departments = [
  {
    id: "classroom", name: "环境教育", place: "社区与学校",
    image: "departments-classroom.webp",
    brief: "走进社区和学校，和小朋友一起探索自然。",
    tagline: "从孩子们的一句“为什么”开始",
    story: "饮料盒能跑多远？小鸟的翅膀怎么画？我们把环保课带进社区和学校，陪小朋友拼出纸盒小车，对照图卡画小鸟，再一起展示亲手做的小花盆。",
    action: "走进课堂", section: "一堂环保课", task: "选择一件小物品，看看如何用它上一堂环保课。", activity: "课堂小实验",
    steps: [
      ["纸盒还能做什么？", "喝完饮料，空盒子会去哪儿？跟着志愿者看看，怎样把纸盒变成一辆小车。"],
      ["拼出小车的模样", "试着把两个大小不同的纸盒拼在一起。哪里是车头，哪里是驾驶室？"],
      ["让车轮转起来", "给小车装上瓶盖做的轮子，轻轻推一推。猜猜怎样才能让它跑得更直？"]
    ],
    feature: {
      type: "ideas", title: "如果你来当小老师",
      intro: "选一件小物品，看看怎样用它给孩子们上一堂环保课。",
      options: [
        ["一片落叶", "树叶的正反面一样吗？让孩子们观察落叶的纹路，再画一张树叶名片，试着找到它来自哪棵树。"],
        ["一张废纸", "只写过一面的纸，还算废纸吗？把空白的一面朝上，和孩子们一起装订成一本观察日记。"],
        ["一个空瓶", "一个瓶子能用几次？用洗净的旧瓶子给教室里的绿植浇水，再请大家想想它还能做什么。"]
      ]
    }
  },
  {
    id: "qinling", name: "秦岭行", place: "秦岭山间",
    image: "departments-qinling.webp",
    brief: "沿山道捡拾垃圾，向游客宣传无痕登山。",
    tagline: "上山看风景，下山带走垃圾",
    story: "带上捡拾钳和垃圾袋，我们结伴走进秦岭。沿山路捡起散落的包装袋和饮料瓶，也邀请擦肩而过的游客一起守护这片山林。",
    action: "了解净山行动", section: "净山路上的三件事", task: "跟着清单把四件物品装进净山背包。", activity: "整理背包",
    steps: [
      ["沿山路观察", "在登山途中留意步道两侧，尤其是休息点附近容易被忽略的纸巾和包装袋。"],
      ["边走边捡", "和同伴分工，一人用捡拾钳清理路边的垃圾，一人撑开袋子收集。"],
      ["把垃圾带下山", "把捡到的垃圾和自己的废弃物一起带下山，也把这份习惯分享给沿途的游客。"]
    ],
    feature: {
      type: "check", title: "装好你的净山背包",
      intro: "出发前，勾选你准备好的物品。", done: "四样都装好了！给带下山的垃圾留一点空间吧。",
      options: ["捡拾钳", "手套", "垃圾袋", "自用水壶"]
    }
  },
  {
    id: "river", name: "乐水行", place: "河流沿岸",
    image: "departments-river.webp",
    brief: "沿河清理岸边垃圾，和路过的人聊聊护水。",
    tagline: "在垃圾入水前，捡起它",
    story: "一阵风就可能把岸上的塑料袋吹进河里。我们沿河步行，清理散落在岸边的垃圾，和来散步的人聊聊保护河流的小办法。",
    action: "沿河走一走", section: "一次净岸行动", task: "选择一个观察点，看看岸上的垃圾可能从哪里来。", activity: "河岸观察",
    steps: [
      ["看一段河岸", "沿着步道慢慢走，看看长椅旁、草丛里和岸边哪些地方容易积下垃圾。"],
      ["清理沿岸垃圾", "结伴捡起岸上能安全够到的瓶罐、纸巾和塑料袋，收好后分类投放。"],
      ["和路人聊护水", "从刚捡起的塑料包装说起，邀请路过的朋友在散步结束时把垃圾一起带走。"]
    ],
    feature: {
      type: "ideas", title: "河岸观察笔记",
      intro: "换个观察点，看看垃圾是怎么来到河边的。",
      options: [
        ["休息长椅", "休息时落下的纸杯，可能被风吹到岸边。离开前再回头看一眼，把座位旁的物品带走。"],
        ["岸边草丛", "草丛会挂住塑料袋和零食包装。清理步道时可以留心草丛边缘，尽量不踩踏植物。"],
        ["步道排水口", "下雨时，路面的小包装可能随雨水流向排水口。及时清理路面，也能减少进入河流的垃圾。"]
      ]
    }
  },
  {
    id: "donation", name: "衣物回收", place: "西电校园",
    image: "departments-donation.webp",
    brief: "收集校园闲置衣物，捐给有需要的人。",
    tagline: "让闲置的衣服，遇见下一位主人",
    story: "一件不再合身的外套，还可以陪另一个人度过冬天。我们在校园里收集同学们的闲置衣物，整理后捐给有需要的人。",
    action: "了解捐衣流程", section: "一件衣服的旅程", task: "完成四项捐衣检查，让衣服准备好再次出发。", activity: "捐衣自查",
    steps: [
      ["从衣柜出发", "挑出不常穿、仍然完好的衣物，核对当次活动的收集范围，洗净并晒干。"],
      ["在校园里相遇", "把衣物带到校内回收点，交给志愿者，大家一起检查、分类和整理。"],
      ["整理好再捐出", "将适合继续穿着的衣物整理打包，捐给有需要的人，让它们重新派上用场。"]
    ],
    feature: {
      type: "check", title: "捐衣前，检查一下",
      intro: "拿出准备捐赠的衣服，逐项确认。", done: "检查完成！折好衣物，按当次活动通知送到回收点。",
      options: ["符合本次收集范围", "已洗净并晾干", "纽扣、拉链完好", "口袋已经清空"]
    }
  },
  {
    id: "games", name: "环保总动员", place: "校园主题活动",
    image: "departments-games.webp",
    brief: "在校园“大逃杀”里闯关，边玩边学环保知识。",
    tagline: "把整个校园变成环保游乐场",
    story: "在“大逃杀”等大型校园活动中，环保知识就是闯关的线索。我们把日常的环保问题编进游戏，让同学们在和队友的讨论中找到答案。",
    action: "了解校园闯关", section: "走进校园“大逃杀”", task: "完成五道情境题，看看你的环保知识储备。", activity: "环保小测",
    steps: [
      ["把知识变成关卡", "从垃圾分类、旧物利用等身边的话题里找灵感，设计有趣的环保游戏。"],
      ["和队友一起闯关", "遇到一道难题，听听队友的思路，商量出大家认可的答案。"],
      ["把答案用在生活里", "游戏结束后再想想，下一次整理衣柜、登山或散步时，哪些知识能派上用场？"]
    ],
    feature: {
      type: "quiz", title: "五道题，来一场热身赛",
      intro: "从环保课堂到秦岭山路，五道题带你逛遍五个部门。每一题都有解说，答完就能收集环保总动员纪念章。"
    }
  }
];

// 每个部门独立的活动相册。focus 指定缩略图的取景位置，放大后始终显示完整照片。
const departmentAlbums = {
  classroom: [
    { src: "photos-cart-lesson.webp", theme: "创意手工", title: "纸盒小车开课啦", alt: "红马甲志愿者在屏幕旁讲解纸盒小车的做法，前排的小朋友手里拿着饮料盒", step: 1 },
    { src: "photos-class-birds.webp", theme: "创意手工", title: "彩笔下的小鸟", alt: "小朋友对照桌上的鸟类图卡，用彩笔在透明片上描画小鸟", portrait: true, focus: "50% 27%" },
    { src: "photos-class-board.webp", theme: "课堂互动", title: "一起画满黑板", alt: "几位小朋友站在西电的讲台前，用彩色粉笔在黑板上一起画画", focus: "46% 15%" },
    { src: "photos-cart-body.webp", theme: "创意手工", title: "用饮料盒搭车身", alt: "小朋友把两个大小不同的黄色饮料盒拼在一起，搭出小车的轮廓", focus: "50% 58%", portrait: true, step: 2 },
    { src: "photos-class-audience.webp", theme: "社区时光", title: "社区课堂开讲了", alt: "投影仪亮起来，前排的孩子和后排的大人一起望向讲台", focus: "41% 34%" },
    { src: "photos-class-experiment.webp", theme: "课堂互动", title: "围在桌边做实验", alt: "志愿者陪着孩子们做小实验，大家凑近观察纸杯和托盘里的材料", portrait: true, focus: "50% 75%" },
    { src: "photos-class-outdoors.webp", theme: "社区时光", title: "户外羽毛球时间", alt: "小朋友拿起球拍，在社区空地上打羽毛球，志愿者在一旁观看", focus: "67% 57%" },
    { src: "photos-cart-wheels.webp", theme: "创意手工", title: "瓶盖变车轮", alt: "两枚红色瓶盖串成一对车轮，旁边的小手正在折粉色彩纸", focus: "50% 14%", portrait: true, step: 3 },
    { src: "photos-class-answer.webp", theme: "课堂互动", title: "我有一个想法", alt: "教室里，一位小朋友站起来发言，身旁的同学转身倾听", focus: "45% 61%" },
    { src: "photos-class-display.webp", theme: "社区时光", title: "举起我的作品", alt: "小朋友双手举起写了字、贴有白色圆点的透明片，展示自己的作品", focus: "50% 58%" },
    { src: "photos-cart-workshop.webp", theme: "创意手工", title: "给小车穿上新衣", alt: "小朋友用紫色彩纸包裹车身，桌子另一边摆着装好车轮的纸盒小车", focus: "50% 60%", portrait: true },
    { src: "photos-talk.webp", theme: "课堂互动", title: "社区里的环保课堂", alt: "志愿者借助屏幕上的图片，给小朋友讲解环保知识" },
    { src: "photos-class-flowers.webp", theme: "创意手工", title: "捧着小花盆合个影", alt: "孩子们捧着自己装饰的花盆，枝条上点缀着五颜六色的小花", focus: "50% 30%" },
    { src: "photos-community.webp", theme: "社区时光", title: "走进飞天路社区", alt: "志愿者们在飞天路社区门前合影" }
  ],
  qinling: [],
  river: [],
  donation: [],
  games: []
};

// 总览穿插活动现场和团队日常，按主题筛选仍保留各自的顺序。
const gallery = departments.flatMap(({id, name}) => departmentAlbums[id].map(photo => ({...photo, category: name})));
const teamMoments = [
  { src: "photos-mascots.webp", title: "今天的特别嘉宾", alt: "同学们和一绿一粉两只青蛙人偶合照", snapshot: true },
  { src: "photos-barbecue.webp", title: "草地上的烧烤时光", alt: "伙伴们在户外的烧烤桌旁一起准备食物" },
  { src: "photos-gathering.webp", title: "围坐一桌的我们", alt: "环保部的伙伴们在长桌两侧聚餐" }
];
const gap = gallery.length / teamMoments.length;
teamMoments.forEach((moment, i) => gallery.splice(Math.round((i + .5) * gap) + i, 0, moment));

// 关于我们板块的合影也可以在相册中翻到。
const teamPhoto = { src: "photos-team.webp", title: "西电青协环保部合影", alt: "环保部的伙伴们在教室里合影" };

// correct 从 0 开始计数，0 表示第一项。
const questions = [
  {
    topic: "环境教育",
    question: "小朋友想给植物做一张观察卡，哪种材料更节省纸张？",
    choices: ["新买的一本画册", "只用过一面的草稿纸", "刚打印好的空白表格"],
    correct: 1,
    why: "把草稿纸翻个面，空白的一面刚好可以画叶片、记日期，原有的纸就多了一次用途。"
  },
  {
    topic: "秦岭行",
    question: "登山时吃完一个橘子，果皮怎么处理更合适？",
    choices: ["装进随身垃圾袋，带下山", "放在树下等它分解", "塞进山路边的石缝"],
    correct: 0,
    why: "果皮也需要时间才能分解。自己带来的食物残渣，和包装一起带下山，再分类投放。"
  },
  {
    topic: "乐水行",
    question: "一只塑料袋落在河岸的草丛里，为什么也值得捡走？",
    choices: ["草丛里的塑料会很快消失", "只有漂在水面的垃圾才影响河流", "风和雨水可能把它带进河里"],
    correct: 2,
    why: "一阵风或一场雨就可能把岸上的垃圾带进水中。清理河岸，也是保护河流的一环。"
  },
  {
    topic: "衣物回收",
    question: "准备捐赠闲置衣物，哪件最适合送到回收点？",
    choices: ["还没晾干的运动服", "洗净晒干、完好且符合捐赠要求的外套", "拉链已经坏掉的夹克"],
    correct: 1,
    why: "先看收集要求，再检查衣服是否干净、干燥、完好，让收到的人可以直接穿。"
  },
  {
    topic: "环保总动员",
    question: "下次校园游戏还会用到指示牌，怎么做可以少产生垃圾？",
    choices: ["用可擦写的牌子，下一次再用", "每一轮都重新打印", "在每张牌子上写死当天日期"],
    correct: 0,
    why: "把日期、地点做成可更换的部分，一块指示牌就能在许多场活动中反复使用。"
  }
];

if (typeof module !== "undefined") module.exports = { departments, departmentAlbums, gallery, teamPhoto, questions };
