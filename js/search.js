/* ============================================
   search.js - 搜索栏 / 引擎切换 / 联想
   ============================================ */

WFC.search = {
  input: null,
  clearBtn: null,
  suggestList: null,
  activeIdx: -1,
  debounceTimer: null,

  init() {
    this.input      = document.getElementById('search-input');
    this.clearBtn   = document.getElementById('search-clear');
    this.suggestList = document.getElementById('suggest-list');

    // 应用保存的搜索引擎
    const cfg = WFC.storage.getConfig();
    this.setEngine(cfg.search.engine);

    // 引擎切换
    document.querySelectorAll('.engine-chip').forEach(chip => {
      chip.addEventListener('click', () => this.setEngine(chip.dataset.engine));
    });

    // 输入事件
    this.input.addEventListener('input', () => this.onInput());
    this.input.addEventListener('keydown', (e) => this.onKeydown(e));
    this.input.addEventListener('focus', () => {
      if (this.suggestList.children.length) this.suggestList.classList.add('show');
    });
    this.input.addEventListener('blur', () => {
      // 延迟以允许点击建议项
      setTimeout(() => this.suggestList.classList.remove('show'), 200);
    });

    this.clearBtn.addEventListener('click', () => {
      this.input.value = '';
      this.clearBtn.style.display = 'none';
      this.input.focus();
      this.clearSuggest();
    });

    // Ctrl+K 聚焦
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        this.input.focus();
        this.input.select();
      }
    });
  },

  // 切换搜索引擎
  setEngine(engine) {
    if (!WFC.ENGINES[engine]) return;
    const cfg = WFC.storage.getConfig();
    cfg.search.engine = engine;
    WFC.storage.saveConfig(cfg);

    document.querySelectorAll('.engine-chip').forEach(c => {
      c.classList.toggle('active', c.dataset.engine === engine);
    });
  },

  onInput() {
    const v = this.input.value;
    this.clearBtn.style.display = v ? 'flex' : 'none';

    const cfg = WFC.storage.getConfig();

    // 键盘音效
    if (cfg.search.keyboardSound && v) WFC.utils.playKeySound();

    // 联想
    if (!cfg.search.suggestions || !v.trim()) {
      this.clearSuggest();
      return;
    }

    clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => this.fetchSuggest(v), 180);
  },

  // 调用 Google Suggest（JSONP 备选）
  // 为规避跨域，使用 DuckDuckGo AutoComplete API + Google 备选
  async fetchSuggest(q) {
    const query = q.trim();
    if (!query) return this.clearSuggest();

    // 1. 尝试 DuckDuckGo 自动补全（CORS 友好）
    try {
      const url = `https://duckduckgo.com/ac/?q=${encodeURIComponent(query)}&type=list`;
      const resp = await fetch(url);
      if (resp.ok) {
        const data = await resp.json();
        const phrases = (data[1] || []).slice(0, 8);
        if (phrases.length) {
          this.renderSuggest(phrases);
          return;
        }
      }
    } catch {}

    // 2. 备选：本地常用词联想（基于输入字符延展）
    const fallback = this.localSuggest(query);
    if (fallback.length) this.renderSuggest(fallback);
    else this.clearSuggest();
  },

  // 本地兜底联想
  localSuggest(q) {
    // 根据用户输入拓展常见搜索模式
    const candidates = [
      `${q} 是什么`,
      `${q} 教程`,
      `${q} 下载`,
      `${q} 官网`,
      `${q} 百科`
    ];
    return candidates.slice(0, 5);
  },

  renderSuggest(phrases) {
    this.suggestList.innerHTML = '';
    this.activeIdx = -1;
    phrases.forEach((p, i) => {
      const li = WFC.utils.create('li', {
        cls: 'suggest-item',
        html: `<svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg><span>${WFC.utils.escape(p)}</span>`
      });
      li.addEventListener('click', () => {
        this.input.value = p;
        this.clearSuggest();
        this.doSearch();
      });
      this.suggestList.appendChild(li);
    });
    this.suggestList.classList.add('show');
  },

  clearSuggest() {
    this.suggestList.innerHTML = '';
    this.suggestList.classList.remove('show');
    this.activeIdx = -1;
  },

  onKeydown(e) {
    const items = this.suggestList.querySelectorAll('.suggest-item');
    if (e.key === 'Enter') {
      e.preventDefault();
      this.doSearch();
    } else if (e.key === 'ArrowDown' && items.length) {
      e.preventDefault();
      this.activeIdx = Math.min(this.activeIdx + 1, items.length - 1);
      this.highlight();
    } else if (e.key === 'ArrowUp' && items.length) {
      e.preventDefault();
      this.activeIdx = Math.max(this.activeIdx - 1, -1);
      this.highlight();
    } else if (e.key === 'Escape') {
      this.clearSuggest();
    }
  },

  highlight() {
    const items = this.suggestList.querySelectorAll('.suggest-item');
    items.forEach((it, i) => it.classList.toggle('active', i === this.activeIdx));
    if (this.activeIdx >= 0 && items[this.activeIdx]) {
      this.input.value = items[this.activeIdx].querySelector('span').textContent;
    }
  },

  doSearch() {
    const q = this.input.value.trim();
    if (!q) return;
    const cfg = WFC.storage.getConfig();
    const url = WFC.ENGINES[cfg.search.engine] + encodeURIComponent(q);
    window.location.href = url;
  }
};
