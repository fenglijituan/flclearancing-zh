/* ============================================
   stats.js - 数据统计 / 风力指数
   ============================================ */

WFC.stats = {
  opensEl: null,
  doneEl: null,
  windEl: null,
  streakEl: null,
  realWind: null, // 来自天气的真实风力 m/s

  init() {
    this.opensEl  = document.getElementById('stat-opens');
    this.doneEl   = document.getElementById('stat-done');
    this.windEl   = document.getElementById('stat-wind');
    this.streakEl = document.getElementById('stat-streak-num');

    // 打开次数 +1
    this.bumpOpens();
    this.render();
  },

  bumpOpens() {
    const s = WFC.storage.getStats();
    s.tabOpens = (s.tabOpens || 0) + 1;
    WFC.storage.saveStats(s);
  },

  // 接受天气模块同步的真实风力
  setRealWind(ms) {
    this.realWind = ms;
    this.render();
  },

  // 计算"风力指数"：基于真实风速 + 时间 + 随机扰动
  computeWindIndex() {
    let base = this.realWind != null ? Math.min(100, this.realWind * 12) : 40;
    // 一天内的稳定扰动：基于日期种子
    const today = new Date();
    const seed = today.getDate() * 31 + today.getMonth() * 7 + today.getHours();
    const noise = ((seed * 9301 + 49297) % 233280) / 233280; // 0-1 伪随机
    let idx = Math.round(base * 0.6 + noise * 40);
    idx = Math.max(0, Math.min(100, idx));
    return idx;
  },

  render() {
    const s = WFC.storage.getStats();
    if (this.opensEl)  this.opensEl.textContent  = s.tabOpens || 0;
    if (this.doneEl)   this.doneEl.textContent   = s.todosCompleted || 0;

    if (this.windEl) {
      const idx = this.computeWindIndex();
      this.windEl.textContent = idx;
      this.windEl.title = WFC.utils.windLevelText(idx);
    }

    // 签到连续天数
    const ci = WFC.storage.getCheckin();
    if (this.streakEl) this.streakEl.textContent = ci.streak || 0;
  }
};
