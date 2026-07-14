/* ============================================
   weather.js - 天气 / 3天预报 / 城市切换
   使用 Open-Meteo 免费 API（无需 Key）
   ============================================ */

WFC.weather = {
  apiKey: null, // Open-Meteo 无需 Key
  iconEl: null,
  tempEl: null,
  descEl: null,
  windEl: null,
  windTextEl: null,
  cityInput: null,
  cityNameEl: null,
  forecastEl: null,
  refreshBtn: null,

  init() {
    this.iconEl     = document.getElementById('weather-icon');
    this.tempEl     = document.getElementById('weather-temp');
    this.descEl     = document.getElementById('weather-desc');
    this.windTextEl = document.getElementById('weather-wind-text');
    this.cityInput  = document.getElementById('weather-city-input');
    this.cityNameEl = document.getElementById('weather-city-name');
    this.forecastEl = document.getElementById('weather-forecast');
    this.refreshBtn = document.getElementById('weather-refresh');

    this.cityInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const v = this.cityInput.value.trim();
        if (v) this.searchCity(v);
      }
    });
    this.refreshBtn.addEventListener('click', () => this.load());

    this.load();
  },

  async load() {
    const cfg = WFC.storage.getConfig();
    // 显示城市名
    this.cityNameEl.textContent = cfg.weather.lastCity || '定位中';

    let lat = cfg.weather.lastLat;
    let lon = cfg.weather.lastLon;
    let cityName = cfg.weather.lastCity;

    // 自动定位
    if (cfg.weather.city === 'auto' && (!lat || !lon)) {
      try {
        const pos = await this.getPosition();
        lat = pos.coords.latitude;
        lon = pos.coords.longitude;
      } catch {
        // 兜底：北京
        lat = 39.9042; lon = 116.4074; cityName = '北京';
      }
    } else if (cfg.weather.city !== 'auto') {
      // 手动设置的城市
      const geo = await this.geocode(cfg.weather.city);
      if (geo) { lat = geo.latitude; lon = geo.longitude; cityName = cfg.weather.city; }
    }

    if (!lat || !lon) {
      lat = 39.9042; lon = 116.4074; cityName = '北京';
    }

    // 保存到配置
    cfg.weather.lastLat = lat;
    cfg.weather.lastLon = lon;
    if (cityName) cfg.weather.lastCity = cityName;
    WFC.storage.saveConfig(cfg);

    this.cityNameEl.textContent = cityName || '当前位置';

    await this.fetchWeather(lat, lon);
  },

  getPosition() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) return reject(new Error('no geolocation'));
      navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 });
    });
  },

  async geocode(cityName) {
    try {
      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=zh`;
      const resp = await fetch(url);
      const data = await resp.json();
      if (data.results && data.results[0]) {
        const r = data.results[0];
        return { latitude: r.latitude, longitude: r.longitude, name: r.name };
      }
    } catch (e) { /* ignore */ }
    return null;
  },

  async searchCity(name) {
    const geo = await this.geocode(name);
    if (!geo) {
      WFC.utils.toast('未找到该城市');
      return;
    }
    const cfg = WFC.storage.getConfig();
    cfg.weather.city = name;
    cfg.weather.lastLat = geo.latitude;
    cfg.weather.lastLon = geo.longitude;
    cfg.weather.lastCity = name;
    WFC.storage.saveConfig(cfg);
    this.cityNameEl.textContent = name;
    this.cityInput.value = '';
    await this.fetchWeather(geo.latitude, geo.longitude);
    WFC.utils.toast(`已切换至 ${name}`);
  },

  async fetchWeather(lat, lon) {
    this.tempEl.textContent = '—°';
    this.descEl.innerHTML = '<span class="loading-dots">加载中</span>';
    this.windTextEl.textContent = '风力 —';

    try {
      // 当前天气 + 3 天预报
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
                  `&current=temperature_2m,weather_code,wind_speed_10m,wind_direction_10m,relative_humidity_2m,apparent_temperature` +
                  `&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=3&timezone=auto`;
      const resp = await fetch(url);
      const data = await resp.json();

      const cur = data.current;
      const daily = data.daily;

      // 当前
      const code = cur.weather_code;
      const wmo = WFC.WEATHER_CODES[code] || { desc: '未知', icon: 'cloud' };

      this.iconEl.innerHTML = WFC.utils.weatherSvg(wmo.icon);
      this.tempEl.textContent = `${Math.round(cur.temperature_2m)}°`;
      this.descEl.textContent = wmo.desc;

      // 风力：m/s → 等级 + 描述
      const windMs = cur.wind_speed_10m / 3.6; // km/h 转 m/s
      const windLevel = this.beaufort(windMs);
      this.windTextEl.textContent = `${windMs.toFixed(1)} m/s · ${windLevel.text}`;

      // 风格化"风力"显示在天气卡中（同时同步到统计卡）
      WFC.stats && WFC.stats.setRealWind(windMs);

      // 3 天预报
      this.forecastEl.innerHTML = '';
      const days = daily.time;
      const codes = daily.weather_code;
      const maxT = daily.temperature_2m_max;
      const minT = daily.temperature_2m_min;
      const today = new Date();
      for (let i = 0; i < 3; i++) {
        const d = new Date(days[i]);
        const label = i === 0 ? '今天' : i === 1 ? '明天' : '后天';
        const wmo = WFC.WEATHER_CODES[codes[i]] || { desc: '—', icon: 'cloud' };
        const dayEl = WFC.utils.create('div', { cls: 'forecast-day' });
        dayEl.innerHTML = `
          <div class="day">${label}</div>
          ${WFC.utils.weatherSvg(wmo.icon)}
          <div class="temp">${Math.round(maxT[i])}° / ${Math.round(minT[i])}°</div>
        `;
        this.forecastEl.appendChild(dayEl);
      }
    } catch (e) {
      this.descEl.textContent = '加载失败';
      WFC.utils.toast('天气获取失败：' + e.message);
    }
  },

  // 蒲福风级
  beaufort(ms) {
    const levels = [
      { max: 0.3,  text: '无风',   level: 0 },
      { max: 1.5,  text: '软风',   level: 1 },
      { max: 3.3,  text: '轻风',   level: 2 },
      { max: 5.4,  text: '微风',   level: 3 },
      { max: 7.9,  text: '和风',   level: 4 },
      { max: 10.7, text: '清风',   level: 5 },
      { max: 13.8, text: '强风',   level: 6 },
      { max: 17.1, text: '疾风',   level: 7 },
      { max: 20.7, text: '大风',   level: 8 },
      { max: 24.4, text: '烈风',   level: 9 },
      { max: 999,  text: '狂风',   level: 10 }
    ];
    return levels.find(l => ms < l.max) || levels[levels.length - 1];
  }
};
