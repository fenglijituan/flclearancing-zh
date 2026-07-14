/* ============================================
   notification.js - 官方通知窗口
   - 定期拉取 JSON
   - 仅显示最新一条
   - 极简模式下自动隐藏
   ============================================ */

WFC.notification = {
  timer: null,
  currentId: null,        // 当前显示的通知 ID（用于去重）
  el: null,               // 通知元素

  init() {
    const cfg = WFC.storage.getConfig();

    // 极简模式直接不渲染
    if (cfg.minimalMode || !cfg.notification.enabled) return;

    // 创建通知元素
    this.render();

    // 立即拉取一次
    this.fetch();

    // 启动轮询
    this.startPolling();
  },

  // 创建 DOM
  render() {
    if (this.el) return;
    const el = WFC.utils.create('div', {
      cls: 'wfc-notification',
      attrs: { role: 'alert', 'aria-live': 'polite' },
      html: `
        <div class="wfc-notification-icon">
          <svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6V11c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5S10.5 3.17 10.5 4v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/></svg>
        </div>
        <div class="wfc-notification-body">
          <div class="wfc-notification-title">官方通知</div>
          <div class="wfc-notification-content">—</div>
        </div>
        <button class="wfc-notification-close" aria-label="关闭">×</button>
      `
    });
    el.style.display = 'none';
    document.body.appendChild(el);
    this.el = el;

    // 关闭按钮
    el.querySelector('.wfc-notification-close').addEventListener('click', () => {
      this.hide();
    });
  },

  // 销毁
  destroy() {
    if (this.el) {
      this.el.remove();
      this.el = null;
    }
    clearInterval(this.timer);
    this.timer = null;
  },

  // 极简模式或开关变更时被外部调用
  onMinimalChange(isMinimal) {
    const cfg = WFC.storage.getConfig();
    if (isMinimal || !cfg.notification.enabled) {
      this.destroy();
    } else {
      this.init();
    }
  },

  // 启动轮询
  startPolling() {
    clearInterval(this.timer);
    const cfg = WFC.storage.getConfig();
    const interval = (cfg.notification.interval || 600) * 1000;
    this.timer = setInterval(() => this.fetch(), interval);
  },

  // 重启轮询（设置变更后调用）
  restartPolling() {
    this.destroy();
    this.init();
  },

  // 拉取通知
  async fetch() {
    const cfg = WFC.storage.getConfig();
    if (!cfg.notification.url || cfg.notification.url === 'https://example.com/notification.json') {
      // URL 未配置：显示空状态（不显示窗口）
      return;
    }

    try {
      // 加随机参数避免缓存
      const url = cfg.notification.url + (cfg.notification.url.includes('?') ? '&' : '?') + '_t=' + Date.now();
      const resp = await fetch(url, { cache: 'no-store' });
      if (!resp.ok) return;
      const data = await resp.json();

      // 解析：支持两种格式
      // 1. { id, title, content }       单条
      // 2. { notifications: [{...}] }   数组（取首条）
      const item = Array.isArray(data) ? data[0]
                 : data.notifications ? data.notifications[0]
                 : data;

      if (!item || !item.content) return;

      // ID 去重：相同 ID 不重复弹
      const id = item.id || (item.title + '|' + item.content);
      if (id === cfg.notification.lastId && this.el && this.el.dataset.shown === '1') {
        return; // 已显示过同一通知
      }

      // 保存已读 ID
      cfg.notification.lastId = id;
      WFC.storage.saveConfig(cfg);

      // 显示
      this.show(item);
    } catch (e) {
      // 静默失败，不影响用户体验
      console.warn('通知拉取失败：', e.message);
    }
  },

  // 显示通知
  show(item) {
    if (!this.el) this.render();
    if (!this.el) return;

    const titleEl = this.el.querySelector('.wfc-notification-title');
    const contentEl = this.el.querySelector('.wfc-notification-content');

    titleEl.textContent = item.title || '官方通知';
    contentEl.textContent = item.content;

    // 链接（可选）
    if (item.url) {
      this.el.style.cursor = 'pointer';
      this.el.onclick = (e) => {
        if (e.target.closest('.wfc-notification-close')) return;
        window.open(item.url, '_blank', 'noopener');
      };
    } else {
      this.el.style.cursor = 'default';
      this.el.onclick = null;
    }

    this.el.dataset.shown = '1';
    this.el.style.display = 'flex';
    requestAnimationFrame(() => this.el.classList.add('show'));
  },

  // 隐藏
  hide() {
    if (!this.el) return;
    this.el.classList.remove('show');
    this.el.dataset.shown = '0';
    setTimeout(() => {
      if (this.el) this.el.style.display = 'none';
    }, 400);
  }
};
