/* ============================================
   settings.js - 设置面板交互
   ============================================ */

WFC.settings = {
  drawer: null,
  overlay: null,

  init() {
    this.drawer = document.getElementById('settings-drawer');
    this.overlay = document.getElementById('drawer-overlay');

    // 打开
    document.getElementById('settings-btn').addEventListener('click', () => this.open());
    document.getElementById('settings-close').addEventListener('click', () => this.close());
    this.overlay.addEventListener('click', () => this.close());

    // Ctrl+, 切换
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.key === ',') {
        e.preventDefault();
        this.drawer.classList.contains('show') ? this.close() : this.open();
      }
      if (e.key === 'Escape') this.close();
    });

    // 绑定各设置项
    this.bindTheme();
    this.bindSegments();
    this.bindBackground();
    this.bindParticles();
    this.bindComponents();
    this.bindSearch();
    this.bindNotification();
    this.bindGreetings();
    this.bindCustomCSS();
    this.bindConfigManage();

    // 渲染当前值
    this.renderValues();
  },

  open() {
    this.drawer.classList.add('show');
    this.overlay.classList.add('show');
    this.renderValues();
  },

  close() {
    this.drawer.classList.remove('show');
    this.overlay.classList.remove('show');
  },

  // 同步当前配置到 UI
  renderValues() {
    const cfg = WFC.storage.getConfig();

    // 主题
    document.querySelectorAll('.theme-swatch').forEach(s => {
      s.classList.toggle('active', s.dataset.theme === cfg.theme);
    });
    document.body.dataset.theme = cfg.theme;

    // 字体大小
    document.querySelectorAll('#fontsize-segment button').forEach(b => {
      b.classList.toggle('active', b.dataset.value === cfg.fontSize);
    });
    document.body.dataset.fontsize = cfg.fontSize;

    // 布局模式
    document.querySelectorAll('#layout-segment button').forEach(b => {
      b.classList.toggle('active', b.dataset.value === cfg.layout);
    });
    document.body.dataset.layout = cfg.layout;

    // 背景
    const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
    setVal('bg-blur', cfg.wallpaper.blur);
    setVal('bg-darken', cfg.wallpaper.darken);
    setVal('bg-interval', cfg.wallpaper.interval);
    setVal('bg-colortemp', cfg.colorTemp.enabled);
    document.getElementById('bg-blur-val').textContent = cfg.wallpaper.blur + 'px';
    document.getElementById('bg-darken-val').textContent = Math.round(cfg.wallpaper.darken * 100) + '%';
    document.getElementById('bg-interval-val').textContent = Math.round(cfg.wallpaper.interval / 60) + 'm';

    // 粒子
    setVal('particle-enabled', cfg.particles.enabled);
    setVal('particle-type', cfg.particles.type);
    setVal('particle-count', cfg.particles.count);
    document.getElementById('particle-count-val').textContent = cfg.particles.count;

    // 组件开关
    Object.entries(cfg.components).forEach(([k, v]) => {
      const el = document.getElementById('comp-' + k);
      if (el) el.checked = v;
    });

    // 搜索
    setVal('search-suggest', cfg.search.suggestions);
    setVal('kb-sound', cfg.search.keyboardSound);
    setVal('ripple', cfg.effects.ripple);
    setVal('parallax', cfg.effects.parallax);

    // 通知
    setVal('notify-enabled', cfg.notification.enabled);
    setVal('notify-interval', cfg.notification.interval);
    setVal('notify-url', cfg.notification.url);
    document.getElementById('notify-interval-val').textContent = Math.round(cfg.notification.interval / 60) + 'm';

    // 问候
    setVal('g-morning', cfg.greeting.morning);
    setVal('g-afternoon', cfg.greeting.afternoon);
    setVal('g-evening', cfg.greeting.evening);
    setVal('g-custom', cfg.greeting.custom);

    // 自定义 CSS
    setVal('custom-css', cfg.customCSS);
    this.applyCustomCSS();
  },

  // —— 主题 ——
  bindTheme() {
    document.querySelectorAll('.theme-swatch').forEach(s => {
      s.addEventListener('click', () => {
        const cfg = WFC.storage.getConfig();
        cfg.theme = s.dataset.theme;
        WFC.storage.saveConfig(cfg);
        document.body.dataset.theme = cfg.theme;
        document.querySelectorAll('.theme-swatch').forEach(x => x.classList.toggle('active', x === s));
      });
    });
  },

  // —— 字体 / 布局分段 ——
  bindSegments() {
    const bindSeg = (segId, key, datasetKey) => {
      document.getElementById(segId).addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        const cfg = WFC.storage.getConfig();
        cfg[key] = btn.dataset.value;
        WFC.storage.saveConfig(cfg);
        document.body.dataset[datasetKey] = btn.dataset.value;
        document.querySelectorAll('#' + segId + ' button').forEach(b => b.classList.toggle('active', b === btn));
      });
    };
    bindSeg('fontsize-segment', 'fontSize', 'fontsize');
    bindSeg('layout-segment',   'layout',   'layout');
  },

  // —— 背景 ——
  bindBackground() {
    const cfg = WFC.storage.getConfig();

    document.getElementById('bg-blur').addEventListener('input', (e) => {
      cfg.wallpaper.blur = +e.target.value;
      WFC.storage.saveConfig(cfg);
      document.getElementById('bg-blur-val').textContent = cfg.wallpaper.blur + 'px';
      document.getElementById('bg-blur').style.setProperty('--blur', cfg.wallpaper.blur + 'px');
      document.getElementById('bg-blur').style.backdropFilter = `blur(${cfg.wallpaper.blur}px)`;
      document.getElementById('bg-blur').style.webkitBackdropFilter = `blur(${cfg.wallpaper.blur}px)`;
    });

    document.getElementById('bg-darken').addEventListener('input', (e) => {
      cfg.wallpaper.darken = +e.target.value;
      WFC.storage.saveConfig(cfg);
      document.getElementById('bg-darken-val').textContent = Math.round(cfg.wallpaper.darken * 100) + '%';
      document.getElementById('bg-darken').style.background = `rgba(0,0,0,${cfg.wallpaper.darken})`;
    });

    document.getElementById('bg-interval').addEventListener('input', (e) => {
      cfg.wallpaper.interval = +e.target.value;
      WFC.storage.saveConfig(cfg);
      document.getElementById('bg-interval-val').textContent = Math.round(cfg.wallpaper.interval / 60) + 'm';
      WFC.bg.startRotation();
    });

    document.getElementById('bg-colortemp').addEventListener('change', (e) => {
      cfg.colorTemp.enabled = e.target.checked;
      WFC.storage.saveConfig(cfg);
      WFC.bg.updateColorTemp();
    });
  },

  // —— 粒子 ——
  bindParticles() {
    const cfg = WFC.storage.getConfig();

    document.getElementById('particle-enabled').addEventListener('change', (e) => {
      cfg.particles.enabled = e.target.checked;
      WFC.storage.saveConfig(cfg);
      if (cfg.particles.enabled) WFC.bg.initParticles();
      else WFC.bg.clearParticles();
    });

    document.getElementById('particle-type').addEventListener('change', (e) => {
      cfg.particles.type = e.target.value;
      WFC.storage.saveConfig(cfg);
      WFC.bg.initParticles();
    });

    document.getElementById('particle-count').addEventListener('input', (e) => {
      cfg.particles.count = +e.target.value;
      WFC.storage.saveConfig(cfg);
      document.getElementById('particle-count-val').textContent = cfg.particles.count;
      WFC.bg.initParticles();
    });
  },

  // —— 组件开关 ——
  bindComponents() {
    Object.keys(WFC.DEFAULT_CONFIG.components).forEach(key => {
      const el = document.getElementById('comp-' + key);
      if (!el) return;
      el.addEventListener('change', () => {
        const cfg = WFC.storage.getConfig();
        cfg.components[key] = el.checked;
        WFC.storage.saveConfig(cfg);
        this.applyComponentVisibility(key, el.checked);
      });
    });
    // 初始应用
    const cfg = WFC.storage.getConfig();
    Object.entries(cfg.components).forEach(([k, v]) => this.applyComponentVisibility(k, v));
  },

  applyComponentVisibility(key, visible) {
    const map = {
      clock:     '.hero',
      search:    '.search-wrap',
      bookmarks: '#bookmarks-section',
      weather:   '.weather-card',
      todo:      '.todo-card',
      stats:     '.stats-card',
      quotes:    '.quote-card',
      tools:     '#floating-tools'
    };
    const sel = map[key];
    if (sel) {
      const el = document.querySelector(sel);
      if (el) el.style.display = visible ? '' : 'none';
    }
  },

  // —— 搜索 / 效果 ——
  bindSearch() {
    const cfg = WFC.storage.getConfig();
    document.getElementById('search-suggest').addEventListener('change', (e) => {
      cfg.search.suggestions = e.target.checked;
      WFC.storage.saveConfig(cfg);
    });
    document.getElementById('kb-sound').addEventListener('change', (e) => {
      cfg.search.keyboardSound = e.target.checked;
      WFC.storage.saveConfig(cfg);
    });
    document.getElementById('ripple').addEventListener('change', (e) => {
      cfg.effects.ripple = e.target.checked;
      WFC.storage.saveConfig(cfg);
      // 即时生效
      if (cfg.effects.ripple) WFC.eggs.bindRipple();
      else WFC.eggs.unbindRipple();
    });
    document.getElementById('parallax').addEventListener('change', (e) => {
      cfg.effects.parallax = e.target.checked;
      WFC.storage.saveConfig(cfg);
      if (cfg.effects.parallax) WFC.eggs.bindParallax();
      else WFC.eggs.unbindParallax();
    });
  },

  // —— 通知设置 ——
  bindNotification() {
    const cfg = WFC.storage.getConfig();
    document.getElementById('notify-enabled').addEventListener('change', (e) => {
      cfg.notification.enabled = e.target.checked;
      WFC.storage.saveConfig(cfg);
      if (cfg.notification.enabled && !cfg.minimalMode) WFC.notification.restartPolling();
      else WFC.notification.destroy();
    });
    document.getElementById('notify-interval').addEventListener('input', (e) => {
      cfg.notification.interval = +e.target.value;
      WFC.storage.saveConfig(cfg);
      document.getElementById('notify-interval-val').textContent = Math.round(cfg.notification.interval / 60) + 'm';
      WFC.notification.restartPolling();
    });
    document.getElementById('notify-url').addEventListener('input', WFC.utils.debounce((e) => {
      cfg.notification.url = e.target.value.trim();
      WFC.storage.saveConfig(cfg);
    }, 400));
    document.getElementById('notify-test').addEventListener('click', () => {
      WFC.notification.fetch();
      WFC.utils.toast('已触发拉取');
    });
  },

  // —— 问候语 ——
  bindGreetings() {
    const cfg = WFC.storage.getConfig();
    ['morning', 'afternoon', 'evening', 'custom'].forEach(k => {
      const el = document.getElementById('g-' + k);
      el.addEventListener('input', WFC.utils.debounce(() => {
        cfg.greeting[k] = el.value;
        WFC.storage.saveConfig(cfg);
        WFC.clock.tick();
      }, 300));
    });
  },

  // —— 自定义 CSS ——
  bindCustomCSS() {
    const cfg = WFC.storage.getConfig();
    const ta = document.getElementById('custom-css');
    ta.addEventListener('input', WFC.utils.debounce(() => {
      cfg.customCSS = ta.value;
      WFC.storage.saveConfig(cfg);
      this.applyCustomCSS();
    }, 300));
  },

  applyCustomCSS() {
    const cfg = WFC.storage.getConfig();
    const el = document.getElementById('custom-css-inject');
    if (el) el.textContent = cfg.customCSS || '';
  },

  // —— 配置管理：导入 / 导出 / 重置 ——
  bindConfigManage() {
    document.getElementById('export-btn').addEventListener('click', () => {
      const data = WFC.storage.exportAll();
      const json = JSON.stringify(data, null, 2);
      const date = WFC.utils.formatDateShort(new Date());
      WFC.utils.download(`wfc-config-${date}.json`, json);
      WFC.utils.toast('配置已导出');
    });

    document.getElementById('import-btn').addEventListener('click', () => {
      document.getElementById('import-file').click();
    });
    document.getElementById('import-file').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const obj = JSON.parse(reader.result);
          WFC.storage.importAll(obj);
          WFC.utils.toast('配置已导入，刷新页面生效');
          setTimeout(() => location.reload(), 1000);
        } catch (err) {
          WFC.utils.toast('导入失败：文件格式错误');
        }
      };
      reader.readAsText(file);
    });

    document.getElementById('reset-btn').addEventListener('click', () => {
      if (!confirm('确定重置所有设置？这将清除书签、待办、签到等所有数据。')) return;
      WFC.storage.resetAll();
      WFC.utils.toast('已重置，2 秒后刷新');
      setTimeout(() => location.reload(), 2000);
    });
  }
};
