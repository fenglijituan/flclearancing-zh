/* ============================================
   background-effect.js - 壁纸轮播 / 粒子 / 色温
   注意：与 background.js（service worker）区分
   ============================================ */

WFC.bg = {
  imgEl: null,
  blurEl: null,
  darkenEl: null,
  colorTempEl: null,
  canvas: null,
  ctx: null,
  particles: [],
  rotationTimer: null,
  colorTempTimer: null,
  currentWallIdx: 0,
  rafId: null,

  init() {
    this.imgEl        = document.getElementById('bg-img');
    this.blurEl       = document.getElementById('bg-blur');
    this.darkenEl     = document.getElementById('bg-darken');
    this.colorTempEl  = document.getElementById('bg-color-temp');
    this.canvas       = document.getElementById('particles');
    this.ctx          = this.canvas.getContext('2d');

    this.resizeCanvas();
    window.addEventListener('resize', WFC.utils.debounce(() => this.resizeCanvas(), 200));

    this.applyConfig();
    // 壁纸立即开始加载（异步不阻塞）
    this.nextWallpaper();
    this.updateColorTemp();
    this.startRotation();
    this.startColorTempCheck();

    // 粒子动画延迟到首屏文字渲染后再启动（避免抢占主线程）
    const cfg = WFC.storage.getConfig();
    if (cfg.particles.enabled) {
      requestAnimationFrame(() => setTimeout(() => this.initParticles(), 300));
    }
  },

  applyConfig() {
    const cfg = WFC.storage.getConfig();
    this.blurEl.style.setProperty('--blur', cfg.wallpaper.blur + 'px');
    this.darkenEl.style.setProperty('--darken', cfg.wallpaper.darken);
    // 粒子初始化由 init() 延迟调度，这里不重复
  },

  resizeCanvas() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  },

  // 切换壁纸（双缓冲淡入）
  // 优化：1) 使用 sessionStorage 缓存上一张 URL，二次打开秒出 2) 降低分辨率 3) 取消 onerror 链
  nextWallpaper() {
    const cfg = WFC.storage.getConfig();
    const seeds = WFC.WALLPAPER_SEEDS;
    if (!seeds.length) return;
    this.currentWallIdx = (cfg.wallpaper.currentIdx || 0) % seeds.length;
    const seed = seeds[this.currentWallIdx];

    // 检查 session 缓存（同一会话内重复打开直接显示，避免重复下载）
    const cacheKey = 'wfc_bg_cache_' + seed.id;
    try {
      const cached = sessionStorage.getItem(cacheKey);
      if (cached) {
        this.imgEl.style.backgroundImage = `url("${cached}")`;
        this.imgEl.classList.add('show');
      }
    } catch {}

    // 后台预加载新图，加载完成后淡入替换
    // 降低分辨率到 1600x900（仍高清，下载快约 40%）
    const url = `https://picsum.photos/id/${seed.id}/1600/900`;
    const img = new Image();
    img.onload = () => {
      this.imgEl.style.backgroundImage = `url("${url}")`;
      this.imgEl.classList.add('show');
      // 写入缓存
      try { sessionStorage.setItem(cacheKey, url); } catch {}
    };
    img.onerror = () => {
      // 失败：保持渐变兜底，不影响使用
      console.warn('壁纸加载失败，使用渐变兜底');
    };
    img.src = url;

    // 更新索引
    cfg.wallpaper.currentIdx = (this.currentWallIdx + 1) % seeds.length;
    WFC.storage.saveConfig(cfg);
  },

  startRotation() {
    const cfg = WFC.storage.getConfig();
    clearInterval(this.rotationTimer);
    const interval = (cfg.wallpaper.interval || 300) * 1000;
    this.rotationTimer = setInterval(() => this.nextWallpaper(), interval);
  },

  // 色温叠加
  updateColorTemp() {
    const cfg = WFC.storage.getConfig();
    if (!cfg.colorTemp.enabled) {
      this.colorTempEl.style.background = 'transparent';
      return;
    }
    const h = new Date().getHours();
    let color = 'transparent';
    if (h >= 5 && h < 8) {
      // 清晨：暖橙
      color = 'linear-gradient(180deg, rgba(255,183,77,0.20), rgba(255,140,90,0.10) 60%, transparent)';
    } else if (h >= 8 && h < 17) {
      // 白天：清爽
      color = 'linear-gradient(180deg, rgba(135,206,235,0.10), rgba(255,255,255,0.05) 50%, transparent)';
    } else if (h >= 17 && h < 20) {
      // 黄昏：橙红
      color = 'linear-gradient(180deg, rgba(255,107,107,0.25), rgba(255,160,90,0.15) 60%, transparent)';
    } else {
      // 夜晚：深蓝
      color = 'linear-gradient(180deg, rgba(10,15,40,0.40), rgba(0,0,30,0.30) 60%, rgba(0,0,20,0.50))';
    }
    this.colorTempEl.style.background = color;
  },

  startColorTempCheck() {
    // 每分钟检查一次色温（按小时切换时即可）
    clearInterval(this.colorTempTimer);
    this.colorTempTimer = setInterval(() => this.updateColorTemp(), 60000);
  },

  // —— 粒子 ——
  initParticles() {
    const cfg = WFC.storage.getConfig();
    this.particles = [];
    const count = cfg.particles.count || 30;
    const type = cfg.particles.type || 'leaves';
    for (let i = 0; i < count; i++) this.particles.push(this.makeParticle(type));
    cancelAnimationFrame(this.rafId);
    this.animate();
  },

  clearParticles() {
    this.particles = [];
    cancelAnimationFrame(this.rafId);
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  },

  makeParticle(type) {
    const w = this.canvas.width, h = this.canvas.height;
    return {
      type,
      x: Math.random() * w,
      y: Math.random() * -h,
      size: 6 + Math.random() * 10,
      speedY: 0.5 + Math.random() * 1.5,
      speedX: -0.5 + Math.random() * 1,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: -0.02 + Math.random() * 0.04,
      opacity: 0.5 + Math.random() * 0.5,
      hue: this.particleHue(type)
    };
  },

  particleHue(type) {
    switch (type) {
      case 'leaves':  return WFC.utils.pick(['#52B788', '#95D5B2', '#FFB74D', '#D4A574']);
      case 'snow':    return '#ffffff';
      case 'petals':  return WFC.utils.pick(['#FF8FA3', '#FFC8DD', '#F4A6CD']);
      case 'bubbles': return WFC.utils.pick(['#5BC0EB', '#80FFB7', '#B39DDB']);
      default: return '#ffffff';
    }
  },

  animate() {
    const ctx = this.ctx;
    const w = this.canvas.width, h = this.canvas.height;
    ctx.clearRect(0, 0, w, h);

    this.particles.forEach(p => {
      p.x += p.speedX + Math.sin(p.y * 0.01) * 0.5;
      p.y += p.speedY;
      p.rotation += p.rotSpeed;
      if (p.y > h + 20) { p.y = -20; p.x = Math.random() * w; }
      if (p.x < -20)    p.x = w + 20;
      if (p.x > w + 20) p.x = -20;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalAlpha = p.opacity;
      this.drawParticle(ctx, p);
      ctx.restore();
    });
    ctx.globalAlpha = 1;
    this.rafId = requestAnimationFrame(() => this.animate());
  },

  drawParticle(ctx, p) {
    ctx.fillStyle = p.hue;
    switch (p.type) {
      case 'leaves':
        // 椭圆叶子
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.2)';
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(-p.size, 0); ctx.lineTo(p.size, 0);
        ctx.stroke();
        break;
      case 'snow':
        // 六角雪花
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.4, 0, Math.PI * 2);
        ctx.fill();
        for (let i = 0; i < 6; i++) {
          ctx.save();
          ctx.rotate(i * Math.PI / 3);
          ctx.fillRect(-0.5, -p.size * 0.8, 1, p.size * 1.6);
          ctx.restore();
        }
        break;
      case 'petals':
        // 五瓣花
        for (let i = 0; i < 5; i++) {
          ctx.save();
          ctx.rotate(i * (Math.PI * 2 / 5));
          ctx.beginPath();
          ctx.ellipse(0, -p.size * 0.6, p.size * 0.5, p.size * 0.9, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = '#FFD93D';
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.25, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'bubbles':
        // 气泡
        ctx.strokeStyle = p.hue;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = p.hue + '40';
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.beginPath();
        ctx.arc(-p.size * 0.3, -p.size * 0.3, p.size * 0.2, 0, Math.PI * 2);
        ctx.fill();
        break;
    }
  }
};
