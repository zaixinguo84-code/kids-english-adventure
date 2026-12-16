// 《26字母 · 7天探险岛》自然拼读专业课程库（P0全勘误 + CVC拼读词库 + 易混字母池 + 故事理解题 + 家长指导卡）
window.APP_DATA = {
  mascots: [
    { id: "bear", emoji: "🐻", name: "小熊波比", color: "#FFB347" },
    { id: "rabbit", emoji: "🐰", name: "小兔米米", color: "#FF85A1" },
    { id: "cat", emoji: "🐱", name: "小猫多多", color: "#7CC6FE" },
    { id: "fox", emoji: "🦊", name: "小狐狸乐乐", color: "#FF7849" }
  ],

  confusables: {
    A: ["E", "O", "H"], B: ["D", "P", "R"], C: ["O", "G", "S"], D: ["B", "P", "Q"],
    E: ["F", "A", "I"], F: ["E", "T", "P"], G: ["C", "Q", "J"], H: ["N", "K", "B"],
    I: ["L", "J", "E"], J: ["I", "G", "L"], K: ["X", "H", "R"], L: ["I", "T", "J"],
    M: ["W", "N", "H"], N: ["M", "U", "H"], O: ["C", "Q", "D"], P: ["Q", "B", "D"],
    Q: ["P", "O", "G"], R: ["B", "K", "N"], S: ["Z", "C", "X"], T: ["F", "L", "I"],
    U: ["N", "V", "W"], V: ["W", "U", "Y"], W: ["M", "V", "U"], X: ["K", "Z", "S"],
    Y: ["V", "J", "U"], Z: ["S", "N", "X"]
  },

  alphabet: {
    A: {
      upper: "A", lower: "a", isVowel: true, word: "Apple", zh: "苹果", emoji: "🍎", color: "#E74C3C",
      mouthCue: "😮 嘴巴张大三指宽", rhyme: "A is for Apple!",
      sounds: [
        { ipa: "/æ/", label: "主要短音", tip: "嘴巴张大：apple, ant, alligator", speak: "The short sound of A, as in apple, ant, and alligator!", bonus: false },
        { ipa: "/eɪ/", label: "长音彩蛋", tip: "读字母本身音：acorn, apron", speak: "The long sound of A, as in acorn!", bonus: true }
      ],
      storyTitle: "The Ant and the Astronaut · 小蚂蚁与宇航员",
      storyWords: [
        { word: "ant", zh: "蚂蚁", emoji: "🐜", soundTag: "/æ/", isMain: true },
        { word: "astronaut", zh: "宇航员", emoji: "👨‍🚀", soundTag: "/æ/", isMain: true },
        { word: "apple", zh: "苹果", emoji: "🍎", soundTag: "/æ/", isMain: true },
        { word: "axe", zh: "斧头", emoji: "🪓", soundTag: "/æ/", isMain: true },
        { word: "alligator", zh: "鳄鱼", emoji: "🐊", soundTag: "/æ/", isMain: true },
        { word: "acorn", zh: "橡果", emoji: "🌰", soundTag: "/eɪ/", isMain: false }
      ],
      storyLines: [
        { en: "A little ant meets a friendly astronaut!", zh: "一只小蚂蚁遇见了一位友好的宇航员！" },
        { en: "They find a big red apple and an acorn.", zh: "他们找到一个大红苹果和一颗橡果。" },
        { en: "Look! A funny alligator brings a small axe.", zh: "看！一只可爱的鳄鱼拿来一把小斧头。" },
        { en: "Chop, chop! They share the sweet apple together!", zh: "切呀切！他们一起分享甜甜的苹果！" }
      ],
      storyQuiz: [
        { qZh: "故事里谁拿来了小斧头 Axe？", answer: "alligator", options: ["alligator", "ant", "astronaut"] },
        { qZh: "小蚂蚁和宇航员分享了什么红水果？", answer: "apple", options: ["apple", "acorn", "axe"] }
      ]
    },
    B: {
      upper: "B", lower: "b", isVowel: false, word: "Bear", zh: "小熊", emoji: "🐻", color: "#2980B9",
      mouthCue: "👄 双唇轻闭再弹开", rhyme: "B is for Bear!",
      sounds: [{ ipa: "/b/", label: "主要发音", tip: "双唇轻碰：bear, ball, banana", speak: "The sound of B, as in bear, ball, and banana!", bonus: false }],
      storyTitle: "Bear's Big Ball · 小熊的大皮球",
      storyWords: [
        { word: "bear", zh: "小熊", emoji: "🐻", soundTag: "/b/", isMain: true },
        { word: "ball", zh: "皮球", emoji: "⚽", soundTag: "/b/", isMain: true },
        { word: "banana", zh: "香蕉", emoji: "🍌", soundTag: "/b/", isMain: true },
        { word: "bus", zh: "巴士", emoji: "🚌", soundTag: "/b/", isMain: true },
        { word: "bee", zh: "小蜜蜂", emoji: "🐝", soundTag: "/b/", isMain: true }
      ],
      storyLines: [
        { en: "A big brown bear bounces a blue ball.", zh: "一只棕色大熊拍着蓝色皮球。" },
        { en: "He eats a sweet banana on a bus.", zh: "他在巴士上吃着甜甜的香蕉。" },
        { en: "Buzz, buzz! A little bee dances by the bear!", zh: "嗡嗡嗡！一只小蜜蜂在小熊身边跳舞！" }
      ],
      storyQuiz: [
        { qZh: "小熊在巴士上吃了什么？", answer: "banana", options: ["banana", "ball", "bee"] },
        { qZh: "谁在小熊身边嗡嗡跳舞？", answer: "bee", options: ["bee", "bus", "bear"] }
      ]
    },
    C: {
      upper: "C", lower: "c", isVowel: false, word: "Cat", zh: "小猫", emoji: "🐱", color: "#2E86C1",
      mouthCue: "🗣️ 舌根轻弹送气", rhyme: "C is for Cat!",
      sounds: [
        { ipa: "/k/", label: "主要硬音", tip: "最常见发音：cat, cake, car", speak: "The main sound of C, as in cat, car, and cake!", bonus: false },
        { ipa: "/s/", label: "软音彩蛋", tip: "遇 e/i/y 常发 /s/：city", speak: "The soft sound of C, as in city!", bonus: true }
      ],
      storyTitle: "Cat's Cake Trip · 小猫的蛋糕之旅",
      storyWords: [
        { word: "cat", zh: "小猫", emoji: "🐱", soundTag: "/k/", isMain: true },
        { word: "car", zh: "汽车", emoji: "🚗", soundTag: "/k/", isMain: true },
        { word: "cake", zh: "蛋糕", emoji: "🎂", soundTag: "/k/", isMain: true },
        { word: "cow", zh: "奶牛", emoji: "🐄", soundTag: "/k/", isMain: true },
        { word: "city", zh: "城市", emoji: "🏙️", soundTag: "/s/", isMain: false }
      ],
      storyLines: [
        { en: "A cute cat drives a cool car to the city.", zh: "一只可爱的小猫开着酷酷的汽车去城市。" },
        { en: "She meets a happy cow with a yummy cake.", zh: "她遇见了一只带着美味蛋糕的开心奶牛。" },
        { en: "The cat and cow sing together!", zh: "小猫和奶牛开心地一起唱歌！" }
      ],
      storyQuiz: [
        { qZh: "小猫开着什么去旅行？", answer: "car", options: ["car", "cake", "cow"] },
        { qZh: "奶牛带来了什么美食？", answer: "cake", options: ["cake", "cat", "city"] }
      ]
    },
    D: {
      upper: "D", lower: "d", isVowel: false, word: "Dog", zh: "小狗", emoji: "🐶", color: "#1F618D",
      mouthCue: "👅 舌尖轻顶上牙龈", rhyme: "D is for Dog!",
      sounds: [{ ipa: "/d/", label: "主要发音", tip: "舌尖轻弹：dog, duck, drum", speak: "The sound of D, as in dog, duck, and drum!", bonus: false }],
      storyTitle: "Dog and Duck Dance · 小狗和小鸭跳舞",
      storyWords: [
        { word: "dog", zh: "小狗", emoji: "🐶", soundTag: "/d/", isMain: true },
        { word: "duck", zh: "小鸭", emoji: "🦆", soundTag: "/d/", isMain: true },
        { word: "drum", zh: "小鼓", emoji: "🥁", soundTag: "/d/", isMain: true },
        { word: "donut", zh: "甜甜圈", emoji: "🍩", soundTag: "/d/", isMain: true },
        { word: "dinosaur", zh: "恐龙", emoji: "🦕", soundTag: "/d/", isMain: true }
      ],
      storyLines: [
        { en: "A happy dog plays a loud drum.", zh: "一只开心的小狗敲着响亮的小鼓。" },
        { en: "A yellow duck and a tiny dinosaur dance!", zh: "一只黄小鸭和一只小恐龙跳起舞来！" },
        { en: "After dancing, they eat a sweet donut!", zh: "跳完舞，它们一起吃甜甜圈！" }
      ],
      storyQuiz: [
        { qZh: "小狗正在敲什么乐器？", answer: "drum", options: ["drum", "donut", "duck"] },
        { qZh: "跳完舞大家吃了什么？", answer: "donut", options: ["donut", "dog", "dinosaur"] }
      ]
    },
    E: {
      upper: "E", lower: "e", isVowel: true, word: "Egg", zh: "鸡蛋", emoji: "🥚", color: "#E74C3C",
      mouthCue: "😊 微笑张开一指宽", rhyme: "E is for Egg!",
      sounds: [
        { ipa: "/e/", label: "主要短音", tip: "微笑轻启：egg, elephant, elf", speak: "The short sound of E, as in egg, elephant, and elf!", bonus: false },
        { ipa: "/iː/", label: "长音彩蛋", tip: "读字母本身音：eagle", speak: "The long sound of E, as in eagle!", bonus: true }
      ],
      storyTitle: "Elephant's Egg Party · 大象的鸡蛋派对",
      storyWords: [
        { word: "egg", zh: "鸡蛋", emoji: "🥚", soundTag: "/e/", isMain: true },
        { word: "elephant", zh: "大象", emoji: "🐘", soundTag: "/e/", isMain: true },
        { word: "elf", zh: "小精灵", emoji: "🧝", soundTag: "/e/", isMain: true },
        { word: "envelope", zh: "信封", emoji: "✉️", soundTag: "/e/", isMain: true },
        { word: "eagle", zh: "老鹰", emoji: "🦅", soundTag: "/iː/", isMain: false }
      ],
      storyLines: [
        { en: "An elephant cooks a warm egg for an elf.", zh: "大象给小精灵煮了一个热乎乎的鸡蛋。" },
        { en: "An eagle flies down with a magic envelope!", zh: "一只老鹰带着魔法信封飞了下来！" },
        { en: "Everyone smiles and eats eggs together!", zh: "大家都笑哈哈地一起吃鸡蛋！" }
      ],
      storyQuiz: [
        { qZh: "大象煮了什么给小精灵？", answer: "egg", options: ["egg", "envelope", "eagle"] },
        { qZh: "老鹰带下来什么东西？", answer: "envelope", options: ["envelope", "elephant", "elf"] }
      ]
    },
    F: {
      upper: "F", lower: "f", isVowel: false, word: "Fish", zh: "小鱼", emoji: "🐟", color: "#2980B9",
      mouthCue: "😬 上齿轻咬下唇吹气", rhyme: "F is for Fish!",
      sounds: [{ ipa: "/f/", label: "主要发音", tip: "轻轻吹气：fish, frog, flower", speak: "The sound of F, as in fish, frog, and flower!", bonus: false }],
      storyTitle: "Fish and Frog's Fun · 小鱼和青蛙的快乐",
      storyWords: [
        { word: "fish", zh: "小鱼", emoji: "🐟", soundTag: "/f/", isMain: true },
        { word: "frog", zh: "青蛙", emoji: "🐸", soundTag: "/f/", isMain: true },
        { word: "flower", zh: "花朵", emoji: "🌸", soundTag: "/f/", isMain: true },
        { word: "fox", zh: "狐狸", emoji: "🦊", soundTag: "/f/", isMain: true },
        { word: "fan", zh: "扇子", emoji: "🪭", soundTag: "/f/", isMain: true }
      ],
      storyLines: [
        { en: "A funny fish swims by a green frog.", zh: "一条有趣的小鱼游过绿青蛙身边。" },
        { en: "A friendly fox smells a pretty pink flower.", zh: "一只友好的狐狸闻着漂亮的粉花朵。" },
        { en: "The frog waves a cool fan for friends!", zh: "青蛙给朋友们摇起凉快的小扇子！" }
      ],
      storyQuiz: [
        { qZh: "小狐狸闻了什么漂亮的东西？", answer: "flower", options: ["flower", "fan", "fish"] },
        { qZh: "青蛙摇着什么给朋友扇风？", answer: "fan", options: ["fan", "frog", "fox"] }
      ]
    },
    G: {
      upper: "G", lower: "g", isVowel: false, word: "Grape", zh: "葡萄", emoji: "🍇", color: "#2E86C1",
      mouthCue: "🗣️ 喉咙轻轻震动", rhyme: "G is for Grape!",
      sounds: [
        { ipa: "/g/", label: "主要硬音", tip: "常见发音：grape, goat, gift", speak: "The main sound of G, as in grape, goat, and gift!", bonus: false },
        { ipa: "/dʒ/", label: "软音彩蛋", tip: "遇 e/i/y 常发 /dʒ/：giraffe", speak: "The soft sound of G, as in giraffe!", bonus: true }
      ],
      storyTitle: "Goat's Great Gift · 山羊的大礼物",
      storyWords: [
        { word: "goat", zh: "山羊", emoji: "🐐", soundTag: "/g/", isMain: true },
        { word: "grape", zh: "葡萄", emoji: "🍇", soundTag: "/g/", isMain: true },
        { word: "gift", zh: "礼物", emoji: "🎁", soundTag: "/g/", isMain: true },
        { word: "guitar", zh: "吉他", emoji: "🎸", soundTag: "/g/", isMain: true },
        { word: "giraffe", zh: "长颈鹿", emoji: "🦒", soundTag: "/dʒ/", isMain: false }
      ],
      storyLines: [
        { en: "A gentle goat gives a gift to a giraffe.", zh: "一只温柔的山羊送给长颈鹿一份礼物。" },
        { en: "Inside are sweet green grapes and a guitar!", zh: "里面有甜甜的绿葡萄和一把吉他！" },
        { en: "The goat and giraffe play great music!", zh: "山羊和长颈鹿弹起美妙的音乐！" }
      ],
      storyQuiz: [
        { qZh: "礼盒里装着什么水果？", answer: "grape", options: ["grape", "goat", "guitar"] },
        { qZh: "它们一起弹奏什么乐器？", answer: "guitar", options: ["guitar", "gift", "giraffe"] }
      ]
    },
    H: {
      upper: "H", lower: "h", isVowel: false, word: "Hat", zh: "帽子", emoji: "🧢", color: "#1F618D",
      mouthCue: "😮‍💨 像哈气暖手一样", rhyme: "H is for Hat!",
      sounds: [{ ipa: "/h/", label: "主要发音", tip: "轻轻哈气：hat, horse, house", speak: "The sound of H, as in hat, horse, and house!", bonus: false }],
      storyTitle: "Horse in a Happy Hat · 戴帽子的小马",
      storyWords: [
        { word: "horse", zh: "小马", emoji: "🐴", soundTag: "/h/", isMain: true },
        { word: "hat", zh: "帽子", emoji: "🧢", soundTag: "/h/", isMain: true },
        { word: "house", zh: "房子", emoji: "🏠", soundTag: "/h/", isMain: true },
        { word: "hen", zh: "母鸡", emoji: "🐔", soundTag: "/h/", isMain: true },
        { word: "heart", zh: "爱心", emoji: "❤️", soundTag: "/h/", isMain: true }
      ],
      storyLines: [
        { en: "A happy horse wears a huge hat.", zh: "一匹开心的小马戴着一顶大帽子。" },
        { en: "He hops to a red house to see a hen.", zh: "他蹦蹦跳跳来到红房子看望小母鸡。" },
        { en: "The hen draws a big heart for him!", zh: "小母鸡给他画了一颗大爱心！" }
      ],
      storyQuiz: [
        { qZh: "小马头上戴着什么？", answer: "hat", options: ["hat", "house", "heart"] },
        { qZh: "小母鸡给小马画了什么？", answer: "heart", options: ["heart", "hen", "horse"] }
      ]
    },
    I: {
      upper: "I", lower: "i", isVowel: true, word: "Igloo", zh: "冰屋", emoji: "🧊", color: "#E74C3C",
      mouthCue: "😁 嘴角微咧短促发声", rhyme: "I is for Igloo!",
      sounds: [
        { ipa: "/ɪ/", label: "主要短音", tip: "短促清脆：igloo, insect, iguana", speak: "The short sound of I, as in igloo, insect, and iguana!", bonus: false },
        { ipa: "/aɪ/", label: "长音彩蛋", tip: "读字母本身音：ice cream, island", speak: "The long sound of I, as in ice cream and island!", bonus: true }
      ],
      storyTitle: "Iguana's Cool Igloo · 鬣蜥的酷冰屋",
      storyWords: [
        { word: "igloo", zh: "冰屋", emoji: "🧊", soundTag: "/ɪ/", isMain: true },
        { word: "iguana", zh: "鬣蜥", emoji: "🦎", soundTag: "/ɪ/", isMain: true },
        { word: "insect", zh: "昆虫", emoji: "🐞", soundTag: "/ɪ/", isMain: true },
        { word: "ink", zh: "墨水", emoji: "🖋️", soundTag: "/ɪ/", isMain: true },
        { word: "ice cream", zh: "冰淇淋", emoji: "🍦", soundTag: "/aɪ/", isMain: false }
      ],
      storyLines: [
        { en: "An iguana and a cute insect build an igloo.", zh: "一只鬣蜥和一只可爱小昆虫搭了一座冰屋。" },
        { en: "They paint pictures with blue ink inside.", zh: "它们在里面用蓝墨水画画。" },
        { en: "Yum! They share sweet ice cream together!", zh: "真美味！它们一起分享甜甜的冰淇淋！" }
      ],
      storyQuiz: [
        { qZh: "鬣蜥和小昆虫搭了什么？", answer: "igloo", options: ["igloo", "ink", "insect"] },
        { qZh: "它们用什么颜色的什么东西画画？", answer: "ink", options: ["ink", "iguana", "ice cream"] }
      ]
    },
    J: {
      upper: "J", lower: "j", isVowel: false, word: "Juice", zh: "果汁", emoji: "🧃", color: "#2980B9",
      mouthCue: "😄 舌尖翘起欢快弹开", rhyme: "J is for Juice!",
      sounds: [{ ipa: "/dʒ/", label: "主要发音", tip: "欢快跳跃：juice, jam, jet", speak: "The sound of J, as in juice, jam, and jet!", bonus: false }],
      storyTitle: "Joyful Jet and Juice · 快乐的喷气机与果汁",
      storyWords: [
        { word: "juice", zh: "果汁", emoji: "🧃", soundTag: "/dʒ/", isMain: true },
        { word: "jam", zh: "果酱", emoji: "🍓", soundTag: "/dʒ/", isMain: true },
        { word: "jacket", zh: "夹克", emoji: "🧥", soundTag: "/dʒ/", isMain: true },
        { word: "jet", zh: "喷气机", emoji: "🛩️", soundTag: "/dʒ/", isMain: true },
        { word: "jar", zh: "罐子", emoji: "🫙", soundTag: "/dʒ/", isMain: true }
      ],
      storyLines: [
        { en: "A boy puts on his bright red jacket.", zh: "小男孩穿上亮红色的夹克。" },
        { en: "He drinks juice and opens a jar of jam.", zh: "他喝着果汁，打开一罐果酱。" },
        { en: "Whoosh! He watches a shiny jet jump high!", zh: "嗖！他看着闪亮的喷气机冲向高空！" }
      ],
      storyQuiz: [
        { qZh: "天空中飞过什么？", answer: "jet", options: ["jet", "jacket", "jar"] },
        { qZh: "罐子里装着什么甜甜的东西？", answer: "jam", options: ["jam", "juice", "jet"] }
      ]
    },
    K: {
      upper: "K", lower: "k", isVowel: false, word: "Kite", zh: "风筝", emoji: "🪁", color: "#2E86C1",
      mouthCue: "🗣️ 舌根清脆轻弹", rhyme: "K is for Kite!",
      sounds: [{ ipa: "/k/", label: "主要发音", tip: "清脆送气：kite, king, koala", speak: "The sound of K, as in kite, king, and koala!", bonus: false }],
      storyTitle: "Koala and the King's Kite · 考拉与国王的风筝",
      storyWords: [
        { word: "koala", zh: "考拉", emoji: "🐨", soundTag: "/k/", isMain: true },
        { word: "king", zh: "国王", emoji: "🤴", soundTag: "/k/", isMain: true },
        { word: "kite", zh: "风筝", emoji: "🪁", soundTag: "/k/", isMain: true },
        { word: "key", zh: "钥匙", emoji: "🔑", soundTag: "/k/", isMain: true },
        { word: "kangaroo", zh: "袋鼠", emoji: "🦘", soundTag: "/k/", isMain: true }
      ],
      storyLines: [
        { en: "A kind king flies a colorful kite.", zh: "一位善良的国王放着彩色风筝。" },
        { en: "A koala and a kangaroo find a golden key.", zh: "一只考拉和一只袋鼠找到一把金钥匙。" },
        { en: "They keep the kite flying high!", zh: "它们一起把风筝放得高高的！" }
      ],
      storyQuiz: [
        { qZh: "国王在放什么？", answer: "kite", options: ["kite", "key", "koala"] },
        { qZh: "考拉和袋鼠捡到了什么？", answer: "key", options: ["key", "king", "kangaroo"] }
      ]
    },
    L: {
      upper: "L", lower: "l", isVowel: false, word: "Lion", zh: "狮子", emoji: "🦁", color: "#1F618D",
      mouthCue: "👅 舌尖顶住上牙龈", rhyme: "L is for Lion!",
      sounds: [{ ipa: "/l/", label: "主要发音", tip: "舌尖轻抵：lion, lemon, leaf", speak: "The sound of L, as in lion, lemon, and leaf!", bonus: false }],
      storyTitle: "Lion's Lollipop · 狮子的棒棒糖",
      storyWords: [
        { word: "lion", zh: "狮子", emoji: "🦁", soundTag: "/l/", isMain: true },
        { word: "lollipop", zh: "棒棒糖", emoji: "🍭", soundTag: "/l/", isMain: true },
        { word: "lemon", zh: "柠檬", emoji: "🍋", soundTag: "/l/", isMain: true },
        { word: "leaf", zh: "树叶", emoji: "🍃", soundTag: "/l/", isMain: true },
        { word: "ladybug", zh: "瓢虫", emoji: "🐞", soundTag: "/l/", isMain: true }
      ],
      storyLines: [
        { en: "A little lion licks a lemon lollipop!", zh: "一只小狮子舔着柠檬味棒棒糖！" },
        { en: "A tiny ladybug lands on a green leaf.", zh: "一只小瓢虫落在绿树叶上。" },
        { en: "The lion laughs and shares his lollipop!", zh: "小狮子哈哈大笑，一起分享棒棒糖！" }
      ],
      storyQuiz: [
        { qZh: "小狮子在舔什么味道的棒棒糖？", answer: "lemon", options: ["lemon", "leaf", "ladybug"] },
        { qZh: "小瓢虫落在了哪里？", answer: "leaf", options: ["leaf", "lion", "lollipop"] }
      ]
    },
    M: {
      upper: "M", lower: "m", isVowel: false, word: "Monkey", zh: "小猴", emoji: "🐵", color: "#2980B9",
      mouthCue: "😌 闭紧双唇轻轻哼鸣", rhyme: "M is for Monkey!",
      sounds: [{ ipa: "/m/", label: "主要发音", tip: "闭嘴哼鸣：monkey, milk, moon", speak: "The sound of M, as in monkey, milk, and moon!", bonus: false }],
      storyTitle: "Monkey Under the Moon · 月亮下的小猴子",
      storyWords: [
        { word: "monkey", zh: "小猴", emoji: "🐵", soundTag: "/m/", isMain: true },
        { word: "moon", zh: "月亮", emoji: "🌙", soundTag: "/m/", isMain: true },
        { word: "milk", zh: "牛奶", emoji: "🥛", soundTag: "/m/", isMain: true },
        { word: "mango", zh: "芒果", emoji: "🥭", soundTag: "/m/", isMain: true },
        { word: "mouse", zh: "小老鼠", emoji: "🐭", soundTag: "/m/", isMain: true }
      ],
      storyLines: [
        { en: "A merry monkey drinks milk under the moon.", zh: "一只快乐的小猴在月亮下喝牛奶。" },
        { en: "A little mouse brings a sweet yellow mango.", zh: "一只小老鼠带来一个甜甜的黄芒果。" },
        { en: "Mmm! They make magical music together!", zh: "嗯！它们一起奏响美妙的音乐！" }
      ],
      storyQuiz: [
        { qZh: "小猴在月亮下喝什么？", answer: "milk", options: ["milk", "mango", "moon"] },
        { qZh: "小老鼠带来了什么水果？", answer: "mango", options: ["mango", "monkey", "mouse"] }
      ]
    },
    N: {
      upper: "N", lower: "n", isVowel: false, word: "Nose", zh: "鼻子", emoji: "👃", color: "#2E86C1",
      mouthCue: "👃 舌尖抵上齿龈鼻腔发声", rhyme: "N is for Nose!",
      sounds: [{ ipa: "/n/", label: "主要发音", tip: "轻鼻音：nose, nest, noodles", speak: "The sound of N, as in nose, nest, and noodles!", bonus: false }],
      storyTitle: "Noodles by the Nest · 鸟巢旁的面条",
      storyWords: [
        { word: "nest", zh: "鸟巢", emoji: "🐦", soundTag: "/n/", isMain: true },
        { word: "noodles", zh: "面条", emoji: "🍜", soundTag: "/n/", isMain: true },
        { word: "nut", zh: "坚果", emoji: "🥜", soundTag: "/n/", isMain: true },
        { word: "nose", zh: "鼻子", emoji: "👃", soundTag: "/n/", isMain: true },
        { word: "night", zh: "夜晚", emoji: "🌃", soundTag: "/n/", isMain: true }
      ],
      storyLines: [
        { en: "At night, a nice bird sits in her nest.", zh: "夜晚，一只可爱的小鸟坐在鸟巢里。" },
        { en: "She smells yummy noodles with her nose!", zh: "她用小鼻子闻到了香喷喷的面条！" },
        { en: "She eats nine crunchy nuts and says good night!", zh: "她吃了九颗脆脆的坚果，说了声晚安！" }
      ],
      storyQuiz: [
        { qZh: "小鸟用鼻子闻到了什么美食？", answer: "noodles", options: ["noodles", "nest", "night"] },
        { qZh: "小鸟睡前吃了什么脆脆的东西？", answer: "nut", options: ["nut", "nose", "noodles"] }
      ]
    },
    O: {
      upper: "O", lower: "o", isVowel: true, word: "Octopus", zh: "章鱼", emoji: "🐙", color: "#E74C3C",
      mouthCue: "😮 嘴巴张圆像小圈", rhyme: "O is for Octopus!",
      sounds: [
        { ipa: "/ɑː/", label: "主要短音", tip: "张圆嘴巴：octopus, otter, ox", speak: "The short sound of O, as in octopus, otter, and ox!", bonus: false },
        { ipa: "/oʊ/", label: "长音彩蛋", tip: "读字母本身音：ocean, oval", speak: "The long sound of O, as in ocean!", bonus: true }
      ],
      storyTitle: "Octopus and Otter · 章鱼与水獭",
      storyWords: [
        { word: "octopus", zh: "章鱼", emoji: "🐙", soundTag: "/ɑː/", isMain: true },
        { word: "otter", zh: "水獭", emoji: "🦦", soundTag: "/ɑː/", isMain: true },
        { word: "ox", zh: "公牛", emoji: "🐂", soundTag: "/ɑː/", isMain: true },
        { word: "olive", zh: "橄榄", emoji: "🫒", soundTag: "/ɑː/", isMain: true },
        { word: "ocean", zh: "海洋", emoji: "🌊", soundTag: "/oʊ/", isMain: false }
      ],
      storyLines: [
        { en: "An octopus and an otter swim in the ocean.", zh: "一只章鱼和一只水獭在海洋里游泳。" },
        { en: "A friendly ox brings a green olive to them!", zh: "一只友好的公牛给它们带来一颗绿橄榄！" },
        { en: "Oh! What a happy day by the ocean!", zh: "哇！大海边多么开心的一天！" }
      ],
      storyQuiz: [
        { qZh: "谁和章鱼一起在海里游泳？", answer: "otter", options: ["otter", "ox", "olive"] },
        { qZh: "公牛带来了什么绿色食物？", answer: "olive", options: ["olive", "ocean", "octopus"] }
      ]
    },
    P: {
      upper: "P", lower: "p", isVowel: false, word: "Panda", zh: "熊猫", emoji: "🐼", color: "#1F618D",
      mouthCue: "💨 像轻吹蜡烛一样爆破", rhyme: "P is for Panda!",
      sounds: [{ ipa: "/p/", label: "主要发音", tip: "轻吹爆破：panda, pig, pizza", speak: "The sound of P, as in panda, pig, and pizza!", bonus: false }],
      storyTitle: "Panda's Pizza Picnic · 熊猫的披萨野餐",
      storyWords: [
        { word: "panda", zh: "熊猫", emoji: "🐼", soundTag: "/p/", isMain: true },
        { word: "pig", zh: "小猪", emoji: "🐷", soundTag: "/p/", isMain: true },
        { word: "pizza", zh: "披萨", emoji: "🍕", soundTag: "/p/", isMain: true },
        { word: "peach", zh: "桃子", emoji: "🍑", soundTag: "/p/", isMain: true },
        { word: "penguin", zh: "企鹅", emoji: "🐧", soundTag: "/p/", isMain: true }
      ],
      storyLines: [
        { en: "A playful panda invites a pig and a penguin.", zh: "一只爱玩的熊猫邀请了小猪和小企鹅。" },
        { en: "They pack a hot pizza and a sweet peach.", zh: "它们带上了热腾腾的披萨和甜甜的桃子。" },
        { en: "Pop! What a perfect picnic party!", zh: "啪！多么完美的野餐派对呀！" }
      ],
      storyQuiz: [
        { qZh: "熊猫野餐带了什么热美食？", answer: "pizza", options: ["pizza", "pig", "penguin"] },
        { qZh: "还带了什么甜甜的水果？", answer: "peach", options: ["peach", "panda", "pizza"] }
      ]
    },
    Q: {
      upper: "Q", lower: "q", isVowel: false, word: "Queen", zh: "女王", emoji: "👑", color: "#2980B9",
      mouthCue: "🦆 Q和u总在一起：qu", rhyme: "Qu is for Queen!", highlightPrefix: 2,
      sounds: [{ ipa: "/kw/", label: "好朋友组合 qu", tip: "Q和u总牵手：queen, quilt, quack", speak: "Q and U together say the sound in queen, quilt, and quack!", bonus: false }],
      storyTitle: "The Quiet Queen's Quilt · 女王的拼布被",
      storyWords: [
        { word: "queen", zh: "女王", emoji: "👑", soundTag: "/kw/", isMain: true },
        { word: "quilt", zh: "拼布被", emoji: "🛏️", soundTag: "/kw/", isMain: true },
        { word: "question", zh: "问题", emoji: "❓", soundTag: "/kw/", isMain: true },
        { word: "quack", zh: "嘎嘎叫", emoji: "🦆", soundTag: "/kw/", isMain: true }
      ],
      storyLines: [
        { en: "A kind queen sews a cozy colorful quilt.", zh: "一位善良的女王缝了一床温暖的彩色被子。" },
        { en: "Quack, quack! A duck asks a funny question!", zh: "嘎嘎嘎！一只小鸭子问了个有趣的问题！" },
        { en: "The queen smiles and keeps everyone warm.", zh: "女王微笑着，让大家暖暖和和。" }
      ],
      storyQuiz: [
        { qZh: "女王缝了什么暖和的东西？", answer: "quilt", options: ["quilt", "question", "quack"] },
        { qZh: "小鸭子嘎嘎叫着问了什么？", answer: "question", options: ["question", "queen", "quilt"] }
      ]
    },
    R: {
      upper: "R", lower: "r", isVowel: false, word: "Rabbit", zh: "兔子", emoji: "🐰", color: "#2E86C1",
      mouthCue: "🌀 舌尖微微向后卷", rhyme: "R is for Rabbit!",
      sounds: [{ ipa: "/r/", label: "主要发音", tip: "舌尖微卷：rabbit, rainbow, robot", speak: "The sound of R, as in rabbit, rainbow, and robot!", bonus: false }],
      storyTitle: "Rabbit's Rainbow Rocket · 小兔的彩虹火箭",
      storyWords: [
        { word: "rabbit", zh: "兔子", emoji: "🐰", soundTag: "/r/", isMain: true },
        { word: "robot", zh: "机器人", emoji: "🤖", soundTag: "/r/", isMain: true },
        { word: "rainbow", zh: "彩虹", emoji: "🌈", soundTag: "/r/", isMain: true },
        { word: "rocket", zh: "火箭", emoji: "🚀", soundTag: "/r/", isMain: true },
        { word: "rose", zh: "玫瑰", emoji: "🌹", soundTag: "/r/", isMain: true }
      ],
      storyLines: [
        { en: "A red rabbit and a robot build a rocket.", zh: "一只小红兔和机器人造了一艘火箭。" },
        { en: "They ride over a bright rainbow!", zh: "他们飞过了一道明亮的彩虹！" },
        { en: "The rabbit gives a pretty rose to the robot!", zh: "小兔送给机器人一朵漂亮的玫瑰花！" }
      ],
      storyQuiz: [
        { qZh: "小兔和机器人一起造了什么？", answer: "rocket", options: ["rocket", "rose", "rainbow"] },
        { qZh: "小兔送给机器人什么花？", answer: "rose", options: ["rose", "rabbit", "robot"] }
      ]
    },
    S: {
      upper: "S", lower: "s", isVowel: false, word: "Sun", zh: "太阳", emoji: "☀️", color: "#1F618D",
      mouthCue: "🐍 牙齿合拢像小蛇嘶嘶", rhyme: "S is for Sun!",
      sounds: [{ ipa: "/s/", label: "主要发音", tip: "像小蛇吐信：sun, star, snake", speak: "The sound of S, as in sun, star, and snake!", bonus: false }],
      storyTitle: "Sun and Star's Song · 太阳和星星的歌",
      storyWords: [
        { word: "sun", zh: "太阳", emoji: "☀️", soundTag: "/s/", isMain: true },
        { word: "star", zh: "星星", emoji: "⭐", soundTag: "/s/", isMain: true },
        { word: "snake", zh: "小蛇", emoji: "🐍", soundTag: "/s/", isMain: true },
        { word: "strawberry", zh: "草莓", emoji: "🍓", soundTag: "/s/", isMain: true },
        { word: "snail", zh: "蜗牛", emoji: "🐌", soundTag: "/s/", isMain: true }
      ],
      storyLines: [
        { en: "The smiling sun shines on a little snail.", zh: "微笑的太阳照在一只小蜗牛身上。" },
        { en: "A silly snake shares a sweet strawberry.", zh: "一只调皮的小蛇分享了一颗甜草莓。" },
        { en: "At sunset, a bright star sings a soft song!", zh: "傍晚时，一颗亮星星唱起轻柔的歌！" }
      ],
      storyQuiz: [
        { qZh: "小蛇分享了什么水果？", answer: "strawberry", options: ["strawberry", "snail", "star"] },
        { qZh: "傍晚谁唱起轻柔的歌？", answer: "star", options: ["star", "sun", "snake"] }
      ]
    },
    T: {
      upper: "T", lower: "t", isVowel: false, word: "Tiger", zh: "老虎", emoji: "🐯", color: "#2980B9",
      mouthCue: "⏰ 舌尖轻叩像时钟滴答", rhyme: "T is for Tiger!",
      sounds: [{ ipa: "/t/", label: "主要发音", tip: "轻巧弹开：tiger, train, turtle", speak: "The sound of T, as in tiger, train, and turtle!", bonus: false }],
      storyTitle: "Tiger's Toy Train · 老虎的玩具火车",
      storyWords: [
        { word: "tiger", zh: "老虎", emoji: "🐯", soundTag: "/t/", isMain: true },
        { word: "turtle", zh: "乌龟", emoji: "🐢", soundTag: "/t/", isMain: true },
        { word: "train", zh: "火车", emoji: "🚂", soundTag: "/t/", isMain: true },
        { word: "tomato", zh: "番茄", emoji: "🍅", soundTag: "/t/", isMain: true },
        { word: "tree", zh: "大树", emoji: "🌳", soundTag: "/t/", isMain: true }
      ],
      storyLines: [
        { en: "A tiny tiger rides a train by a tall tree.", zh: "一只小老虎乘火车经过一棵高树。" },
        { en: "A turtle waves and holds a red tomato!", zh: "一只小乌龟挥挥手，拿着红番茄！" },
        { en: "Toot, toot! Tiger and turtle travel together!", zh: "呜呜！小老虎和小乌龟一起去旅行！" }
      ],
      storyQuiz: [
        { qZh: "小老虎乘着什么去旅行？", answer: "train", options: ["train", "tree", "tomato"] },
        { qZh: "小乌龟手里拿着什么？", answer: "tomato", options: ["tomato", "tiger", "turtle"] }
      ]
    },
    U: {
      upper: "U", lower: "u", isVowel: true, word: "Umbrella", zh: "雨伞", emoji: "☂️", color: "#E74C3C",
      mouthCue: "😮 放松自然短促发声", rhyme: "U is for Umbrella!",
      sounds: [
        { ipa: "/ʌ/", label: "主要短音", tip: "短促自然：umbrella, up, uncle", speak: "The short sound of U, as in umbrella and up!", bonus: false },
        { ipa: "/juː/", label: "长音彩蛋", tip: "读字母本身音：unicorn, ukulele", speak: "The long sound of U, as in unicorn!", bonus: true }
      ],
      storyTitle: "Unicorn's Umbrella · 独角兽的雨伞",
      storyWords: [
        { word: "umbrella", zh: "雨伞", emoji: "☂️", soundTag: "/ʌ/", isMain: true },
        { word: "up", zh: "向上", emoji: "⬆️", soundTag: "/ʌ/", isMain: true },
        { word: "uncle", zh: "叔叔", emoji: "👨", soundTag: "/ʌ/", isMain: true },
        { word: "unicorn", zh: "独角兽", emoji: "🦄", soundTag: "/juː/", isMain: false }
      ],
      storyLines: [
        { en: "Up, up goes a bright purple umbrella!", zh: "亮紫色的雨伞高高撑起来！" },
        { en: "My kind uncle sees a happy unicorn under it.", zh: "善良的叔叔看到一只开心的独角兽在伞下。" },
        { en: "Raindrops dance under the magic umbrella!", zh: "小雨点在魔法雨伞下跳起舞来！" }
      ],
      storyQuiz: [
        { qZh: "什么紫色东西高高撑起来？", answer: "umbrella", options: ["umbrella", "unicorn", "uncle"] },
        { qZh: "谁躲在魔法雨伞下面？", answer: "unicorn", options: ["unicorn", "up", "umbrella"] }
      ]
    },
    V: {
      upper: "V", lower: "v", isVowel: false, word: "Van", zh: "面包车", emoji: "🚐", color: "#2E86C1",
      mouthCue: "😬 上齿轻碰下唇震动", rhyme: "V is for Van!",
      sounds: [{ ipa: "/v/", label: "主要发音", tip: "下唇震动：van, violin, vase", speak: "The sound of V, as in van, violin, and vase!", bonus: false }],
      storyTitle: "Violin in the Van · 面包车里的小提琴",
      storyWords: [
        { word: "van", zh: "面包车", emoji: "🚐", soundTag: "/v/", isMain: true },
        { word: "violin", zh: "小提琴", emoji: "🎻", soundTag: "/v/", isMain: true },
        { word: "vase", zh: "花瓶", emoji: "🏺", soundTag: "/v/", isMain: true },
        { word: "volcano", zh: "火山", emoji: "🌋", soundTag: "/v/", isMain: true }
      ],
      storyLines: [
        { en: "Vroom! A violet van drives by a volcano.", zh: "嗡嗡！一辆紫色面包车驶过火山旁。" },
        { en: "Inside are a shiny violin and a vase.", zh: "车里有闪亮的小提琴和一个花瓶。" },
        { en: "What a very fun music trip!", zh: "真是一场超级有趣的音乐之旅！" }
      ],
      storyQuiz: [
        { qZh: "紫色面包车驶过了哪里？", answer: "volcano", options: ["volcano", "vase", "violin"] },
        { qZh: "车里装着什么乐器？", answer: "violin", options: ["violin", "van", "vase"] }
      ]
    },
    W: {
      upper: "W", lower: "w", isVowel: false, word: "Watermelon", zh: "西瓜", emoji: "🍉", color: "#1F618D",
      mouthCue: "😗 撅起小圆嘴再张开", rhyme: "W is for Watermelon!",
      sounds: [{ ipa: "/w/", label: "主要发音", tip: "撅起小嘴：watermelon, whale, wolf", speak: "The sound of W, as in watermelon, whale, and wolf!", bonus: false }],
      storyTitle: "Whale's Watermelon · 鲸鱼的大西瓜",
      storyWords: [
        { word: "watermelon", zh: "西瓜", emoji: "🍉", soundTag: "/w/", isMain: true },
        { word: "whale", zh: "鲸鱼", emoji: "🐋", soundTag: "/w/", isMain: true },
        { word: "wolf", zh: "小狼", emoji: "🐺", soundTag: "/w/", isMain: true },
        { word: "watch", zh: "手表", emoji: "⌚", soundTag: "/w/", isMain: true },
        { word: "wind", zh: "微风", emoji: "💨", soundTag: "/w/", isMain: true }
      ],
      storyLines: [
        { en: "A friendly whale waves in the cool wind.", zh: "一只友好的鲸鱼在凉爽的微风中招手。" },
        { en: "A wolf checks his watch and brings a watermelon!", zh: "一只小狼看了看手表，抱来一个大西瓜！" },
        { en: "Wow! Watermelon by the water is wonderful!", zh: "哇！在水边吃西瓜太棒啦！" }
      ],
      storyQuiz: [
        { qZh: "小狼抱来了什么大水果？", answer: "watermelon", options: ["watermelon", "watch", "wind"] },
        { qZh: "小狼看了一眼手上的什么？", answer: "watch", options: ["watch", "whale", "wolf"] }
      ]
    },
    X: {
      upper: "X", lower: "x", isVowel: false, word: "Fox", zh: "狐狸(尾音x)", emoji: "🦊", color: "#2980B9",
      mouthCue: "✨ X常在词尾发 /ks/", rhyme: "X is at the end of Fox!", highlightEnd: true,
      sounds: [
        { ipa: "/ks/", label: "主要词尾音", tip: "常见在词尾：fox, box, six", speak: "The main sound of X is at the end of fox, box, and six!", bonus: false },
        { ipa: "/z/", label: "词首彩蛋", tip: "词首常发 /z/：xylophone", speak: "At the start of a word, X sounds like xylophone!", bonus: true }
      ],
      storyTitle: "Fox's Magic Box · 小狐狸的魔法盒子",
      storyWords: [
        { word: "fox", zh: "狐狸", emoji: "🦊", soundTag: "/ks/", isMain: true },
        { word: "box", zh: "盒子", emoji: "📦", soundTag: "/ks/", isMain: true },
        { word: "six", zh: "数字6", emoji: "6️⃣", soundTag: "/ks/", isMain: true },
        { word: "wax", zh: "蜡烛", emoji: "🕯️", soundTag: "/ks/", isMain: true },
        { word: "xylophone", zh: "木琴", emoji: "🎹", soundTag: "/z/", isMain: false }
      ],
      storyLines: [
        { en: "A clever fox opens a big mystery box!", zh: "一只聪明的小狐狸打开一个神秘大盒子！" },
        { en: "Inside are six bright wax candles and a xylophone!", zh: "里面有六根蜡烛和一架彩色木琴！" },
        { en: "Ding-dong! The fox plays a happy tune!", zh: "叮咚！小狐狸弹起欢快的曲子！" }
      ],
      storyQuiz: [
        { qZh: "小狐狸打开了什么？", answer: "box", options: ["box", "six", "wax"] },
        { qZh: "盒子里有几根蜡烛？", answer: "six", options: ["six", "fox", "xylophone"] }
      ]
    },
    Y: {
      upper: "Y", lower: "y", isVowel: false, word: "Yak", zh: "牦牛", emoji: "🐃", color: "#2E86C1",
      mouthCue: "😄 微笑轻滑发声", rhyme: "Y is for Yak!",
      sounds: [{ ipa: "/j/", label: "主要发音", tip: "微笑轻滑：yak, yellow, yogurt", speak: "The sound of Y, as in yak, yellow, and yogurt!", bonus: false }],
      storyTitle: "Yak's Yellow Yo-yo · 牦牛的黄色溜溜球",
      storyWords: [
        { word: "yak", zh: "牦牛", emoji: "🐃", soundTag: "/j/", isMain: true },
        { word: "yellow", zh: "黄色", emoji: "💛", soundTag: "/j/", isMain: true },
        { word: "yo-yo", zh: "溜溜球", emoji: "🪀", soundTag: "/j/", isMain: true },
        { word: "yogurt", zh: "酸奶", emoji: "🥛", soundTag: "/j/", isMain: true },
        { word: "yarn", zh: "毛线球", emoji: "🧶", soundTag: "/j/", isMain: true }
      ],
      storyLines: [
        { en: "A young yak plays with a yellow yo-yo!", zh: "一只小牦牛在玩黄色的溜溜球！" },
        { en: "He eats yummy yogurt next to a ball of yarn.", zh: "他在毛线球旁边吃着美味的酸奶。" },
        { en: "Yes! What a sunny yellow day!", zh: "太棒啦！阳光灿烂的黄色一天！" }
      ],
      storyQuiz: [
        { qZh: "小牦牛在玩什么黄色玩具？", answer: "yo-yo", options: ["yo-yo", "yarn", "yogurt"] },
        { qZh: "小牦牛吃了什么美味食物？", answer: "yogurt", options: ["yogurt", "yak", "yellow"] }
      ]
    },
    Z: {
      upper: "Z", lower: "z", isVowel: false, word: "Zebra", zh: "斑马", emoji: "🦓", color: "#1F618D",
      mouthCue: "🐝 牙齿合拢像蜜蜂震动", rhyme: "Z is for Zebra!",
      sounds: [{ ipa: "/z/", label: "主要发音", tip: "像小蜜蜂震动：zebra, zoo, zipper", speak: "The sound of Z, as in zebra, zoo, and zipper!", bonus: false }],
      storyTitle: "Zebra's Zoo Party · 斑马的动物园派对",
      storyWords: [
        { word: "zebra", zh: "斑马", emoji: "🦓", soundTag: "/z/", isMain: true },
        { word: "zoo", zh: "动物园", emoji: "🏞️", soundTag: "/z/", isMain: true },
        { word: "zipper", zh: "拉链", emoji: "🤐", soundTag: "/z/", isMain: true },
        { word: "zero", zh: "数字0", emoji: "0️⃣", soundTag: "/z/", isMain: true }
      ],
      storyLines: [
        { en: "Zoom, zoom! A happy zebra runs in the zoo!", zh: "嗖嗖！一只开心的斑马在动物园里奔跑！" },
        { en: "Zip, zip! He zips his cool zipper jacket.", zh: "滋啦！他拉上酷酷的拉链外套。" },
        { en: "From zero to Z, we learned all 26 letters!", zh: "从头到 Z，我们学会全部 26 个字母啦！" }
      ],
      storyQuiz: [
        { qZh: "斑马在哪里开心地奔跑？", answer: "zoo", options: ["zoo", "zipper", "zero"] },
        { qZh: "斑马滋啦一声拉上了什么？", answer: "zipper", options: ["zipper", "zebra", "zoo"] }
      ]
    }
  },

  cvcWords: [
    { word: "cab", letters: ["c", "a", "b"], zh: "出租车", emoji: "🚕", dayOrder: 1 },
    { word: "dad", letters: ["d", "a", "d"], zh: "爸爸", emoji: "👨", dayOrder: 1 },
    { word: "bad", letters: ["b", "a", "d"], zh: "淘气的", emoji: "😈", dayOrder: 1 },
    { word: "bed", letters: ["b", "e", "d"], zh: "小床", emoji: "🛏️", dayOrder: 2 },
    { word: "bag", letters: ["b", "a", "g"], zh: "书包", emoji: "👜", dayOrder: 2 },
    { word: "fed", letters: ["f", "e", "d"], zh: "喂饱", emoji: "🍽️", dayOrder: 2 },
    { word: "had", letters: ["h", "a", "d"], zh: "拥有", emoji: "🙌", dayOrder: 2 },
    { word: "big", letters: ["b", "i", "g"], zh: "大大的", emoji: "🐘", dayOrder: 3 },
    { word: "dig", letters: ["d", "i", "g"], zh: "挖土", emoji: "⛏️", dayOrder: 3 },
    { word: "kid", letters: ["k", "i", "d"], zh: "小朋友", emoji: "🧒", dayOrder: 3 },
    { word: "leg", letters: ["l", "e", "g"], zh: "小腿", emoji: "🦵", dayOrder: 3 },
    { word: "dog", letters: ["d", "o", "g"], zh: "小狗", emoji: "🐶", dayOrder: 4 },
    { word: "hop", letters: ["h", "o", "p"], zh: "跳一跳", emoji: "🐰", dayOrder: 4 },
    { word: "mop", letters: ["m", "o", "p"], zh: "拖把", emoji: "🧹", dayOrder: 4 },
    { word: "map", letters: ["m", "a", "p"], zh: "地图", emoji: "🗺️", dayOrder: 4 },
    { word: "pin", letters: ["p", "i", "n"], zh: "大头针", emoji: "📍", dayOrder: 4 },
    { word: "cat", letters: ["c", "a", "t"], zh: "小猫", emoji: "🐱", dayOrder: 5 },
    { word: "hat", letters: ["h", "a", "t"], zh: "帽子", emoji: "🧢", dayOrder: 5 },
    { word: "red", letters: ["r", "e", "d"], zh: "红色", emoji: "❤️", dayOrder: 5 },
    { word: "sit", letters: ["s", "i", "t"], zh: "坐下", emoji: "🪑", dayOrder: 5 },
    { word: "ten", letters: ["t", "e", "n"], zh: "数字10", emoji: "🔟", dayOrder: 5 },
    { word: "rat", letters: ["r", "a", "t"], zh: "小老鼠", emoji: "🐭", dayOrder: 5 },
    { word: "sun", letters: ["s", "u", "n"], zh: "太阳", emoji: "☀️", dayOrder: 6 },
    { word: "bus", letters: ["b", "u", "s"], zh: "巴士", emoji: "🚌", dayOrder: 6 },
    { word: "cup", letters: ["c", "u", "p"], zh: "杯子", emoji: "🥤", dayOrder: 6 },
    { word: "van", letters: ["v", "a", "n"], zh: "面包车", emoji: "🚐", dayOrder: 6 },
    { word: "web", letters: ["w", "e", "b"], zh: "蜘蛛网", emoji: "🕸️", dayOrder: 6 },
    { word: "fox", letters: ["f", "o", "x"], zh: "狐狸", emoji: "🦊", dayOrder: 6 },
    { word: "box", letters: ["b", "o", "x"], zh: "盒子", emoji: "📦", dayOrder: 6 },
    { word: "zip", letters: ["z", "i", "p"], zh: "拉链", emoji: "🤐", dayOrder: 6 }
  ],

  days: [
    { id: "day1", order: 1, dayBadge: "Day 1", titleEn: "A B C D", titleZh: "第1天 · 启程果园", icon: "🍎", themeColor: "#FF6B6B", themeDark: "#D94343", mapPos: { x: 10, y: 74 }, sticker: { emoji: "🍎", label: "第1天小勇士" }, letters: ["A", "B", "C", "D"], parentTip: "今天学了 A-D：可以在家里找 apple、ball、cup、dog，带孩子强调词首发音！" },
    { id: "day2", order: 2, dayBadge: "Day 2", titleEn: "E F G H", titleZh: "第2天 · 森林营地", icon: "🥚", themeColor: "#2ECC71", themeDark: "#1E9E54", mapPos: { x: 24, y: 28 }, sticker: { emoji: "🐘", label: "第2天探险家" }, letters: ["E", "F", "G", "H"], parentTip: "今天学了 E-H：吃早餐时指着 egg、出门拿 hat，复习 b/d 和 f/e 的区别。" },
    { id: "day3", order: 3, dayBadge: "Day 3", titleEn: "I J K L", titleZh: "第3天 · 糖果乐园", icon: "🧊", themeColor: "#FF7BA9", themeDark: "#D94E82", mapPos: { x: 38, y: 74 }, sticker: { emoji: "🦁", label: "第3天小甜心" }, letters: ["I", "J", "K", "L"], parentTip: "今天学了 I-L：注意区分 I 的短音 igloo 和长音 ice cream，练习大写的 I 和小写的 l。" },
    { id: "day4", order: 4, dayBadge: "Day 4", titleEn: "M N O P", titleZh: "第4天 · 海洋奇遇", icon: "🐙", themeColor: "#48A9FE", themeDark: "#247CD1", mapPos: { x: 52, y: 28 }, sticker: { emoji: "🐼", label: "第4天好朋友" }, letters: ["M", "N", "O", "P"], parentTip: "今天学了 M-P：喝 milk、指 nose，重点玩「拼读小火车」拼出 dog / map / hop！" },
    { id: "day5", order: 5, dayBadge: "Day 5", titleEn: "Q R S T", titleZh: "第5天 · 太阳山谷", icon: "🐯", themeColor: "#FF9F43", themeDark: "#D67A22", mapPos: { x: 66, y: 74 }, sticker: { emoji: "☀️", label: "第5天小太阳" }, letters: ["Q", "R", "S", "T"], parentTip: "今天学了 Q-T：记住 Q 和 u 是牵手好朋友，可以和孩子一起拼读 cat / hat / red / ten！" },
    { id: "day6", order: 6, dayBadge: "Day 6", titleEn: "U V W X Y Z", titleZh: "第6天 · 星空城堡", icon: "🦊", themeColor: "#A569BD", themeDark: "#7D3C98", mapPos: { x: 80, y: 28 }, sticker: { emoji: "🚀", label: "第6天宇航员" }, letters: ["U", "V", "W", "X", "Y", "Z"], parentTip: "今天学完 U-Z！注意 X 常出现在词尾（fox/box），用「首音侦探」巩固全部发音。" },
    { id: "day7", order: 7, dayBadge: "Day 7", titleEn: "26字母毕业冲关", titleZh: "第7天 · 全复习与易混专项", icon: "👑", themeColor: "#F39C12", themeDark: "#C87D0A", mapPos: { x: 92, y: 70 }, sticker: { emoji: "👑", label: "26字母小冠军" }, letters: ["B", "D", "P", "Q", "M", "W"], isFullReview: true, parentTip: "恭喜完成 7 天启蒙！今天重点攻克 b/d、p/q、m/w 易混组，并在家长中心查看红黄绿掌握报告。" }
  ],

  games: [
    { id: "learn", icon: "🔤", label: "认大小写", color: "#FF6B6B" },
    { id: "story", icon: "📖", label: "拼读小故事", color: "#A569BD" },
    { id: "train", icon: "🚂", label: "拼读小火车", color: "#E67E22" },
    { id: "detective", icon: "🕵️", label: "首音侦探", color: "#00B894" },
    { id: "case", icon: "👩‍👧", label: "找大小写", color: "#1DD1A1" },
    { id: "find", icon: "🔍", label: "听音找字母", color: "#48A9FE" },
    { id: "feed", icon: "🍪", label: "喂小动物", color: "#FF9F43" },
    { id: "read", icon: "🎤", label: "录音大声读", color: "#FF7BA9" }
  ]
};
