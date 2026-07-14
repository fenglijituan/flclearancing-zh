/* ============================================
   easter-eggs.js - 创意彩蛋功能
   1. 点击涟漪  2. 鼠标视差  3. 键盘音效  4. 节日彩蛋
   5. 签到打卡  6. 极简模式  7. 全屏模式  8. 名言翻转
   ============================================ */

WFC.eggs = {
  init() {
    const cfg = WFC.storage.getConfig();
    // 涟漪
    if (cfg.effects.ripple) this.bindRipple();
    // 视差
    if (cfg.effects.parallax) this.bindParallax();
    // 节日彩蛋
    this.fireFestival();
    // 极简 / 全屏按钮
    document.getElementById('minimal-btn').addEventListener('click', () => this.toggleMinimal());
    document.getElementById('fullscreen-btn').addEventListener('click', () => this.toggleFullscreen());
    // 签到
    document.getElementById('checkin-btn').addEventListener('click', () => this.openCheckin());

    // 快捷键：F 全屏，M 极简
    document.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key.toLowerCase() === 'f') this.toggleFullscreen();
      if (e.key.toLowerCase() === 'm') this.toggleMinimal();
    });

    // 应用保存的极简状态
    if (cfg.minimalMode) document.body.classList.add('minimal-mode');

    // 语录翻转卡数据更新
    WFC.tools.updateQuoteCard();
  },

  rippleBound: false,
  parallaxBound: false,

  // —— 涟漪 ——
  bindRipple() {
    if (this.rippleBound) return;
    this.rippleBound = true;
    this._rippleHandler = (e) => {
      const ripple = WFC.utils.create('div', { cls: 'ripple' });
      ripple.style.left = e.clientX + 'px';
      ripple.style.top = e.clientY + 'px';
      ripple.style.width = '60px';
      ripple.style.height = '60px';
      document.getElementById('ripple-layer').appendChild(ripple);
      setTimeout(() => ripple.remove(), 700);
    };
    document.addEventListener('click', this._rippleHandler, true);
  },

  unbindRipple() {
    if (!this.rippleBound) return;
    this.rippleBound = false;
    if (this._rippleHandler) {
      document.removeEventListener('click', this._rippleHandler, true);
      this._rippleHandler = null;
    }
  },

  // —— 鼠标视差 ——
  bindParallax() {
    if (this.parallaxBound) return;
    this.parallaxBound = true;
    const app = document.getElementById('app');
    app.classList.add('has-parallax');
    this._parallaxHandler = WFC.utils.throttle((e) => {
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      const dx = (e.clientX - cx) / cx;
      const dy = (e.clientY - cy) / cy;
      // 背景轻微反向
      const bg = document.getElementById('bg-img');
      if (bg) bg.style.transform = `translate(${dx * -8}px, ${dy * -8}px) scale(1.05)`;
      // 卡片正向微动
      document.querySelectorAll('.card').forEach((c, i) => {
        const factor = (i % 2 === 0 ? 1 : -1) * 4;
        c.style.transform = `translate(${dx * factor}px, ${dy * factor}px)`;
      });
    }, 30);
    document.addEventListener('mousemove', this._parallaxHandler);
  },

  unbindParallax() {
    if (!this.parallaxBound) return;
    this.parallaxBound = false;
    if (this._parallaxHandler) {
      document.removeEventListener('mousemove', this._parallaxHandler);
      this._parallaxHandler = null;
    }
  },

  // —— 节日彩蛋 ——
  fireFestival() {
    const fest = WFC.utils.matchFestival(new Date());
    if (!fest) return;
    // 撒节日粒子
    const count = 30;
    for (let i = 0; i < count; i++) {
      setTimeout(() => this.festivalParticle(fest), i * 200);
    }
    WFC.utils.toast(`节日彩蛋 · ${fest.name} 🎉`);
  },

  festivalParticle(fest) {
    const el = WFC.utils.create('div', { cls: 'festival-particle' });
    el.style.left = Math.random() * 100 + 'vw';
    el.style.top = '-20px';
    el.style.animationDuration = (4 + Math.random() * 4) + 's';
    el.style.fontSize = (16 + Math.random() * 16) + 'px';

    let content = '✨';
    if (fest.effect === 'hearts')   content = '❤️';
    else if (fest.effect === 'leaves') content = '🍃';
    else if (fest.effect === 'snow')    content = '❄️';
    else if (fest.effect === 'balloons') content = '🎈';
    else if (fest.effect === 'pumpkins') content = '🎃';
    else if (fest.effect === 'confetti') content = WFC.utils.pick(['🎉', '🎊', '✨', '⭐']);
    el.textContent = content;

    document.body.appendChild(el);
    setTimeout(() => el.remove(), 8000);
  },

  // —— 极简模式 ——
  toggleMinimal() {
    document.body.classList.toggle('minimal-mode');
    const cfg = WFC.storage.getConfig();
    cfg.minimalMode = document.body.classList.contains('minimal-mode');
    WFC.storage.saveConfig(cfg);
    // 联动通知窗口：极简模式隐藏，非极简恢复
    if (WFC.notification) WFC.notification.onMinimalChange(cfg.minimalMode);
    WFC.utils.toast(cfg.minimalMode ? '已进入极简模式' : '已退出极简模式');
  },

  // —— 全屏模式 ——
  toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.();
    }
  },

  // —— 签到 ——
  openCheckin() {
    const ci = WFC.storage.getCheckin();
    const today = WFC.utils.formatDateShort(new Date());
    const already = ci.lastDate === today;

    // 构建 7 天日历
    const days = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const ds = WFC.utils.formatDateShort(d);
      const checked = ci.history.includes(ds);
      const isToday = ds === today;
      days.push({ ds, checked, isToday, weekday: ['日','一','二','三','四','五','六'][d.getDay()] });
    }

    const modal = document.getElementById('tools-modal');
    document.getElementById('tool-title').textContent = '签到打卡';
    document.getElementById('tool-body').innerHTML = `
      <div class="checkin-panel">
        <div class="checkin-streak">
          <div class="num">${ci.streak || 0}</div>
          <div class="label">连续签到天数</div>
        </div>
        <div class="checkin-calendar" id="checkin-cal">
          ${days.map(d => `
            <div class="checkin-day ${d.checked ? 'checked' : ''} ${d.isToday ? 'today' : ''}" data-day="${d.ds}">
              <div style="font-size:9px;color:var(--fg-mute);">${d.weekday}</div>
              ${d.checked ? '<div class="stamp">✓</div>' : '<div style="font-size:11px;">' + parseInt(d.ds.slice(-2)) + '</div>'}
            </div>
          `).join('')}
        </div>
        <button class="btn primary" style="width:100%;" id="checkin-action" ${already ? 'disabled' : ''}>
          ${already ? '今日已签到 ✓' : '立即签到'}
        </button>
      </div>
    `;
    modal.classList.add('show');

    const actionBtn = document.getElementById('checkin-action');
    if (!already) {
      actionBtn.addEventListener('click', () => this.doCheckin());
    }
  },

  doCheckin() {
    const ci = WFC.storage.getCheckin();
    const today = WFC.utils.formatDateShort(new Date());
    if (ci.lastDate === today) return;

    // 计算连续：昨天也签到了 → +1，否则重置为 1
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const y = WFC.utils.formatDateShort(yesterday);
    ci.streak = (ci.lastDate === y) ? (ci.streak || 0) + 1 : 1;
    ci.lastDate = today;
    if (!ci.history) ci.history = [];
    ci.history.push(today);
    // 保留最近 30 天
    ci.history = ci.history.slice(-30);
    WFC.storage.saveCheckin(ci);

    WFC.utils.toast(`签到成功！连续 ${ci.streak} 天 🎉`);

    // 重新打开签到面板显示更新
    setTimeout(() => this.openCheckin(), 600);

    // 同步刷新统计卡
    WFC.stats && WFC.stats.render();
  }
};
