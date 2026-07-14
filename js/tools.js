/* ============================================
   tools.js - 计算器 / 番茄钟 / 白噪音 / 随机语录
   ============================================ */

WFC.tools = {
  modal: null,
  titleEl: null,
  bodyEl: null,
  noisePlaying: null,

  init() {
    this.modal   = document.getElementById('tools-modal');
    this.titleEl = document.getElementById('tool-title');
    this.bodyEl  = document.getElementById('tool-body');

    document.querySelectorAll('.tool-btn').forEach(btn => {
      btn.addEventListener('click', () => this.open(btn.dataset.tool));
    });
    document.querySelectorAll('#tools-modal [data-close]').forEach(b => {
      b.addEventListener('click', () => this.close());
    });
    this.modal.addEventListener('click', (e) => {
      if (e.target === this.modal) this.close();
    });

    // 语录翻转
    document.getElementById('quote-card').addEventListener('click', () => {
      document.getElementById('quote-card').classList.toggle('flipped');
    });
  },

  open(tool) {
    this.bodyEl.innerHTML = '';
    switch (tool) {
      case 'calculator': this.titleEl.textContent = '计算器'; this.openCalculator(); break;
      case 'pomodoro':   this.titleEl.textContent = '番茄钟';   this.openPomodoro();   break;
      case 'noise':      this.titleEl.textContent = '白噪音';   this.openNoise();      break;
      case 'quotes':     this.titleEl.textContent = '随机语录'; this.openQuotes();     break;
    }
    this.modal.classList.add('show');
  },

  close() {
    this.modal.classList.remove('show');
    // 关闭时停止白噪音
    if (this.noisePlaying) {
      // 不强制停止，让用户在卡片关闭后仍可手动停止
    }
  },

  // —— 计算器 ——
  calcState: { expr: '', result: '0' },
  openCalculator() {
    this.bodyEl.innerHTML = `
      <div class="calc-display" id="calc-display">0</div>
      <div class="calc-grid" id="calc-grid">
        <button class="calc-btn op" data-key="C">C</button>
        <button class="calc-btn op" data-key="back">←</button>
        <button class="calc-btn op" data-key="%">%</button>
        <button class="calc-btn op" data-key="/">÷</button>
        <button class="calc-btn" data-key="7">7</button>
        <button class="calc-btn" data-key="8">8</button>
        <button class="calc-btn" data-key="9">9</button>
        <button class="calc-btn op" data-key="*">×</button>
        <button class="calc-btn" data-key="4">4</button>
        <button class="calc-btn" data-key="5">5</button>
        <button class="calc-btn" data-key="6">6</button>
        <button class="calc-btn op" data-key="-">−</button>
        <button class="calc-btn" data-key="1">1</button>
        <button class="calc-btn" data-key="2">2</button>
        <button class="calc-btn" data-key="3">3</button>
        <button class="calc-btn op" data-key="+">+</button>
        <button class="calc-btn span2" data-key="0">0</button>
        <button class="calc-btn" data-key=".">.</button>
        <button class="calc-btn eq" data-key="=">=</button>
      </div>
    `;
    this.calcState = { expr: '', result: '0' };
    const display = document.getElementById('calc-display');
    document.getElementById('calc-grid').addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      this.calcInput(btn.dataset.key, display);
    });
  },

  calcInput(key, display) {
    const s = this.calcState;
    if (key === 'C') { s.expr = ''; s.result = '0'; }
    else if (key === 'back') s.expr = s.expr.slice(0, -1);
    else if (key === '=') {
      try {
        // 简单安全求值
        const safe = s.expr.replace(/[^-()\d/*+.]/g, '');
        // eslint-disable-next-line no-new-func
        const val = Function('"use strict";return (' + safe + ')')();
        s.result = (Math.round(val * 1e10) / 1e10).toString();
        s.expr = s.result;
      } catch { s.result = '错误'; s.expr = ''; }
    } else if (key === '%') {
      s.expr = (parseFloat(s.expr || '0') / 100).toString();
    } else {
      s.expr += key;
    }
    display.textContent = s.expr || s.result || '0';
  },

  // —— 番茄钟 ——
  pomodoroTimer: null,
  pomodoroRemaining: 25 * 60,
  pomodoroPhase: 'work', // work / break
  pomodoroRunning: false,
  openPomodoro() {
    const phases = { work: 25 * 60, break: 5 * 60 };
    if (!this.pomodoroRemaining) this.pomodoroRemaining = phases.work;

    this.bodyEl.innerHTML = `
      <div class="pomodoro-display" id="pomo-display">
        <div class="pomodoro-time" id="pomo-time">25:00</div>
        <div class="pomodoro-phase" id="pomo-phase">专注时段</div>
        <div class="pomodoro-progress"><div class="pomodoro-progress-bar" id="pomo-bar"></div></div>
      </div>
      <div class="pomodoro-controls">
        <button class="btn primary" id="pomo-start">开始</button>
        <button class="btn" id="pomo-reset">重置</button>
        <button class="btn" id="pomo-switch">切换休息/专注</button>
      </div>
    `;

    const update = () => {
      const m = Math.floor(this.pomodoroRemaining / 60);
      const s = this.pomodoroRemaining % 60;
      document.getElementById('pomo-time').textContent = `${WFC.utils.pad2(m)}:${WFC.utils.pad2(s)}`;
      document.getElementById('pomo-phase').textContent = this.pomodoroPhase === 'work' ? '专注时段' : '休息时段';
      const total = phases[this.pomodoroPhase];
      const pct = ((total - this.pomodoroRemaining) / total) * 100;
      document.getElementById('pomo-bar').style.width = pct + '%';
      document.getElementById('pomo-display').classList.toggle('running', this.pomodoroRunning);
    };

    document.getElementById('pomo-start').addEventListener('click', () => {
      if (this.pomodoroRunning) {
        clearInterval(this.pomodoroTimer);
        this.pomodoroRunning = false;
        document.getElementById('pomo-start').textContent = '继续';
      } else {
        this.pomodoroRunning = true;
        document.getElementById('pomo-start').textContent = '暂停';
        this.pomodoroTimer = setInterval(() => {
          if (this.pomodoroRemaining > 0) {
            this.pomodoroRemaining--;
            update();
          } else {
            clearInterval(this.pomodoroTimer);
            this.pomodoroRunning = false;
            // 切换阶段
            this.pomodoroPhase = this.pomodoroPhase === 'work' ? 'break' : 'work';
            this.pomodoroRemaining = phases[this.pomodoroPhase];
            WFC.utils.toast(this.pomodoroPhase === 'work' ? '休息结束，开始专注' : '专注完成，休息一下');
            update();
            document.getElementById('pomo-start').textContent = '开始';
          }
        }, 1000);
      }
    });

    document.getElementById('pomo-reset').addEventListener('click', () => {
      clearInterval(this.pomodoroTimer);
      this.pomodoroRunning = false;
      this.pomodoroPhase = 'work';
      this.pomodoroRemaining = phases.work;
      document.getElementById('pomo-start').textContent = '开始';
      update();
    });

    document.getElementById('pomo-switch').addEventListener('click', () => {
      clearInterval(this.pomodoroTimer);
      this.pomodoroRunning = false;
      this.pomodoroPhase = this.pomodoroPhase === 'work' ? 'break' : 'work';
      this.pomodoroRemaining = phases[this.pomodoroPhase];
      document.getElementById('pomo-start').textContent = '开始';
      update();
    });

    update();
  },

  // —— 白噪音 ——
  openNoise() {
    const items = [
      { type: 'rain',   name: '雨声',   svg: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M6 14.5A4.5 4.5 0 0 1 6 5.5h.7C7.7 3.7 9.7 2.5 12 2.5c3 0 5.5 2.3 5.7 5.2 1.7.4 3 1.9 3 3.8a4 4 0 0 1-4 4H6m-1 4l3-3m5 3l3-3m-5 3l3-3"/></svg>' },
      { type: 'ocean', name: '海浪',   svg: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M2 18c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2v-3c-2 0-2 2-4 2s-2-2-4-2-2 2-4 2-2-2-4-2-2 2-4 2v3m14-7c-1.5-1.5-2.7-1.5-4 0-1.3-1.5-2.5-1.5-4 0-1.5-1.5-3-1.5-4 0V8c1-1 2.5-1 4 0 1.5-1 2.5-1 4 0 1.5-1 2.5-1 4 0 1.5-1 3-1 4 0v3M5 5c1-1 2.5-1 4 0 1.5-1 2.5-1 4 0 1.5-1 2.5-1 4 0 1.5-1 3-1 4 0V2H4v3z"/></svg>' },
      { type: 'wind',  name: '风声',   svg: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M4 9h11a3 3 0 1 0-3-3 1 1 0 0 0 2 0 1 1 0 1 1 1 1H4m0 4h14a3 3 0 1 0-3-3 1 1 0 0 0 2 0 1 1 0 1 1 1 1H4m0 2v2h8a1 1 0 1 1-1 1 1 1 0 0 0-2 0 3 3 0 1 0 3-3H4z"/></svg>' },
      { type: 'forest',name: '林间',   svg: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2L5 12h3l-3 5h4v5h6v-5h4l-3-5h3z"/></svg>' },
      { type: 'stop',  name: '停止',   svg: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M6 6h12v12H6z"/></svg>' }
    ];
    this.bodyEl.innerHTML = `<div class="noise-grid" id="noise-grid"></div>`;
    const grid = document.getElementById('noise-grid');
    items.forEach(it => {
      const el = WFC.utils.create('div', {
        cls: 'noise-item' + (this.noisePlaying === it.type ? ' playing' : ''),
        data: { type: it.type },
        html: `${it.svg}<div class="name">${it.name}</div>`
      });
      el.addEventListener('click', () => {
        if (it.type === 'stop') {
          WFC.utils.stopNoise();
          this.noisePlaying = null;
          grid.querySelectorAll('.noise-item').forEach(x => x.classList.remove('playing'));
          return;
        }
        if (this.noisePlaying === it.type) {
          WFC.utils.stopNoise();
          this.noisePlaying = null;
          el.classList.remove('playing');
        } else {
          WFC.utils.playNoise(it.type, 0.12);
          this.noisePlaying = it.type;
          grid.querySelectorAll('.noise-item').forEach(x => x.classList.remove('playing'));
          el.classList.add('playing');
        }
      });
      grid.appendChild(el);
    });
  },

  // —— 随机语录 ——
  openQuotes() {
    const idx = WFC.storage.getQuoteIdx();
    const nextIdx = (idx + 1) % WFC.QUOTES.length;
    WFC.storage.saveQuoteIdx(nextIdx);
    const q = WFC.QUOTES[nextIdx];
    this.bodyEl.innerHTML = `
      <div style="text-align:center;padding:24px 16px;">
        <svg viewBox="0 0 24 24" width="36" height="36" style="color:var(--c1);opacity:0.6;margin-bottom:12px;"><path fill="currentColor" d="M7.17 17q1.49 0 2.66-1.06t1.17-2.66q0-1.6-1.17-2.66T7.17 9.55q-.42 0-.85.12t-.74.29q.18-1.83 1.45-3.16T10.39 5V3q-2.97.51-4.68 2.79T4 11.07v2.21q0 1.6 1.17 2.66T7.17 17m9 0q1.49 0 2.66-1.06t1.17-2.66q0-1.6-1.17-2.66T16.17 9.55q-.42 0-.85.12t-.74.29q.18-1.83 1.45-3.16T19.39 5V3q-2.97.51-4.68 2.79T13 11.07v2.21q0 1.6 1.17 2.66T16.17 17"/></svg>
        <div style="font-family:var(--font-display);font-size:20px;line-height:1.6;color:var(--fg);margin-bottom:16px;">${WFC.utils.escape(q.text)}</div>
        <div style="font-size:13px;color:var(--fg-mute);">${WFC.utils.escape(q.author)}</div>
        <button class="btn primary" style="margin-top:24px;" id="next-quote">下一条</button>
      </div>
    `;
    document.getElementById('next-quote').addEventListener('click', () => this.openQuotes());
    // 同步刷新主界面语录卡
    WFC.tools.updateQuoteCard();
  },

  // 更新主界面语录卡
  updateQuoteCard() {
    const idx = WFC.storage.getQuoteIdx();
    const q = WFC.QUOTES[idx % WFC.QUOTES.length];
    const textEl = document.getElementById('quote-text');
    const authorEl = document.getElementById('quote-author');
    if (textEl) textEl.textContent = q.text;
    if (authorEl) authorEl.textContent = q.author;

    // 翻转背面：风力签
    const today = new Date();
    const seed = today.getDate() + today.getMonth() * 31;
    const windIdx = seed % WFC.WIND_LEVELS.length;
    const windNum = 20 + (seed * 7) % 80;
    const lv = WFC.WIND_LEVELS[windIdx];
    const numEl = document.getElementById('quote-back-num');
    const descEl = document.getElementById('quote-back-desc');
    const dateEl = document.getElementById('quote-back-date');
    if (numEl) numEl.textContent = windNum;
    if (descEl) descEl.textContent = `${lv.emoji} ${lv.desc}`;
    if (dateEl) dateEl.textContent = WFC.utils.formatDate(today);
  }
};
