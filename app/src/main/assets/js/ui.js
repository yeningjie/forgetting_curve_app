/* ============================================================
   忆曲线 · 路由、顶栏、底部导航、弹窗与图标
   ============================================================ */
(function(){
  'use strict';
  var YX = window.YX = window.YX || {};
  YX.views = YX.views || {};

  var ICONS = {
    today: 'M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z',
    courses: 'M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 4h5v8l-2.5-1.5L6 12V4z',
    resources: 'M4 6h16v2H4zm0 5h16v2H4zm0 5h10v2H4z',
    focus: 'M15 1H9v2h6V1zm-4 13h2V8h-2v6zm8.03-6.61l1.42-1.42c-.43-.51-.9-.99-1.41-1.41l-1.42 1.42A8.962 8.962 0 0012 4a9 9 0 100 18 9 9 0 007.03-14.61zM12 20a7 7 0 110-14 7 7 0 010 14z',
    profile: 'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z',
    back: 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z',
    plus: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z',
    search: 'M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
    edit: 'M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a.996.996 0 000-1.41l-2.34-2.34a.996.996 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z',
    trash: 'M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z',
    star: 'M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z',
    starOutline: 'M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24zM12 15.4l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28L12 15.4z',
    chevronRight: 'M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z',
    chevronLeft: 'M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z',
    play: 'M8 5v14l11-7z',
    pause: 'M6 19h4V5H6v14zm8-14v14h4V5h-4z',
    stop: 'M6 6h12v12H6z',
    check: 'M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z',
    bell: 'M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5S10.5 3.17 10.5 4v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z',
    download: 'M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z',
    upload: 'M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z',
    calendar: 'M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11z',
    clock: 'M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20a8 8 0 110-16 8 8 0 010 16zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z',
    chart: 'M5 9.2h3V19H5zM10.6 5h2.8v14h-2.8zm5.6 8H19v6h-2.8z',
    close: 'M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z',
    warn: 'M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z',
    book: 'M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 4h5v8l-2.5-1.5L6 12V4z',
    words: 'M12.87 15.07l-2.54-2.51.03-.03c1.74-1.94 2.98-4.17 3.71-6.53H17V4h-7V2H8v2H1v1.99h11.17C11.5 7.92 10.44 9.75 9 11.35 8.07 10.32 7.3 9.19 6.69 8h-2c.73 1.63 1.73 3.17 2.98 4.56l-5.09 5.02L4 19l5-5 3.11 3.11.76-2.04zM18.5 10h-2L12 22h2l1.12-3h4.75L21 22h2l-4.5-12zm-2.62 7l1.62-4.33L19.12 17h-3.24z',
    term: 'M9.4 16.6L4.8 12l4.6-4.6L8 6l-6 6 6 6 1.4-1.4zm5.2 0l4.6-4.6-4.6-4.6L16 6l6 6-6 6-1.4-1.4z',
    poem: 'M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 4h5v8l-2.5-1.5L6 12V4z',
    arrowRight: 'M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z',
    refresh: 'M17.65 6.35A7.958 7.958 0 0012 4a8 8 0 108 8h-2a6 6 0 11-1.76-4.24L13 11h7V4l-2.35 2.35z',
    settings: 'M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 00.12-.61l-1.92-3.32a.488.488 0 00-.59-.22l-2.39.96a7.03 7.03 0 00-1.62-.94l-.36-2.54a.484.484 0 00-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.48.48 0 00-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 00-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32a.49.49 0 00-.12-.61l-2.01-1.58zM12 15.6A3.6 3.6 0 1112 8.4a3.6 3.6 0 010 7.2z',
    globe: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm6.93 6h-2.95a15.65 15.65 0 00-1.38-3.56A8.03 8.03 0 0118.93 8zM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96zM4.26 14C4.1 13.36 4 12.69 4 12s.1-1.36.26-2h3.38c-.08.66-.14 1.32-.14 2s.06 1.34.14 2H4.26zm.82 2h2.95c.32 1.25.78 2.45 1.38 3.56A8.03 8.03 0 015.08 16zm2.95-8H5.08a8.03 8.03 0 014.33-3.56A15.65 15.65 0 008.03 8zM12 19.96c-.83-1.2-1.48-2.53-1.91-3.96h3.82c-.43 1.43-1.08 2.76-1.91 3.96zM14.34 14H9.66c-.09-.66-.16-1.32-.16-2s.07-1.35.16-2h4.68c.09.65.16 1.32.16 2s-.07 1.34-.16 2zm.25 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95a8.03 8.03 0 01-4.33 3.56zM16.36 14c.08-.66.14-1.32.14-2s-.06-1.34-.14-2h3.38c.16.64.26 1.31.26 2s-.1 1.36-.26 2h-3.38z',
    shield: 'M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z',
    database: 'M12 3C7.58 3 4 4.79 4 7s3.58 4 8 4 8-1.79 8-4-3.58-4-8-4zm0 6c-2.21 0-4-.9-4-2s1.79-2 4-2 4 .9 4 2-1.79 2-4 2zm0 4c-4.42 0-8-1.79-8-4v4c0 2.21 3.58 4 8 4s8-1.79 8-4v-4c0 2.21-3.58 4-8 4zm0 6c-4.42 0-8-1.79-8-4v4c0 2.21 3.58 4 8 4s8-1.79 8-4v-4c0 2.21-3.58 4-8 4z',
    target: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18a8 8 0 110-16 8 8 0 010 16zm0-13a5 5 0 100 10 5 5 0 000-10zm0 8a3 3 0 110-6 3 3 0 010 6z',
    hourglass: 'M6 2v6h.01L6 8.01 10 12l-4 4 .01.01H6V22h12v-5.99h-.01L18 16l-4-4 4-3.99-.01-.01H18V2H6zm10 14.5V20H8v-3.5l4-4 4 4zM8 4h8v3.5l-4 4-4-4V4z',
    flame: 'M13.5.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67zM11.71 19c-1.78 0-3.22-1.4-3.22-3.14 0-1.62 1.05-2.76 2.81-3.12 1.77-.36 3.6-1.21 4.62-2.58.39 1.29.59 2.65.59 4.04 0 2.65-2.15 4.8-4.8 4.8z'
  };

  function icon(name, cls){
    var p = ICONS[name] || '';
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + p + '"/></svg>';
  }

  var ROUTES = {
    today: { view: 'today', title: '今日', root: true },
    courses: { view: 'courses', title: '课程', root: true },
    resources: { view: 'resources', title: '资料', root: true },
    focus: { view: 'focus', title: '自习', root: true },
    courseDetail: { view: 'courseDetail', title: '课程详情' },
    courseForm: { view: 'courseForm', title: '课程' },
    courseManage: { view: 'courseManage', title: '管理课程' },
    pointForm: { view: 'pointForm', title: '知识点' },
    pointDetail: { view: 'pointDetail', title: '知识点' },
    review: { view: 'review', title: '复习' },
    wordImport: { view: 'wordImport', title: '导入单词' },
    wordManage: { view: 'wordManage', title: '管理单词组' },
    wordReview: { view: 'wordReview', title: '复习单词' },
    termDetail: { view: 'termDetail', title: '术语详情' },
    termForm: { view: 'termForm', title: '术语' },
    termManage: { view: 'termManage', title: '管理术语' },
    poemDetail: { view: 'poemDetail', title: '诗词' },
    poemForm: { view: 'poemForm', title: '诗词' },
    poemManage: { view: 'poemManage', title: '管理诗词' },
    focusRecords: { view: 'focusRecords', title: '学习记录' },
    profile: { view: 'profile', title: '我的' },
    notifySettings: { view: 'notifySettings', title: '通知设置' },
    planInfo: { view: 'planInfo', title: '复习计划' },
    backup: { view: 'backup', title: '备份与恢复' },
    semesterManage: { view: 'semesterManage', title: '学期管理' },
    semesterForm: { view: 'semesterForm', title: '学期' },
    endedCourses: { view: 'endedCourses', title: '已结束课程' },
    overdueTasks: { view: 'overdueTasks', title: '逾期任务' },
    about: { view: 'about', title: '关于与隐私' }
  };

  var route = { name: 'today', params: {} };
  var stack = [{ name: 'today', params: {} }];
  var scrollMap = {};
  var dialogEsc = null;
  var lastView = null;
  /* 页面切换方向：1 进入下一层，-1 返回上一层，0 同层切换 */
  var navDir = 0;
  var TAB_ORDER = { today: 0, courses: 1, resources: 2, focus: 3 };

  function directionFor(prevName, name, opts){
    if(prevName === name) return 0;
    var a = TAB_ORDER[prevName], b = TAB_ORDER[name];
    if(a != null && b != null) return b > a ? 1 : -1;
    if(opts.replace) return 0;
    return ROUTES[name] && ROUTES[name].root ? -1 : 1;
  }

  function routeKey(r){ return r.name + ':' + JSON.stringify(r.params || {}); }
  function current(){ return route; }
  function routeConfig(name){ return ROUTES[name] || null; }

  function toast(msg){
    var el = document.getElementById('toast');
    if(!el) return;
    el.textContent = msg;
    if(YX.i18n) YX.i18n.apply(el);
    el.classList.add('show');
    clearTimeout(el._timer);
    el._timer = setTimeout(function(){ el.classList.remove('show'); }, 2800);
  }

  function closeDialog(){
    var root = document.getElementById('modalRoot');
    if(root) root.innerHTML = '';
    dialogEsc = null;
  }

  function dialog(opts){
    opts = opts || {};
    closeDialog();
    var root = document.getElementById('modalRoot');
    var actions = opts.actions || [];
    var esc = (YX.util && YX.util.esc) || function(v){ return v; };
    var overlay = document.createElement('div');
    overlay.className = 'overlay';
    var html = '<div class="dialog" role="dialog" aria-modal="true">'
      + '<div class="dialog-title">' + esc(opts.title || '') + '</div>'
      + (opts.message ? '<div class="dialog-msg">' + esc(opts.message) + '</div>' : '')
      + (opts.html ? '<div class="dialog-body">' + opts.html + '</div>' : '')
      + '<div class="dialog-actions">' + actions.map(function(a, i){
          return '<button class="btn ' + (a.className || 'btn-ghost') + '" data-dialog-action="' + i + '">' + (a.label || '确定') + '</button>';
        }).join('') + '</div>'
      + '</div>';
    overlay.innerHTML = html;
    root.appendChild(overlay);
    if(YX.i18n) YX.i18n.apply(overlay);
    overlay.addEventListener('click', function(e){
      if(e.target === overlay && opts.dismissible !== false) closeDialog();
    });
    overlay.querySelectorAll('[data-dialog-action]').forEach(function(btn){
      btn.addEventListener('click', function(){
        var a = actions[Number(btn.dataset.dialogAction)];
        if(!a) return;
        if(a.onClick){
          var keep = a.onClick(overlay);
          if(keep === false) return;
          var currentOverlay = document.querySelector('#modalRoot .overlay');
          if(currentOverlay && currentOverlay !== overlay) return;
        }
        closeDialog();
      });
    });
    var input = overlay.querySelector('input,textarea,select');
    if(input) setTimeout(function(){ try{ input.focus(); }catch(err){} }, 80);
    dialogEsc = closeDialog;
    return overlay;
  }

  function confirmBox(opts){
    opts = opts || {};
    return dialog({
      title: opts.title || '确认操作',
      message: opts.message || '',
      actions: [
        { label: opts.cancelText || '取消', className: 'btn-ghost' },
        { label: opts.confirmText || '确定', className: opts.danger ? 'btn-danger' : 'btn-primary', onClick: opts.onConfirm }
      ]
    });
  }

  function defaultActions(){
    return '<button class="tb-btn" data-action="openProfile" aria-label="我的">'
      + '<span class="avatar">忆</span></button>';
  }

  function renderTopbar(){
    var cfg = detailConfig();
    var body = document.getElementById('topbar');
    if(!body) return;
    var back = cfg.back;
    var actions = cfg.actions == null ? (cfg.root ? defaultActions() : '') : cfg.actions;
    body.innerHTML = '<div class="tb-left">'
      + (back ? '<button class="tb-back" data-action="back" aria-label="返回">' + icon('back') + '</button>' : '')
      + '<div class="tb-titles"><div class="tb-title">' + (cfg.title || '') + '</div>'
      + (cfg.sub ? '<div class="tb-sub">' + cfg.sub + '</div>' : '') + '</div>'
      + '</div><div class="tb-actions">' + actions + '</div>';
  }

  function detailConfig(){
    var conf = ROUTES[route.name] || {};
    var view = YX.views[conf.view];
    var cfg = view && view.topbar ? view.topbar(route.params) : {};
    cfg.title = cfg.title != null ? cfg.title : (conf.title || '忆曲线');
    cfg.root = !!conf.root;
    cfg.back = cfg.back != null ? cfg.back : !conf.root;
    return cfg;
  }

  function navCounts(){
    try{
      return {
        today: YX.plan.duePoints().length + YX.plan.dueWordGroups().length
      };
    }catch(err){ return { today: 0 }; }
  }

  function renderTabbar(){
    var el = document.getElementById('tabbar');
    if(!el) return;
    var conf = ROUTES[route.name] || {};
    if(!conf.root){
      el.innerHTML = '';
      el.hidden = true;
      return;
    }
    el.hidden = false;
    var counts = navCounts();
    var items = [
      { key: 'today', label: '今日', icon: 'today' },
      { key: 'courses', label: '课程', icon: 'courses' },
      { key: 'resources', label: '资料', icon: 'resources' },
      { key: 'focus', label: '自习', icon: 'focus' }
    ];
    el.innerHTML = items.map(function(it){
      var active = route.name === it.key;
      var badge = it.key === 'today' && counts.today > 0
        ? '<span class="tab-badge">' + (counts.today > 99 ? '99+' : counts.today) + '</span>' : '';
      return '<button class="tab-item' + (active ? ' active' : '') + '" data-action="tab" data-tab="' + it.key + '">'
        + '<span class="tab-icon">' + icon(it.icon) + '</span>'
        + '<span>' + it.label + '</span>' + badge + '</button>';
    }).join('');
  }

  function renderRail(){
    var nav = document.getElementById('railNav');
    if(!nav) return;
    var counts = navCounts();
    var items = [
      { key: 'today', label: '今日', icon: 'today' },
      { key: 'courses', label: '课程', icon: 'courses' },
      { key: 'resources', label: '资料', icon: 'resources' },
      { key: 'focus', label: '自习', icon: 'focus' }
    ];
    nav.innerHTML = items.map(function(it){
      var active = route.name === it.key;
      var badge = it.key === 'today' && counts.today > 0
        ? '<span class="rail-badge">' + (counts.today > 99 ? '99+' : counts.today) + '</span>' : '';
      return '<button class="rail-item' + (active ? ' active' : '') + '" data-action="tab" data-tab="' + it.key + '">'
        + icon(it.icon) + '<span>' + it.label + '</span>' + badge + '</button>';
    }).join('');
  }

  /* 页面内容块依次入场上浮：按 DOM 顺序给直接子块加动画和递增延迟 */
  function staggerIn(){
    var view = document.getElementById('view');
    if(!view) return;
    var root = view.firstElementChild;
    if(!root) return;
    var kids = root.children;
    for(var i = 0; i < kids.length; i++){
      var el = kids[i];
      if(!el || el.nodeType !== 1) continue;
      if(el.classList.contains('page-head')) continue;
      el.classList.add('stagger-in');
      el.style.animationDelay = Math.min(0.03 + i * 0.05, 0.3).toFixed(3) + 's';
    }
  }

  function render(mode){
    var conf = ROUTES[route.name] || {};
    var view = YX.views[conf.view];
    var body = document.getElementById('view');
    if(lastView && lastView !== view && lastView.unmount){
      try{ lastView.unmount(); }catch(err){ console.warn('unmount error', err); }
    }
    lastView = view;
    if(!view){
      body.innerHTML = '<div class="empty"><div class="empty-mark">' + icon('warn') + '</div><p>页面不存在</p></div>';
      renderTopbar();
      renderTabbar();
      renderRail();
      return;
    }
    try{
      body.innerHTML = view.render(route.params || {});
    }catch(err){
      console.error('render error', err);
      body.innerHTML = '<div class="empty"><div class="empty-mark">' + icon('warn') + '</div>'
        + '<p><b style="font-size:14px;color:var(--ink)">页面加载出错</b><br>' + (err && err.message ? err.message : '请刷新后重试') + '</p>'
        + '<button class="btn btn-sm btn-outline" data-action="tab" data-tab="today">回到今日</button></div>';
    }
    body.classList.remove('screen-enter', 'screen-forward', 'screen-back', 'screen-fade');
    if(mode){
      void body.offsetWidth;
      body.classList.add('screen-enter', 'screen-' + mode);
      staggerIn();
    }
    renderTopbar();
    renderTabbar();
    renderRail();
    /* 顶栏标题和返回键跟随页面切换一起动，数据刷新时不动 */
    var tb = document.getElementById('topbar');
    if(tb){
      tb.classList.remove('topbar-anim');
      if(mode){
        void tb.offsetWidth;
        tb.classList.add('topbar-anim');
      }
    }
    if(view.mount){
      try{ view.mount(route.params || {}); }catch(err){ console.error('mount error', err); }
    }
    if(YX.i18n) YX.i18n.apply(document.body);
  }

  function viewScrollTop(){
    var el = document.getElementById('view');
    return el ? el.scrollTop : 0;
  }
  function setViewScrollTop(y){
    var el = document.getElementById('view');
    if(el) el.scrollTop = y || 0;
  }

  function navigate(name, params, opts){
    opts = opts || {};
    if(!ROUTES[name]){ toast('页面不存在'); return; }
    var prevName = route.name;
    scrollMap[routeKey(route)] = viewScrollTop();
    var next = { name: name, params: params || {} };
    if(ROUTES[name].root){
      stack = [next];
    }else if(opts.replace){
      stack[stack.length - 1] = next;
    }else{
      stack.push(next);
    }
    navDir = directionFor(prevName, name, opts);
    route = next;
    closeDialog();
    render(navDir > 0 ? 'forward' : navDir < 0 ? 'back' : 'fade');
    var key = routeKey(next);
    if(opts.restoreScroll && scrollMap[key] != null){
      var saved = scrollMap[key];
      requestAnimationFrame(function(){ setViewScrollTop(saved); });
    }else{
      requestAnimationFrame(function(){ setViewScrollTop(0); });
    }
  }

  function back(){
    if(dialogEsc){ closeDialog(); return true; }
    if(stack.length <= 1) return false;
    var currentKey = routeKey(route);
    scrollMap[currentKey] = viewScrollTop();
    stack.pop();
    route = stack[stack.length - 1];
    navDir = -1;
    render('back');
    var pos = scrollMap[routeKey(route)] || 0;
    requestAnimationFrame(function(){ setViewScrollTop(pos); });
    return true;
  }

  function rerender(){
    render(null);
  }

  function refreshChrome(){
    renderTabbar();
    renderRail();
    renderTopbar();
  }

  function pageHead(eyebrow, title, sub, actions){
    return '<div class="page-head">'
      + (eyebrow ? '<div class="eyebrow">' + eyebrow + '</div>' : '')
      + '<div class="row-between" style="align-items:flex-start;gap:12px">'
      + '<div><h1 class="page-title">' + title + '</h1>' + (sub ? '<p class="page-sub">' + sub + '</p>' : '') + '</div>'
      + (actions ? '<div class="row" style="flex-shrink:0">' + actions + '</div>' : '')
      + '</div></div>';
  }

  YX.ui = {
    icons: ICONS,
    icon: icon,
    toast: toast,
    dialog: dialog,
    confirm: confirmBox,
    closeDialog: closeDialog,
    navigate: navigate,
    back: back,
    rerender: rerender,
    refreshChrome: refreshChrome,
    current: current,
    routeConfig: routeConfig,
    pageHead: pageHead,
    stack: function(){ return stack; }
  };
  YX.routes = ROUTES;
})();
