/* ============================================
   bookmarks.js - 书签管理 / 拖拽 / 分组 / 导入
   ============================================ */

WFC.bookmarks = {
  grid: null,
  tabs: null,
  modal: null,
  editingId: null,
  currentGroup: 'all',

  init() {
    this.grid  = document.getElementById('bookmarks-grid');
    this.tabs  = document.getElementById('bookmarks-tabs');
    this.modal = document.getElementById('bookmark-modal');

    // 添加书签
    document.getElementById('add-bookmark-btn').addEventListener('click', () => this.openModal());
    document.getElementById('import-bookmarks-btn').addEventListener('click', () => this.importBrowserBookmarks());
    document.getElementById('bm-save').addEventListener('click', () => this.saveFromModal());

    // 关闭弹层
    this.modal.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => this.closeModal()));
    this.modal.addEventListener('click', (e) => { if (e.target === this.modal) this.closeModal(); });

    // 分组切换
    this.tabs.querySelectorAll('.tab').forEach(t => {
      t.addEventListener('click', () => this.switchGroup(t.dataset.group));
    });

    // 渲染
    this.render();
  },

  // 渲染书签
  render() {
    const list = WFC.storage.getBookmarks();
    const filtered = this.currentGroup === 'all'
      ? list
      : list.filter(b => b.group === this.currentGroup);

    // 排序：order 字段
    filtered.sort((a, b) => (a.order || 0) - (b.order || 0));

    this.grid.innerHTML = '';

    if (filtered.length === 0) {
      const empty = WFC.utils.create('div', {
        cls: 'bookmark-empty',
        html: `<div style="grid-column:1/-1;text-align:center;padding:32px 16px;color:var(--fg-mute);font-size:13px;">暂无书签 · 点击右上 + 添加</div>`
      });
      this.grid.appendChild(empty);
      return;
    }

    filtered.forEach((bm, i) => {
      const el = this.createItem(bm, i);
      this.grid.appendChild(el);
    });
  },

  createItem(bm, idx) {
    const u = WFC.utils;
    const firstChar = u.escape(bm.title.charAt(0) || '?');
    const el = u.create('div', {
      cls: 'bookmark-item',
      data: { id: bm.id, group: bm.group, idx: String(idx) },
      attrs: { draggable: 'true', title: bm.title },
      html: `
        <div class="bookmark-icon"></div>
        <div class="bookmark-name">${u.escape(bm.title)}</div>
        <div class="bookmark-actions">
          <button class="bm-action" data-act="edit" title="编辑">✎</button>
          <button class="bm-action" data-act="del" title="删除">×</button>
        </div>`
    });

    // 安全地填充图标：onerror 改用 addEventListener
    const iconBox = el.querySelector('.bookmark-icon');
    if (bm.icon) {
      const img = u.create('img', { attrs: { src: bm.icon, alt: '' } });
      img.addEventListener('error', () => {
        iconBox.textContent = firstChar;
      });
      iconBox.appendChild(img);
    } else {
      iconBox.textContent = firstChar;
    }

    // 点击打开
    el.addEventListener('click', (e) => {
      if (e.target.closest('.bm-action')) return;
      window.open(bm.url, '_blank', 'noopener');
    });

    // 编辑/删除
    el.querySelectorAll('.bm-action').forEach(b => {
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        if (b.dataset.act === 'edit') this.openModal(bm.id);
        else this.delete(bm.id);
      });
    });

    // 拖拽
    el.addEventListener('dragstart', (e) => {
      el.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', bm.id);
    });
    el.addEventListener('dragend', () => el.classList.remove('dragging'));
    el.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      el.classList.add('drag-over');
    });
    el.addEventListener('dragleave', () => el.classList.remove('drag-over'));
    el.addEventListener('drop', (e) => {
      e.preventDefault();
      el.classList.remove('drag-over');
      const dragId = e.dataTransfer.getData('text/plain');
      this.reorder(dragId, bm.id);
    });

    return el;
  },

  // 重新排序：把 srcId 移到 targetId 之前
  reorder(srcId, targetId) {
    if (srcId === targetId) return;
    const list = WFC.storage.getBookmarks();
    const src = list.find(b => b.id === srcId);
    if (!src) return;
    // 过滤出当前组（仅当前组内重排）
    const inGroup = this.currentGroup === 'all'
      ? list
      : list.filter(b => b.group === this.currentGroup);
    const others = this.currentGroup === 'all'
      ? []
      : list.filter(b => b.group !== this.currentGroup);

    const newOrder = inGroup.filter(b => b.id !== srcId);
    const targetIdx = newOrder.findIndex(b => b.id === targetId);
    if (targetIdx < 0) return;
    newOrder.splice(targetIdx, 0, src);

    // 重新分配 order
    newOrder.forEach((b, i) => b.order = i);

    const merged = [...others, ...newOrder];
    WFC.storage.saveBookmarks(merged);
    this.render();
  },

  // 打开弹层（新建或编辑）
  openModal(id = null) {
    this.editingId = id;
    document.getElementById('bm-modal-title').textContent = id ? '编辑书签' : '添加书签';
    const bm = id ? WFC.storage.getBookmarks().find(b => b.id === id) : null;
    document.getElementById('bm-title').value = bm ? bm.title : '';
    document.getElementById('bm-url').value   = bm ? bm.url : '';
    document.getElementById('bm-icon').value  = bm ? (bm.icon || '') : '';
    document.getElementById('bm-group').value = bm ? bm.group : (this.currentGroup === 'all' ? '工作' : this.currentGroup);

    this.modal.classList.add('show');
    setTimeout(() => document.getElementById('bm-title').focus(), 100);
  },

  closeModal() {
    this.modal.classList.remove('show');
    this.editingId = null;
  },

  saveFromModal() {
    const title = document.getElementById('bm-title').value.trim();
    const url    = WFC.utils.normalizeUrl(document.getElementById('bm-url').value.trim());
    const icon   = document.getElementById('bm-icon').value.trim();
    const group  = document.getElementById('bm-group').value;

    if (!title) { WFC.utils.toast('请填写名称'); return; }
    if (!WFC.utils.isValidUrl(url)) { WFC.utils.toast('网址格式不正确'); return; }

    const list = WFC.storage.getBookmarks();
    const finalIcon = icon || WFC.utils.favicon(url);

    if (this.editingId) {
      const bm = list.find(b => b.id === this.editingId);
      if (bm) Object.assign(bm, { title, url, icon: finalIcon, group });
    } else {
      const maxOrder = list.filter(b => b.group === group).reduce((m, b) => Math.max(m, b.order || 0), -1);
      list.push({
        id: WFC.utils.uid('bm'),
        title, url, icon: finalIcon, group,
        order: maxOrder + 1
      });
    }
    WFC.storage.saveBookmarks(list);
    this.closeModal();
    this.render();
    WFC.utils.toast('书签已保存');
  },

  delete(id) {
    if (!confirm('确定删除该书签？')) return;
    const list = WFC.storage.getBookmarks().filter(b => b.id !== id);
    WFC.storage.saveBookmarks(list);
    this.render();
    WFC.utils.toast('已删除');
  },

  switchGroup(group) {
    this.currentGroup = group;
    this.tabs.querySelectorAll('.tab').forEach(t => {
      t.classList.toggle('active', t.dataset.group === group);
    });
    this.render();
  },

  // 从浏览器书签 API 导入
  async importBrowserBookmarks() {
    if (!chrome || !chrome.bookmarks) {
      WFC.utils.toast('当前环境不支持书签导入');
      return;
    }
    try {
      const tree = await chrome.bookmarks.getTree();
      const imported = [];
      const walk = (nodes, group = '工作') => {
        nodes.forEach(n => {
          if (n.url) {
            imported.push({
              id: WFC.utils.uid('bm'),
              title: (n.title || n.url).slice(0, 30),
              url: n.url,
              icon: WFC.utils.favicon(n.url),
              group,
              order: imported.length
            });
          } else if (n.children) {
            // 文件夹 → 分组
            const g = ['工作','娱乐','学习'].includes(n.title) ? n.title : '工作';
            walk(n.children, g);
          }
        });
      };
      walk(tree);
      // 限制最多 50 条
      const finalList = imported.slice(0, 50);
      const existing = WFC.storage.getBookmarks();
      // 去重：按 URL
      const existUrls = new Set(existing.map(b => b.url));
      const merged = [...existing, ...finalList.filter(b => !existUrls.has(b.url))];
      WFC.storage.saveBookmarks(merged);
      this.render();
      WFC.utils.toast(`已导入 ${finalList.length} 条书签`);
    } catch (e) {
      WFC.utils.toast('导入失败：' + e.message);
    }
  }
};
