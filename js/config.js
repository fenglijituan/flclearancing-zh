/* ============================================
   config.js - 默认配置 + 常量
   ============================================ */

// 全局命名空间
window.WFC = window.WFC || {};

// localStorage 键名
WFC.KEYS = {
  CONFIG:    'wfc_config',
  BOOKMARKS: 'wfc_bookmarks',
  TODOS:     'wfc_todos',
  STATS:     'wfc_stats',
  CHECKIN:   'wfc_checkin',
  QUOTE_IDX: 'wfc_quote_idx'
};

// 默认配置
WFC.DEFAULT_CONFIG = {
  theme: 'mint',
  fontSize: 'comfortable',
  layout: 'comfortable',
  wallpaper: {
    source: 'picsum',
    interval: 300,    // 秒
    blur: 0,          // px
    darken: 0.3,      // 0-1
    currentIdx: 0
  },
  particles: {
    enabled: true,
    type: 'leaves',   // leaves / snow / petals / bubbles
    count: 20
  },
  colorTemp: { enabled: true },
  search: {
    engine: 'google',
    suggestions: true,
    keyboardSound: false
  },
  weather: { city: 'auto', lastLat: null, lastLon: null, lastCity: '' },
  components: {
    clock: true, search: true, bookmarks: true, weather: true,
    todo: true, tools: true, stats: true, quotes: true
  },
  greeting: {
    morning: '早上好',
    afternoon: '下午好',
    evening: '晚上好',
    custom: ''
  },
  effects: {
    ripple: true,
    parallax: true
  },
  notification: {
    enabled: true,           // 通知窗口总开关
    url: 'https://example.com/notification.json',  // 通知 JSON 文件地址（请替换为你的真实 URL）
    interval: 600,           // 轮询间隔（秒）
    lastId: null             // 已显示过的最新通知 ID（用于去重）
  },
  minimalMode: false,
  customCSS: ''
};

// 搜索引擎 URL 模板
WFC.ENGINES = {
  google:     'https://www.google.com/search?q=',
  bing:       'https://www.bing.com/search?q=',
  baidu:      'https://www.baidu.com/s?wd=',
  duckduckgo: 'https://duckduckgo.com/?q='
};

// 搜索引擎显示字符
WFC.ENGINE_LABEL = {
  google: 'G', bing: 'b', baidu: '百', duckduckgo: 'D'
};

// 内置壁纸种子（picsum / unsplash 用种子保证可重复）
// 使用 picsum.photos 的 id 列表（自然/风景系）
WFC.WALLPAPER_SEEDS = [
  { id: 1015, desc: '高山溪流' },
  { id: 1018, desc: '雾林山景' },
  { id: 1019, desc: '山林湖光' },
  { id: 1036, desc: '海岸黄昏' },
  { id: 1039, desc: '高山云海' },
  { id: 1043, desc: '林间小径' },
  { id: 1044, desc: '雪山天空' },
  { id: 1059, desc: '蓝海白云' },
  { id: 110,  desc: '森林晨曦' },
  { id: 164,  desc: '远山黄昏' },
  { id: 1011, desc: '高原湖泊' },
  { id: 117,  desc: '海港之滨' },
  { id: 29,   desc: '雪山倒影' },
  { id: 1022, desc: '雪山云雾' }
];

// 励志语录库
WFC.QUOTES = [
  { text: '让风带走疲惫，让光照亮前路', author: '— 清新语录' },
  { text: '生活不是等待风暴过去，而是学会在雨中起舞', author: '— Vivian Greene' },
  { text: '你是你生命里的风，无人能替你吹过', author: '— 佚名' },
  { text: '每一阵风，都是宇宙的回信', author: '— 佚名' },
  { text: '心若向阳，无惧悲伤', author: '— 佚名' },
  { text: '山不让尘，川不辞盈', author: '— 《抱朴子》' },
  { text: '愿你出走半生，归来仍是少年', author: '— 苏轼' },
  { text: '温柔的风总会吹向有心的人', author: '— 佚名' },
  { text: '海到无边天作岸，山登绝顶我为峰', author: '— 林则徐' },
  { text: '去爱，去生活，去犯错', author: '— Anaïs Nin' },
  { text: '清风徐来，水波不兴', author: '— 苏轼《赤壁赋》' },
  { text: '每一个清晨都是新生', author: '— 佚名' },
  { text: '风不止于林，而止于心', author: '— 佚名' },
  { text: '愿你成为自己的太阳，无需凭借谁的光', author: '— 佚名' },
  { text: '人生如逆旅，我亦是行人', author: '— 苏轼' },
  { text: '所有的努力都不会白费', author: '— 佚名' },
  { text: '心怀热望，眼底有光', author: '— 佚名' },
  { text: '向前走，光是来时的方向', author: '— 佚名' }
];

// 风力指数趣味描述
WFC.WIND_LEVELS = [
  { range: [0,  20],  desc: '微风拂面',     emoji: '🍃' },
  { range: [21, 40],  desc: '清风徐来',     emoji: '🌿' },
  { range: [41, 60],  desc: '和风习习',     emoji: '🌀' },
  { range: [61, 80],  desc: '劲风正盛',     emoji: '💨' },
  { range: [81, 100], desc: '狂风呼啸',     emoji: '🌪️' }
];

// WMO 天气码 → 中文 + SVG 类型
WFC.WEATHER_CODES = {
  0:  { desc: '晴朗',     icon: 'sun' },
  1:  { desc: '晴',       icon: 'sun' },
  2:  { desc: '多云',     icon: 'cloud-sun' },
  3:  { desc: '阴',       icon: 'cloud' },
  45: { desc: '雾',       icon: 'fog' },
  48: { desc: '雾凇',     icon: 'fog' },
  51: { desc: '小毛雨',   icon: 'drizzle' },
  53: { desc: '毛雨',     icon: 'drizzle' },
  55: { desc: '大毛雨',   icon: 'drizzle' },
  61: { desc: '小雨',     icon: 'rain' },
  63: { desc: '中雨',     icon: 'rain' },
  65: { desc: '大雨',     icon: 'rain' },
  66: { desc: '冻雨',     icon: 'rain' },
  67: { desc: '冻雨',     icon: 'rain' },
  71: { desc: '小雪',     icon: 'snow' },
  73: { desc: '中雪',     icon: 'snow' },
  75: { desc: '大雪',     icon: 'snow' },
  77: { desc: '霰',       icon: 'snow' },
  80: { desc: '阵雨',     icon: 'rain' },
  81: { desc: '阵雨',     icon: 'rain' },
  82: { desc: '暴雨',     icon: 'rain' },
  85: { desc: '阵雪',     icon: 'snow' },
  86: { desc: '阵雪',     icon: 'snow' },
  95: { desc: '雷暴',     icon: 'thunder' },
  96: { desc: '雷暴',     icon: 'thunder' },
  99: { desc: '强雷暴',   icon: 'thunder' }
};

// 节日彩蛋配置（月-日）
WFC.FESTIVALS = [
  { date: '01-01', name: '元旦',     effect: 'confetti',  color: '#FFD700' },
  { date: '02-14', name: '情人节',   effect: 'hearts',    color: '#FF6B9D' },
  { date: '03-12', name: '植树节',   effect: 'leaves',    color: '#52B788' },
  { date: '05-01', name: '劳动节',   effect: 'confetti',  color: '#FFB74D' },
  { date: '06-01', name: '儿童节',   effect: 'balloons',  color: '#FF8FA3' },
  { date: '10-01', name: '国庆节',   effect: 'confetti',  color: '#FF3B3B' },
  { date: '10-31', name: '万圣节',   effect: 'pumpkins',  color: '#FF7518' },
  { date: '12-25', name: '圣诞节',   effect: 'snow',      color: '#FFFFFF' }
];

// 农历表（简化版：仅显示生肖年名 + 当日干支近似）
// 完整农历计算复杂，这里使用近似算法（前 200 年 1900-2100）
WFC.LUNAR_INFO = [
  0x04bd8,0x04ae0,0x0a570,0x054d5,0x0d260,0x0d950,0x16554,0x056a0,0x09ad0,0x055d2, // 1900-1909
  0x04ae0,0x0a5b6,0x0a4d0,0x0d250,0x1d255,0x0b540,0x0d6a0,0x0ada2,0x095b0,0x14977,
  0x04970,0x0a4b0,0x0b4b5,0x06a50,0x06d40,0x1ab54,0x02b60,0x09570,0x052f2,0x04970,
  0x06566,0x0d4a0,0x0ea50,0x06e95,0x05ad0,0x02b60,0x186e3,0x092e0,0x1c8d7,0x0c950,
  0x0d4a0,0x1d8a6,0x0b550,0x056a0,0x1a5b4,0x025d0,0x092d0,0x0d2b2,0x0a950,0x0b557,
  0x06ca0,0x0b550,0x15355,0x04da0,0x0a5b0,0x11473,0x0a1b0,0x04db0,0x0a570,0x06953,
  0x052d0,0x0a9a8,0x0e950,0x06aa0,0x0aea6,0x0ab50,0x04b60,0x0aae4,0x0a570,0x05260,
  0x0f263,0x0d950,0x05b57,0x056a0,0x096d0,0x04dd5,0x04ad0,0x0a4d0,0x0d4d4,0x0d250,
  0x0d558,0x0b540,0x0b6a0,0x195a6,0x095b0,0x049b0,0x0a974,0x0a4b0,0x0b27a,0x06a50,
  0x06d40,0x0af46,0x0ab60,0x09570,0x04af5,0x04970,0x064b0,0x074a3,0x0ea50,0x06b58,
  0x055c0,0x0ab60,0x096d5,0x092e0,0x0c960,0x0d954,0x0d4a0,0x0da50,0x07552,0x056a0,
  0x0abb7,0x025d0,0x092d0,0x0cab5,0x0a950,0x0b4a0,0x0baa4,0x0ad50,0x055d9,0x04ba0,
  0x0a5b0,0x15176,0x052b0,0x0a930,0x07954,0x06aa0,0x0ad50,0x05b52,0x04b60,0x0a6e6,
  0x0a4e0,0x0d260,0x0ea65,0x0d530,0x05aa0,0x076a3,0x096d0,0x04afb,0x04ad0,0x0a4d0,
  0x1d0b6,0x0e250,0x0d520,0x0dd45,0x0b5a0,0x056d0,0x055b2,0x049b0,0x0a577,0x0a4b0,
  0x0aa50,0x1b255,0x06d02,0x0ada0,0x14b63,0x09370,0x049f8,0x04970,0x064b0,0x168a6,
  0x0ea50,0x06b20,0x1a6c4,0x0aae0,0x0a2e0,0x0d2e3,0x0c960,0x0d557,0x0d4a0,0x0da50,
  0x05d55,0x056a0,0x0a6d0,0x055d4,0x052d0,0x0a9b8,0x0a950,0x0b4a0,0x0b6a6,0x0ad50,
  0x055a0,0x0aba4,0x0a5b0,0x052b0,0x0b273,0x06930,0x07337,0x06aa0,0x0ad50,0x14b63,
  0x0b250,0x076a4,0x095b6,0x092e0,0x0c960,0x0d954,0x0d4a0,0x0da50,0x0d4a0,0x0da50
];

WFC.LUNAR_MONTHS = ['正','二','三','四','五','六','七','八','九','十','冬','腊'];
WFC.LUNAR_DAYS = [
  '初一','初二','初三','初四','初五','初六','初七','初八','初九','初十',
  '十一','十二','十三','十四','十五','十六','十七','十八','十九','二十',
  '廿一','廿二','廿三','廿四','廿五','廿六','廿七','廿八','廿九','三十'
];
WFC.ZODIAC = ['鼠','牛','虎','兔','龙','蛇','马','羊','猴','鸡','狗','猪'];
