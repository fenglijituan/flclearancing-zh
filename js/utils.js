/* ============================================
   utils.js - 工具函数
   ============================================ */

WFC.utils = {
  // 防抖
  debounce(fn, delay = 200) {
    let t;
    return function (...args) {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, args), delay);
    };
  },

  // 节流
  throttle(fn, gap = 100) {
    let last = 0;
    return function (...args) {
      const now = Date.now();
      if (now - last >= gap) {
        last = now;
        fn.apply(this, args);
      }
    };
  },

  // 选择器简写
  $:  (sel, parent = document) => parent.querySelector(sel),
  $$: (sel, parent = document) => Array.from(parent.querySelectorAll(sel)),

  // 创建元素
  create(tag, opts = {}) {
    const el = document.createElement(tag);
    if (opts.cls)    el.className = opts.cls;
    if (opts.text)   el.textContent = opts.text;
    if (opts.html)   el.innerHTML = opts.html;
    if (opts.attrs)  Object.entries(opts.attrs).forEach(([k, v]) => el.setAttribute(k, v));
    if (opts.style)  Object.assign(el.style, opts.style);
    if (opts.data)   Object.entries(opts.data).forEach(([k, v]) => el.dataset[k] = v);
    return el;
  },

  // 唯一 ID
  uid(prefix = 'id') {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  },

  // 补零
  pad2(n) { return n < 10 ? '0' + n : '' + n; },

  // 格式化时间
  formatTime(date) {
    return `${this.pad2(date.getHours())}:${this.pad2(date.getMinutes())}`;
  },
  formatTimeS(date) {
    return this.pad2(date.getSeconds());
  },
  formatDate(date) {
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
  },
  formatWeek(date) {
    return ['星期日','星期一','星期二','星期三','星期四','星期五','星期六'][date.getDay()];
  },
  formatDateShort(date) {
    return `${date.getFullYear()}-${this.pad2(date.getMonth() + 1)}-${this.pad2(date.getDate())}`;
  },

  // 时段问候
  getPeriod(hour) {
    if (hour < 6)  return 'night';
    if (hour < 12) return 'morning';
    if (hour < 14) return 'noon';
    if (hour < 18) return 'afternoon';
    if (hour < 22) return 'evening';
    return 'night';
  },

  // 安全 URL 校验
  isValidUrl(str) {
    try {
      const u = new URL(str);
      return u.protocol === 'http:' || u.protocol === 'https:';
    } catch { return false; }
  },

  // 自动补协议
  normalizeUrl(url) {
    if (!url) return '';
    if (!/^https?:\/\//i.test(url)) return 'https://' + url;
    return url;
  },

  // 取域名首字
  domainInitial(url) {
    try {
      const u = new URL(this.normalizeUrl(url));
      return u.hostname.replace(/^www\./, '').charAt(0).toUpperCase();
    } catch { return '?'; }
  },

  // 取 favicon
  favicon(url) {
    try {
      const u = new URL(this.normalizeUrl(url));
      // Google favicon 服务作为兜底
      return `https://www.google.com/s2/favicons?domain=${u.hostname}&sz=64`;
    } catch { return ''; }
  },

  // 转义 HTML
  escape(str) {
    return String(str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  },

  // 复制到剪贴板
  async copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch { return false; }
  },

  // 下载文件
  download(filename, content, type = 'application/json') {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = this.create('a', { attrs: { href: url, download: filename } });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },

  // Toast 提示
  toast(msg, duration = 2000) {
    let el = document.querySelector('.toast');
    if (!el) {
      el = this.create('div', { cls: 'toast' });
      document.body.appendChild(el);
    }
    el.textContent = msg;
    requestAnimationFrame(() => el.classList.add('show'));
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove('show'), duration);
  },

  // 随机整数
  rand(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  },

  // 随机数组项
  pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  },

  // 节日匹配
  matchFestival(date) {
    const md = `${this.pad2(date.getMonth() + 1)}-${this.pad2(date.getDate())}`;
    return WFC.FESTIVALS.find(f => f.date === md) || null;
  },

  // 风力指数描述
  windLevelText(value) {
    const lv = WFC.WIND_LEVELS.find(l => value >= l.range[0] && value <= l.range[1]);
    return lv ? `${lv.emoji} ${lv.desc}` : '🍃 微风拂面';
  },

  // 简易农历转换（基于 LUNAR_INFO 表）
  // 返回 { year, month, day, isLeap, zodiac }
  solarToLunar(date) {
    const baseDate = new Date(1900, 0, 31); // 1900-01-31 = 农历正月初一
    let offset = Math.floor((date - baseDate) / 86400000);
    let temp = 0;
    let year = 1900;

    // 计算农历年
    for (year = 1900; year < 2100 && offset > 0; year++) {
      temp = this.lunarYearDays(year);
      offset -= temp;
    }
    if (offset < 0) {
      offset += temp;
      year--;
    }

    // 计算月
    const monthData = this.lunarMonthArr(year);
    let isLeap = false;
    let month = 1;
    for (let i = 0; i < monthData.length && offset > 0; i++) {
      if (monthData[i] < 0) {
        // 闰月
        if (offset > monthData[i] * -1) {
          offset -= monthData[i] * -1;
        } else {
          isLeap = true;
          month = i;
          break;
        }
      } else {
        if (offset > monthData[i]) {
          offset -= monthData[i];
        } else {
          month = i + 1;
          break;
        }
      }
    }

    const day = offset + 1;
    const zodiac = WFC.ZODIAC[(year - 4) % 12];

    return {
      year,
      month: isLeap ? month : month,
      day,
      isLeap,
      zodiac
    };
  },

  // 农历年总天数
  lunarYearDays(year) {
    let sum = 348;
    for (let i = 0x8000; i > 0x8; i >>= 1) {
      sum += (WFC.LUNAR_INFO[year - 1900] & i) ? 1 : 0;
    }
    return sum + this.leapDays(year);
  },
  leapMonth(year) { return WFC.LUNAR_INFO[year - 1900] & 0xf; },
  leapDays(year)  {
    if (this.leapMonth(year)) return (WFC.LUNAR_INFO[year - 1900] & 0x10000) ? 30 : 29;
    return 0;
  },
  monthDays(year, month) {
    return (WFC.LUNAR_INFO[year - 1900] & (0x10000 >> month)) ? 30 : 29;
  },
  lunarMonthArr(year) {
    const arr = [];
    for (let i = 1; i <= 12; i++) arr.push(this.monthDays(year, i));
    if (this.leapMonth(year)) {
      arr.splice(this.leapMonth(year), 0, -this.leapDays(year));
    }
    return arr;
  },

  // 农历文本
  lunarText(date) {
    try {
      const l = this.solarToLunar(date);
      const m = WFC.LUNAR_MONTHS[l.month - 1] || '正';
      const d = WFC.LUNAR_DAYS[l.day - 1] || '初一';
      return `农历${l.isLeap ? '闰' : ''}${m}月${d} · ${l.zodiac}年`;
    } catch {
      return '';
    }
  },

  // Web Audio 键盘音效合成
  audioCtx: null,
  playKeySound() {
    try {
      if (!this.audioCtx) this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const ctx = this.audioCtx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.value = 200 + Math.random() * 80;
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } catch (e) { /* ignore */ }
  },

  // Web Audio 白噪音（雨/海浪/风）
  // 通过噪音 + 滤波器合成
  noiseNode: null,
  noiseSource: null,
  noiseGain: null,
  playNoise(type = 'rain', gain = 0.15) {
    this.stopNoise();
    if (!this.audioCtx) this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const ctx = this.audioCtx;
    const bufferSize = 2 * ctx.sampleRate;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    const g = ctx.createGain();
    g.gain.value = gain;

    if (type === 'rain')      { filter.type = 'bandpass'; filter.frequency.value = 1000; filter.Q.value = 0.5; }
    else if (type === 'ocean'){ filter.type = 'lowpass';  filter.frequency.value = 500; }
    else if (type === 'wind') { filter.type = 'lowpass';  filter.frequency.value = 300; }
    else                       { filter.type = 'lowpass';  filter.frequency.value = 800; }

    source.connect(filter).connect(g).connect(ctx.destination);
    source.start();
    this.noiseSource = source;
    this.noiseGain = g;
    this.noiseFilter = filter;
  },
  stopNoise() {
    if (this.noiseSource) {
      try { this.noiseSource.stop(); } catch {}
      this.noiseSource = null;
    }
  },

  // SVG 图标库（天气）
  weatherSvg(type) {
    const svgs = {
      'sun': `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="14" fill="#FFD93D"/><g class="sun-rays" stroke="#FFD93D" stroke-width="3" stroke-linecap="round"><line x1="32" y1="6" x2="32" y2="14"/><line x1="32" y1="50" x2="32" y2="58"/><line x1="6" y1="32" x2="14" y2="32"/><line x1="50" y1="32" x2="58" y2="32"/><line x1="13" y1="13" x2="19" y2="19"/><line x1="45" y1="45" x2="51" y2="51"/><line x1="51" y1="13" x2="45" y2="19"/><line x1="19" y1="45" x2="13" y2="51"/></g></svg>`,
      'cloud-sun': `<svg viewBox="0 0 64 64"><circle cx="22" cy="22" r="9" fill="#FFD93D"/><g stroke="#FFD93D" stroke-width="2.5" stroke-linecap="round"><line x1="22" y1="6" x2="22" y2="11"/><line x1="6" y1="22" x2="11" y2="22"/><line x1="11" y1="11" x2="15" y2="15"/><line x1="33" y1="11" x2="29" y2="15"/></g><path d="M22 50 Q14 50 14 42 Q14 36 22 36 Q24 28 32 28 Q42 28 44 36 Q52 36 52 44 Q52 50 44 50 Z" fill="#B0C7E0"/></svg>`,
      'cloud': `<svg viewBox="0 0 64 64"><path d="M16 44 Q8 44 8 36 Q8 28 16 28 Q20 18 30 18 Q42 18 44 28 Q56 28 56 38 Q56 48 46 48 L16 48 Z" fill="#9DB5C7"/></svg>`,
      'fog': `<svg viewBox="0 0 64 64"><path d="M14 24 Q14 18 22 18 Q26 12 34 12 Q44 12 46 22 Q54 22 54 28 L14 28 Z" fill="#B0C7E0"/><g stroke="#9DB5C7" stroke-width="3" stroke-linecap="round"><line x1="10" y1="38" x2="50" y2="38"/><line x1="14" y1="46" x2="54" y2="46"/><line x1="10" y1="54" x2="46" y2="54"/></g></svg>`,
      'drizzle': `<svg viewBox="0 0 64 64"><path d="M14 28 Q14 20 22 20 Q26 14 34 14 Q44 14 46 24 Q54 24 54 30 L14 30 Z" fill="#9DB5C7"/><g stroke="#5BC0EB" stroke-width="2" stroke-linecap="round"><line x1="22" y1="38" x2="20" y2="44"/><line x1="32" y1="38" x2="30" y2="46"/><line x1="42" y1="38" x2="40" y2="44"/></g></svg>`,
      'rain': `<svg viewBox="0 0 64 64"><path d="M14 28 Q14 18 22 18 Q26 12 34 12 Q44 12 46 22 Q54 22 54 30 L14 30 Z" fill="#9DB5C7"/><g stroke="#5BC0EB" stroke-width="3" stroke-linecap="round"><line x1="20" y1="40" x2="16" y2="52"/><line x1="32" y1="40" x2="28" y2="52"/><line x1="44" y1="40" x2="40" y2="52"/></g></svg>`,
      'snow': `<svg viewBox="0 0 64 64"><path d="M14 28 Q14 18 22 18 Q26 12 34 12 Q44 12 46 22 Q54 22 54 30 L14 30 Z" fill="#9DB5C7"/><g fill="#fff"><circle cx="20" cy="44" r="2.5"/><circle cx="32" cy="48" r="2.5"/><circle cx="44" cy="44" r="2.5"/><circle cx="26" cy="54" r="2"/><circle cx="38" cy="54" r="2"/></g></svg>`,
      'thunder': `<svg viewBox="0 0 64 64"><path d="M14 26 Q14 16 22 16 Q26 10 34 10 Q44 10 46 20 Q54 20 54 28 L14 28 Z" fill="#5C6B7A"/><path d="M30 30 L24 44 L30 44 L26 56 L40 38 L34 38 L40 30 Z" fill="#FFD93D"/></svg>`
    };
    return svgs[type] || svgs['cloud'];
  },

  // 数字千分
  formatNum(n) {
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
};
