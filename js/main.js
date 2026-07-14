/* ============================================
   main.js - 启动入口
   初始化所有模块
   ============================================ */

(function () {
  'use strict';

  // 等待 DOM 就绪
  function boot() {
    // 应用初始配置到 body
    const cfg = WFC.storage.getConfig();
    document.body.dataset.theme    = cfg.theme;
    document.body.dataset.fontsize = cfg.fontSize;
    document.body.dataset.layout   = cfg.layout;
    if (cfg.minimalMode) document.body.classList.add('minimal-mode');

    // 顺序初始化（无依赖顺序的模块）
    WFC.bg.init();          // 背景与粒子（先渲染避免闪烁）
    WFC.clock.init();      // 时钟
    WFC.search.init();     // 搜索
    WFC.bookmarks.init();  // 书签
    WFC.weather.init();    // 天气
    WFC.todo.init();       // 待办
    WFC.tools.init();      // 工具
    WFC.stats.init();      // 统计
    WFC.eggs.init();       // 彩蛋
    WFC.notification.init(); // 官方通知
    WFC.settings.init();   // 设置

    // 默认书签（首次访问时塞入示例）
    if (WFC.storage.getBookmarks().length === 0) {
      WFC.storage.saveBookmarks([
        { id: WFC.utils.uid('bm'), title: 'Google',  url: 'https://google.com',      icon: WFC.utils.favicon('https://google.com'),      group: '工作', order: 0 },
        { id: WFC.utils.uid('bm'), title: 'GitHub',  url: 'https://github.com',      icon: WFC.utils.favicon('https://github.com'),      group: '工作', order: 1 },
        { id: WFC.utils.uid('bm'), title: 'YouTube',  url: 'https://youtube.com',     icon: WFC.utils.favicon('https://youtube.com'),     group: '娱乐', order: 0 },
        { id: WFC.utils.uid('bm'), title: 'B站',      url: 'https://bilibili.com',    icon: WFC.utils.favicon('https://bilibili.com'),    group: '娱乐', order: 1 },
        { id: WFC.utils.uid('bm'), title: '知乎',     url: 'https://zhihu.com',       icon: WFC.utils.favicon('https://zhihu.com'),       group: '学习', order: 0 },
        { id: WFC.utils.uid('bm'), title: '豆瓣',     url: 'https://douban.com',      icon: WFC.utils.favicon('https://douban.com'),      group: '学习', order: 1 }
      ]);
      WFC.bookmarks.render();
    }

    // 默认待办（首次访问塞入示例）
    if (WFC.storage.getTodos().length === 0) {
      WFC.storage.saveTodos([
        { id: WFC.utils.uid('todo'), text: '欢迎使用「风力清新狂」展开今日待办',     category: 'today',    priority: 'high',   done: false, createdAt: Date.now() },
        { id: WFC.utils.uid('todo'), text: '点击右上齿轮自定义主题与壁纸',         category: 'today',    priority: 'medium', done: false, createdAt: Date.now() },
        { id: WFC.utils.uid('todo'), text: '按 Ctrl+K 聚焦搜索，按 M 极简，按 F 全屏', category: 'today',    priority: 'low',    done: false, createdAt: Date.now() },
        { id: WFC.utils.uid('todo'), text: '完成项目周报',                       category: 'work',     priority: 'high',   done: false, createdAt: Date.now() },
        { id: WFC.utils.uid('todo'), text: '本周读完一本书',                     category: 'personal', priority: 'low',    done: false, createdAt: Date.now() }
      ]);
      WFC.todo.render();
    }

    // 启动后刷新一次语录卡数据
    WFC.tools.updateQuoteCard();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
