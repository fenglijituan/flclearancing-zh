/* ============================================
   todo.js - 待办事项 / 分类 / 优先级
   ============================================ */

WFC.todo = {
  input: null,
  prioritySel: null,
  list: null,
  addBtn: null,
  countEl: null,
  clearDoneBtn: null,
  tabsEl: null,
  currentCat: 'today',

  init() {
    this.input       = document.getElementById('todo-input');
    this.prioritySel = document.getElementById('todo-priority');
    this.list        = document.getElementById('todo-list');
    this.addBtn      = document.getElementById('todo-add-btn');
    this.countEl     = document.getElementById('todo-count');
    this.clearDoneBtn = document.getElementById('todo-clear-done');
    this.tabsEl      = document.querySelector('.todo-tabs');

    this.addBtn.addEventListener('click', () => this.add());
    this.input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this.add();
    });
    this.clearDoneBtn.addEventListener('click', () => this.clearDone());

    // 分类切换
    this.tabsEl.querySelectorAll('.tab').forEach(t => {
      t.addEventListener('click', () => {
        this.currentCat = t.dataset.cat;
        this.tabsEl.querySelectorAll('.tab').forEach(x => x.classList.toggle('active', x === t));
        this.render();
      });
    });

    this.render();
  },

  add() {
    const text = this.input.value.trim();
    if (!text) return;
    const priority = this.prioritySel.value;
    const list = WFC.storage.getTodos();
    list.unshift({
      id: WFC.utils.uid('todo'),
      text,
      category: this.currentCat,
      priority,
      done: false,
      createdAt: Date.now()
    });
    WFC.storage.saveTodos(list);
    this.input.value = '';
    this.render();
  },

  toggle(id) {
    const list = WFC.storage.getTodos();
    const t = list.find(x => x.id === id);
    if (!t) return;
    t.done = !t.done;
    WFC.storage.saveTodos(list);

    // 完成则统计 +1
    if (t.done) {
      const stats = WFC.storage.getStats();
      stats.todosCompleted = (stats.todosCompleted || 0) + 1;
      WFC.storage.saveStats(stats);
      WFC.stats && WFC.stats.render();
    } else {
      const stats = WFC.storage.getStats();
      stats.todosCompleted = Math.max(0, (stats.todosCompleted || 0) - 1);
      WFC.storage.saveStats(stats);
      WFC.stats && WFC.stats.render();
    }
    this.render();
  },

  delete(id) {
    const list = WFC.storage.getTodos().filter(x => x.id !== id);
    WFC.storage.saveTodos(list);
    this.render();
  },

  clearDone() {
    let list = WFC.storage.getTodos();
    const before = list.length;
    list = list.filter(x => !x.done);
    WFC.storage.saveTodos(list);
    this.render();
    if (before !== list.length) WFC.utils.toast(`已清除 ${before - list.length} 项`);
  },

  render() {
    const list = WFC.storage.getTodos();
    const filtered = list.filter(t => t.category === this.currentCat);
    this.list.innerHTML = '';

    if (filtered.length === 0) {
      this.list.innerHTML = `<li style="text-align:center;color:var(--fg-mute);font-size:12px;padding:20px 0;">暂无待办，输入并回车添加</li>`;
    } else {
      filtered.forEach(t => {
        const li = WFC.utils.create('li', {
          cls: `todo-item ${t.done ? 'done' : ''}`,
          data: { priority: t.priority, id: t.id }
        });
        li.innerHTML = `
          <div class="todo-check ${t.done ? 'done' : ''}"></div>
          <div class="todo-text">${WFC.utils.escape(t.text)}</div>
          <button class="todo-del" title="删除">×</button>
        `;
        li.querySelector('.todo-check').addEventListener('click', () => this.toggle(t.id));
        li.querySelector('.todo-del').addEventListener('click', () => this.delete(t.id));
        this.list.appendChild(li);
      });
    }

    const active = list.filter(t => !t.done && t.category === this.currentCat).length;
    this.countEl.textContent = `${active} 项未完成 / ${filtered.length} 项`;
  }
};
