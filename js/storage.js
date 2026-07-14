/* ============================================
   storage.js - localStorage 封装
   提供 get/set/remove + 深合并默认配置
   ============================================ */

WFC.storage = {
  // 原始读
  getRaw(key) {
    try { return localStorage.getItem(key); }
    catch { return null; }
  },

  // 原始写
  setRaw(key, value) {
    try { localStorage.setItem(key, value); return true; }
    catch { return false; }
  },

  remove(key) {
    try { localStorage.removeItem(key); } catch {}
  },

  // JSON 读
  getJSON(key, fallback = null) {
    const raw = this.getRaw(key);
    if (raw == null) return fallback;
    try { return JSON.parse(raw); }
    catch { return fallback; }
  },

  // JSON 写
  setJSON(key, value) {
    return this.setRaw(key, JSON.stringify(value));
  },

  // —— 业务封装 ——
  // 获取合并后的配置（深合并默认）
  getConfig() {
    const saved = this.getJSON(WFC.KEYS.CONFIG, {});
    return this.mergeConfig(WFC.DEFAULT_CONFIG, saved);
  },

  saveConfig(config) {
    return this.setJSON(WFC.KEYS.CONFIG, config);
  },

  // 深合并：以 base 为模板，覆盖 saved 的字段
  mergeConfig(base, saved) {
    if (typeof base !== 'object' || base === null) return saved;
    if (typeof saved !== 'object' || saved === null) return base;
    const out = Array.isArray(base) ? [...base] : { ...base };
    for (const k of Object.keys(saved)) {
      if (typeof base[k] === 'object' && base[k] !== null && !Array.isArray(base[k])
          && typeof saved[k] === 'object' && saved[k] !== null) {
        out[k] = this.mergeConfig(base[k], saved[k]);
      } else {
        out[k] = saved[k];
      }
    }
    return out;
  },

  // 书签
  getBookmarks() {
    return this.getJSON(WFC.KEYS.BOOKMARKS, []);
  },
  saveBookmarks(list) {
    return this.setJSON(WFC.KEYS.BOOKMARKS, list);
  },

  // 待办
  getTodos() { return this.getJSON(WFC.KEYS.TODOS, []); },
  saveTodos(list) { return this.setJSON(WFC.KEYS.TODOS, list); },

  // 统计
  getStats() {
    const today = WFC.utils.formatDateShort(new Date());
    let stats = this.getJSON(WFC.KEYS.STATS, null);
    if (!stats || stats.date !== today) {
      stats = { date: today, tabOpens: 0, todosCompleted: 0 };
      this.setJSON(WFC.KEYS.STATS, stats);
    }
    return stats;
  },
  saveStats(s) { return this.setJSON(WFC.KEYS.STATS, s); },

  // 签到
  getCheckin() {
    return this.getJSON(WFC.KEYS.CHECKIN, {
      streak: 0,
      lastDate: null,
      history: []
    });
  },
  saveCheckin(c) { return this.setJSON(WFC.KEYS.CHECKIN, c); },

  // 语录索引
  getQuoteIdx() {
    const idx = parseInt(this.getRaw(WFC.KEYS.QUOTE_IDX), 10);
    return isNaN(idx) ? 0 : idx;
  },
  saveQuoteIdx(idx) {
    return this.setRaw(WFC.KEYS.QUOTE_IDX, String(idx));
  },

  // 导出全部
  exportAll() {
    return {
      config:    this.getConfig(),
      bookmarks: this.getBookmarks(),
      todos:     this.getTodos(),
      checkin:   this.getCheckin(),
      _meta: { app: 'flclearancing-zh', version: '1.0.0', exportedAt: new Date().toISOString() }
    };
  },

  // 导入全部
  importAll(obj) {
    if (!obj || typeof obj !== 'object') return false;
    if (obj.config)    this.saveJSON(WFC.KEYS.CONFIG, this.mergeConfig(WFC.DEFAULT_CONFIG, obj.config));
    if (obj.bookmarks) this.saveBookmarks(obj.bookmarks);
    if (obj.todos)     this.saveTodos(obj.todos);
    if (obj.checkin)   this.saveCheckin(obj.checkin);
    return true;
  },

  // 重置全部
  resetAll() {
    Object.values(WFC.KEYS).forEach(k => this.remove(k));
  },

  saveJSON(key, value) {
    return this.setJSON(key, value);
  }
};
