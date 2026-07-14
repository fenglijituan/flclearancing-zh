/* ============================================
   clock.js - 时钟 / 问候 / 农历
   ============================================ */

WFC.clock = {
  timer: null,
  greetingEl: null,
  hmEl: null,
  sEl: null,
  dateYMD: null,
  dateWeek: null,
  dateLunar: null,
  topDate: null,

  init() {
    this.greetingEl = document.getElementById('greeting');
    this.hmEl       = document.getElementById('clock-hm');
    this.sEl        = document.getElementById('clock-s');
    this.dateYMD    = document.getElementById('date-ymd');
    this.dateWeek   = document.getElementById('date-week');
    this.dateLunar   = document.getElementById('date-lunar');
    this.topDate    = document.getElementById('top-date');

    this.tick();
    this.timer = setInterval(() => this.tick(), 1000);
  },

  tick() {
    const now = new Date();
    const u = WFC.utils;

    // 时:分
    this.hmEl.textContent = u.formatTime(now);
    // 秒
    this.sEl.textContent = u.formatTimeS(now);

    // 日期
    if (this.dateYMD) this.dateYMD.textContent = u.formatDate(now);
    if (this.dateWeek) this.dateWeek.textContent = u.formatWeek(now);
    if (this.dateLunar) this.dateLunar.textContent = u.lunarText(now);
    if (this.topDate) {
      const w = ['日','一','二','三','四','五','六'][now.getDay()];
      this.topDate.textContent = `${now.getMonth() + 1}/${now.getDate()} 周${w}`;
    }

    // 问候
    if (this.greetingEl) {
      const cfg = WFC.storage.getConfig();
      const h = now.getHours();
      const period = u.getPeriod(h);
      let greet;
      if (period === 'morning')   greet = cfg.greeting.morning   || '早上好';
      else if (period === 'noon') greet = cfg.greeting.afternoon || '中午好';
      else if (period === 'afternoon') greet = cfg.greeting.afternoon || '下午好';
      else if (period === 'evening')   greet = cfg.greeting.evening   || '晚上好';
      else greet = '夜深了';

      if (cfg.greeting.custom) greet += `，${cfg.greeting.custom}`;
      this.greetingEl.textContent = greet;
    }
  }
};
