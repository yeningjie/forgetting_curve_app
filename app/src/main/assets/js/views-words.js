/* ============================================================
   六级单词 · 导入、管理、难度反馈复习
   ============================================================ */
(function(){
  'use strict';
  var YX = window.YX, ui = YX.ui, P = YX.plan, D = YX.data, F = YX.fmt, E = YX.util.esc;

  var entries = [];
  var importView = 'edit';
  var importTab = 'single';
  var editIndex = -1;
  var editingGroupId = null;
  var manageFilter = 'all';
  var wreview = null;
  var wreviewKey = '';

  function emptyState(mark, title, desc, actions){
    return '<div class="empty"><div class="empty-mark">' + ui.icon(mark) + '</div>'
      + '<p><b style="font-size:14px;color:var(--ink)">' + title + '</b><br>' + desc + '</p>'
      + (actions || '') + '</div>';
  }
  function groupStatusBadge(g){
    if(g.shelvedAt) return '<span class="badge amber">逾期任务</span>';
    if(D.wordExamStopped()) return '<span class="badge future">已考完</span>';
    var st = P.wordStatus(g);
    if(st.kind === 'reviewed') return '<span class="badge done">今天已复习</span>';
    if(st.kind === 'overdue') return st.days === P.overdueLimit()
      ? '<span class="badge amber">最后一次提醒</span>'
      : '<span class="badge overdue">逾期 ' + st.days + ' 天</span>';
    if(st.kind === 'today') return '<span class="badge today">今天</span>';
    if(st.kind === 'done') return '<span class="badge done">已完成</span>';
    if(st.next) return '<span class="badge future">下次 ' + F.fmtMD(st.next.date) + '</span>';
    return '<span class="badge future">未排期</span>';
  }
  function resetImport(){
    entries = [];
    importView = 'edit';
    importTab = 'single';
    editIndex = -1;
    editingGroupId = null;
  }
  function existingWords(excludeId){
    var set = {};
    YX.state.wordGroups.forEach(function(g){
      if(g.id === excludeId) return;
      g.words.forEach(function(w){ set[String(w.w || '').toLowerCase()] = true; });
    });
    return set;
  }
  function duplicateSet(){
    var existing = existingWords(editingGroupId);
    var seen = {};
    var dup = {};
    entries.forEach(function(e, i){
      var key = String(e.en || '').toLowerCase();
      if(existing[key] || seen[key]) dup[i] = true;
      seen[key] = true;
    });
    return dup;
  }
  function parseBatch(text){
    var out = [];
    String(text || '').split(/\r?\n/).forEach(function(line){
      line = line.trim();
      if(!line || line.charAt(0) === '#') return;
      var en = '', zh = '';
      if(line.indexOf('\t') !== -1){
        var parts = line.split('\t');
        en = parts.shift(); zh = parts.join(' ').trim();
      }else if(line.indexOf(' - ') !== -1){
        var p2 = line.split(' - ');
        en = p2.shift(); zh = p2.join(' - ').trim();
      }else if(line.indexOf('—') !== -1){
        var p3 = line.split('—');
        en = p3.shift(); zh = p3.join('—').trim();
      }else if(line.indexOf(':') !== -1 || line.indexOf('：') !== -1){
        var m = line.match(/^([^:：]+)[:：]\s*(.+)$/);
        if(m){ en = m[1]; zh = m[2]; }
      }else if(/\s{2,}/.test(line)){
        var p4 = line.split(/\s{2,}/);
        en = p4.shift(); zh = p4.join(' ').trim();
      }else{
        var m2 = line.match(/^([A-Za-z][A-Za-z\-'. ]*?)\s+(.+)$/);
        if(m2){ en = m2[1]; zh = m2[2]; }
      }
      en = String(en || '').trim();
      zh = String(zh || '').trim();
      if(en && zh) out.push({ en: en, zh: zh });
    });
    return out;
  }

  /* ---------------- 导入 / 编辑 ---------------- */
  YX.views.wordImport = {
    topbar: function(){
      return { title: editingGroupId ? '编辑单词组' : '导入单词' };
    },
    render: function(){
      var count = entries.length;
      if(importView === 'preview') return previewView(count);
      var tabs = '<div class="seg" style="margin-bottom:14px">'
        + '<button class="' + (importTab === 'single' ? 'active' : '') + '" data-action="importTab" data-tab="single">逐条录入</button>'
        + '<button class="' + (importTab === 'batch' ? 'active' : '') + '" data-action="importTab" data-tab="batch">批量粘贴</button></div>';
      if(importTab === 'batch'){
        return '<div>' + tabs
          + '<div class="info-box">每行一个单词，支持「word 中文」「word, 中文」「word - 中文」或 Tab 分隔。解析后会先预览，不会直接保存。</div>'
          + '<div class="field" style="margin-top:12px"><label class="field-label" for="batchWords">粘贴单词</label>'
          + '<textarea class="textarea count" id="batchWords" placeholder="ambiguous 模棱两可的\nconsensus 共识\ncontradict 反驳、与……矛盾"></textarea></div>'
          + '<button class="btn btn-primary btn-wide" data-action="parseBatch">解析并预览</button>'
          + '<div class="section-head"><span class="section-title">已录入 ' + count + ' 个</span>'
          + (count ? '<button class="link" data-action="showImportPreview">查看列表</button>' : '') + '</div>'
          + '</div>';
      }
      var editing = editIndex >= 0 && entries[editIndex];
      return '<div>' + tabs
        + '<div class="card">'
        + '<div class="row-between"><span class="step-chip" style="display:inline-flex;align-items:center;height:26px;padding:0 10px;border-radius:8px;background:var(--primary-soft);color:var(--primary-strong);font-size:11px;font-weight:700">'
        + (editing ? '修改第 ' + (editIndex + 1) + ' 个' : '第 ' + (count + 1) + ' 个单词') + '</span>'
        + '<span class="small muted">已录入 ' + count + ' 个</span></div>'
        + '<div class="field" style="margin-top:14px"><label class="field-label" for="importEn">英文</label>'
        + '<input class="input" id="importEn" maxlength="40" placeholder="例如：ambiguous" autocomplete="off" value="' + (editing ? E(editing.en) : '') + '"></div>'
        + '<div class="field"><label class="field-label" for="importZh">中文释义</label>'
        + '<input class="input" id="importZh" maxlength="80" placeholder="例如：模棱两可的；含糊不清的" autocomplete="off" value="' + (editing ? E(editing.zh) : '') + '"></div>'
        + '<div class="btn-row">'
        + '<button class="btn btn-tonal" style="flex:1" data-action="addWordEntry">' + (editing ? '保存修改' : '添加并继续') + '</button>'
        + '<button class="btn btn-primary" style="flex:1" data-action="finishImportEntries">完成并预览</button></div>'
        + (editing ? '<button class="btn btn-ghost btn-wide" style="margin-top:9px" data-action="cancelEditEntry">取消修改</button>' : '')
        + '</div>'
        + (count ? '<div class="section-head"><span class="section-title">已录入</span><button class="link" data-action="showImportPreview">预览全部</button></div>'
          + '<div class="card flush">' + entries.slice(-5).map(function(e, i){
              var idx = Math.max(0, entries.length - 5) + i;
              return '<div class="import-row"><span class="import-en">' + E(e.en) + '</span><span class="import-zh">' + E(e.zh) + '</span>'
                + '<span class="link" data-action="editEntry" data-index="' + idx + '">修改</span></div>';
            }).join('') + '</div>' : '')
        + '</div>';
    },
    mount: function(){
      var en = document.getElementById('importEn');
      if(en){
        en.focus();
        en.addEventListener('keydown', function(e){
          if(e.key === 'Enter'){ e.preventDefault(); var zh = document.getElementById('importZh'); if(zh) zh.focus(); }
        });
      }
      var zh = document.getElementById('importZh');
      if(zh) zh.addEventListener('keydown', function(e){
        if(e.key === 'Enter'){ e.preventDefault(); YX.actions.addWordEntry(); }
      });
    }
  };

  function previewView(count){
    var dup = duplicateSet();
    var dupCount = Object.keys(dup).length;
    var list = entries.length ? entries.map(function(e, i){
      return '<div class="import-row"><span class="import-en">' + E(e.en) + '</span><span class="import-zh">' + E(e.zh) + '</span>'
        + (dup[i] ? '<span class="dupe-tag">重复</span>' : '')
        + '<span class="link" data-action="editEntry" data-index="' + i + '">修改</span>'
        + '<span class="link danger" data-action="removeEntry" data-index="' + i + '">删除</span></div>';
    }).join('') : '<div class="import-row"><span class="import-zh">还没有单词</span></div>';
    return '<div>'
      + '<div class="card"><div class="row-between"><div class="card-title">' + (editingGroupId ? '编辑单词组' : '确认今天的单词') + '</div>'
      + '<span class="badge today">共 ' + count + ' 个</span></div>'
      + '<div class="card-sub">' + (editingGroupId ? '保存后会更新这一组，并重新从第一个词开始。' : '确认后会打包成一组，明天开始按组复习。') + '</div></div>'
      + (dupCount ? '<div class="info-box amber" style="margin-top:10px">有 ' + dupCount + ' 个单词与已有单词组重复，仍可导入；重复项会在预览里标记。</div>' : '')
      + '<div class="import-preview" style="margin-top:12px">' + list + '</div>'
      + '<div class="btn-row" style="margin-top:14px">'
      + '<button class="btn btn-outline" style="flex:1" data-action="backToImportEdit">继续添加</button>'
      + '<button class="btn btn-primary" style="flex:1" data-action="confirmImportGroup">' + (editingGroupId ? '保存修改' : '确认导入') + '</button></div>'
      + '<div class="helper" style="margin-top:10px">复习时中文默认遮挡；每个词都可以选择「轻松 / 一般 / 吃力」。</div>'
      + '</div>';
  }

  /* ---------------- 管理 ---------------- */
  YX.views.wordManage = {
    topbar: function(){ return { title: '管理单词组' }; },
    render: function(){
      var allGroups = YX.state.wordGroups.slice().sort(function(a, b){
        if(a.date !== b.date) return a.date < b.date ? 1 : -1;
        return b.no - a.no;
      });
      var groups = allGroups.filter(function(g){
        if(manageFilter === 'due'){
          var st = P.wordStatus(g);
          return st.kind === 'today' || st.kind === 'overdue';
        }
        if(manageFilter === 'today') return g.date === F.todayISO();
        return true;
      });
      var totalWords = 0;
      allGroups.forEach(function(g){ totalWords += g.words.length; });
      var due = P.dueWordGroups().length;
      var exam = YX.state.wordExamISO;
      var left = F.diffISO(F.todayISO(), exam);
      var filterRow = '<div class="chip-row" style="margin-bottom:10px">'
        + '<button class="chip' + (manageFilter === 'all' ? ' active' : '') + '" data-action="wordManageFilter" data-filter="all">全部</button>'
        + '<button class="chip' + (manageFilter === 'due' ? ' active' : '') + '" data-action="wordManageFilter" data-filter="due">待复习</button>'
        + '<button class="chip' + (manageFilter === 'today' ? ' active' : '') + '" data-action="wordManageFilter" data-filter="today">今天导入</button>'
        + '</div>';
      var rows = groups.length ? groups.map(function(g){
        var st = P.wordStatus(g);
        var isDone = st.kind === 'done' || st.kind === 'stopped';
        var next = st.next ? F.fmtMD(st.next.date) : '';
        return '<div class="manage-item">'
          + '<div class="manage-leading' + (isDone ? ' done' : '') + '"><b>' + F.fromISO(g.date).getDate() + '</b><span>' + (F.fromISO(g.date).getMonth() + 1) + '月</span></div>'
          + '<div class="manage-info"><div class="manage-title-row"><span class="manage-title-text">第 ' + g.no + ' 组</span>' + groupStatusBadge(g) + '</div>'
          + '<div class="manage-meta">' + g.words.length + ' 词 · 第 ' + (g.step + 1) + ' 次复习'
          + (next ? ' · 下次 ' + next : '') + (g.resumeIndex > 0 ? ' · 停在第 ' + (g.resumeIndex + 1) + ' 词' : '') + '</div></div>'
          + '<div class="manage-actions-icons">'
          + '<button class="btn-icon plain" data-action="editWordGroup" data-id="' + g.id + '" aria-label="编辑">' + ui.icon('edit') + '</button>'
          + '<button class="btn-icon danger" data-action="deleteWordGroup" data-id="' + g.id + '" aria-label="删除">' + ui.icon('trash') + '</button>'
          + '</div></div>';
      }).join('') : (allGroups.length
        ? '<div class="empty compact"><div class="row" style="justify-content:center;gap:7px"><span class="empty-mini">' + ui.icon('search') + '</span><b style="font-size:14px">这个筛选下没有单词组</b></div><p>换个筛选，或查看全部单词组。</p><button class="btn btn-sm btn-outline" data-action="wordManageFilter" data-filter="all">查看全部</button></div>'
        : '<div class="info-box">还没有单词组，先导入今天背过的单词。</div>');
      return '<div>'
        + '<div class="manage-hero"><div class="row-between"><span class="mode-chip">管理模式</span>'
        + (D.wordExamStopped() ? '<span class="badge future">已考完</span>'
          : '<button class="btn btn-sm btn-tonal" data-action="openWordImport">导入新组</button>') + '</div>'
        + '<div class="manage-title">六级单词</div>'
        + '<div class="manage-meta">共 ' + allGroups.length + ' 组 · ' + totalWords + ' 词 · ' + due + ' 组待复习</div></div>'
        + '<div class="card"><div class="row-between"><div class="row">'
        + '<div class="type-mark words">' + ui.icon('calendar') + '</div>'
        + '<div><div class="card-title">六级考试 · ' + F.fmtMD(exam) + '</div>'
        + '<div class="card-sub">' + (left < 0 ? '已结束' : left === 0 ? '今天考试' : '还有 ' + left + ' 天') + ' · 复习截止到考前一天</div></div></div>'
        + '<button class="btn btn-sm btn-outline" data-action="openWordExamDialog">修改</button></div></div>'
        + filterRow
        + '<div class="section-head" style="margin-top:12px"><span class="section-title">单词组（' + groups.length + '）</span><span class="section-note">按导入日期排序</span></div>'
        + rows + '</div>';
    }
  };

  /* ---------------- 单词复习 ---------------- */
  function ensureWReview(params){
    var key = JSON.stringify(params || {});
    if(!wreview || wreviewKey !== key){
      wreviewKey = key;
      var g = D.groupById(params.id);
      if(!g){ wreview = { groupId: params.id, missing: true, finished: false }; return wreview; }
      var pending = g.pending && g.pending.date === F.todayISO() ? g.pending : null;
      var decisions = pending ? YX.util.clone(pending.decisions || {}) : {};
      var start = pending ? Number(pending.index) || 0 : Number(g.resumeIndex) || 0;
      start = Math.min(Math.max(start, 0), Math.max(0, g.words.length - 1));
      wreview = {
        groupId: g.id, index: start, revealed: false, finished: false,
        decisions: decisions, startIndex: start, key: key, stats: null
      };
    }
    return wreview;
  }
  function wStats(w){
    var s = { easy: 0, normal: 0, hard: 0, total: 0 };
    Object.keys(w.decisions).forEach(function(k){
      var d = w.decisions[k];
      if(d === 'easy' || d === 'normal' || d === 'hard'){ s[d]++; s.total++; }
    });
    return s;
  }
  function persistPending(g, w){
    g.pending = { date: F.todayISO(), index: w.index, decisions: YX.util.clone(w.decisions) };
    g.resumeIndex = w.index;
    YX.save();
  }
  YX.views.wordReview = {
    topbar: function(){ return { title: '复习单词', back: true, actions: '' }; },
    render: function(params){
      var w = ensureWReview(params);
      var g = D.groupById(params.id);
      if(!g || w.missing){
        return '<div class="review-shell">' + emptyState('warn', '没有找到单词组', '它可能已经被删除。',
          '<button class="btn btn-sm btn-outline" data-action="back">返回</button>') + '</div>';
      }
      if(w.finished || w.index >= g.words.length){
        if(!w.finished) w.finished = true;
        return wordDoneHtml(g, w);
      }
      var word = g.words[w.index] || { w: '', m: '', p: '', e: '' };
      var total = g.words.length;
      var pct = Math.round(w.index / total * 100);
      var started = w.index > 0 || Object.keys(w.decisions).length > 0;
      return '<div class="review-shell">'
        + '<div class="row-between"><div><div class="word-group-title">第 ' + g.no + ' 组 · ' + F.fmtMD(g.date) + '</div>'
        + '<div class="word-group-sub">第 ' + (w.index + 1) + ' / ' + total + ' 词 · 中文先遮挡</div></div>'
        + '<span class="badge today">' + (g.step + 1) + ' 次</span></div>'
        + '<div class="progress" style="margin-top:9px"><span style="width:' + pct + '%"></span></div>'
        + '<div class="flashcard' + (w.revealed ? ' revealed' : '') + '" data-action="wordReveal">'
        + '<div class="word-front">' + E(word.w) + '</div>'
        + (word.p ? '<div class="word-phonetic">' + E(word.p) + '</div>' : '')
        + '<div class="word-cover"><span class="cover-line l1"></span><span class="cover-line l2"></span>'
        + '<span class="cover-tip">中文已遮挡 · 点击卡片显示</span></div>'
        + '<div class="word-reveal"><div class="word-meaning">' + E(word.m || '（未填写释义）') + '</div>'
        + (word.e ? '<div class="word-extra">例：' + E(word.e) + '</div>' : '') + '</div>'
        + '</div>'
        + (w.revealed
          ? '<div class="diff-wrap"><div class="diff-title">这次回想起来感觉如何？</div><div class="diff-grid">'
            + '<button class="diff-btn easy" data-action="wordRate" data-diff="easy">轻松<small>按计划推进</small></button>'
            + '<button class="diff-btn normal" data-action="wordRate" data-diff="normal">一般<small>按计划推进</small></button>'
            + '<button class="diff-btn hard" data-action="wordRate" data-diff="hard">吃力<small>' + P.shortDays() + ' 天后再见</small></button>'
            + '</div></div>'
          : '<div class="reveal-btn"><button class="btn btn-primary btn-wide" data-action="wordReveal">显示释义</button></div>')
        + '<div class="review-actions">'
        + '<button class="btn btn-sm btn-ghost" data-action="wordPrev"' + (w.index <= 0 ? ' disabled' : '') + '>上一词</button>'
        + '<button class="btn btn-sm btn-ghost" data-action="wordSavePosition">记在这里，下次继续</button></div>'
        + '</div>';
    }
  };
  function wordDoneHtml(g, w){
    var s = wStats(w);
    var plan = P.wordGroupPlan(g);
    return '<div class="review-shell"><div class="review-done">'
      + '<div class="done-mark">' + ui.icon('check') + '</div>'
      + '<div class="done-title">本组复习完成</div>'
      + '<div class="done-sub">第 ' + g.no + ' 组 · 共 ' + g.words.length + ' 词。难度只会影响下一次复习时间，不判断掌握。</div>'
      + '<div class="diff-summary">'
      + '<div class="easy"><b>' + s.easy + '</b><span>轻松</span></div>'
      + '<div class="normal"><b>' + s.normal + '</b><span>一般</span></div>'
      + '<div class="hard"><b>' + s.hard + '</b><span>吃力</span></div></div>'
      + '<div class="info-box" style="margin-top:16px;text-align:left">'
      + (plan.next ? '下次复习：' + F.fmtMD(plan.next.date) + ' · ' + plan.next.name : '本组全部节点已完成。')
      + (s.hard ? '<br>有 ' + s.hard + ' 个词选择了「吃力」，本组已提前复习。' : '')
      + '</div>'
      + '<div class="btn-row" style="margin-top:18px;justify-content:center">'
      + '<button class="btn btn-primary" data-action="wordBackToday">回到今日</button>'
      + '<button class="btn btn-tonal" data-action="wordNextGroup">再复习一组</button>'
      + '<button class="btn btn-outline" data-action="openWordManage">单词组</button></div>'
      + '</div></div>';
  }

  /* ---------------- 动作 ---------------- */
  YX.actions = YX.actions || {};
  YX.actions.openWordImport = function(){
    resetImport();
    if(ui.current().name === 'wordImport') ui.rerender();
    else ui.navigate('wordImport');
  };
  YX.actions.openWordManage = function(){ ui.navigate('wordManage'); };
  YX.actions.openWordReview = function(ds){
    var g = D.groupById(ds.id);
    if(!g){ ui.toast('单词组不存在'); return; }
    if(D.wordExamStopped() && !g.shelvedAt){ ui.toast('六级考试已结束，复习提醒已停止'); return; }
    if(g.reviewedOn === F.todayISO()){ ui.toast('这一组今天已经复习过了'); return; }
    var st = P.wordStatus(g);
    if(st.kind !== 'today' && st.kind !== 'overdue'){ ui.toast('还没到复习时间'); return; }
    wreview = null;
    wreviewKey = '';
    ui.navigate('wordReview', { id: g.id });
  };
  YX.actions.importTab = function(ds){ importTab = ds.tab; ui.rerender(); };
  YX.actions.wordManageFilter = function(ds){ manageFilter = ds.filter || 'all'; ui.rerender(); };
  YX.actions.addWordEntry = function(){
    var enEl = document.getElementById('importEn');
    var zhEl = document.getElementById('importZh');
    var en = enEl ? enEl.value.trim() : '';
    var zh = zhEl ? zhEl.value.trim() : '';
    if(!en){ ui.toast('请先填写英文'); if(enEl) enEl.focus(); return; }
    if(!zh){ ui.toast('请填写中文释义'); if(zhEl) zhEl.focus(); return; }
    if(editIndex >= 0){
      entries[editIndex] = { en: en, zh: zh };
      editIndex = -1;
      importView = 'preview';
      ui.toast('已修改');
      ui.rerender();
      return;
    }
    entries.push({ en: en, zh: zh });
    if(enEl) enEl.value = '';
    if(zhEl) zhEl.value = '';
    if(enEl) enEl.focus();
    ui.toast('已添加第 ' + entries.length + ' 个');
    ui.rerender();
  };
  YX.actions.finishImportEntries = function(){
    var enEl = document.getElementById('importEn');
    var zhEl = document.getElementById('importZh');
    var en = enEl ? enEl.value.trim() : '';
    var zh = zhEl ? zhEl.value.trim() : '';
    if(en && zh){ entries.push({ en: en, zh: zh }); }
    else if(en || zh){ ui.toast('英文和中文需要同时填写'); return; }
    if(!entries.length){ ui.toast('先录入至少一个单词'); return; }
    importView = 'preview';
    editIndex = -1;
    ui.rerender();
  };
  YX.actions.parseBatch = function(){
    var el = document.getElementById('batchWords');
    var parsed = parseBatch(el ? el.value : '');
    if(!parsed.length){ ui.toast('没有解析出单词，请检查每行是否包含英文和中文'); return; }
    entries = entries.concat(parsed);
    importView = 'preview';
    ui.toast('解析到 ' + parsed.length + ' 个单词，请确认');
    ui.rerender();
  };
  YX.actions.showImportPreview = function(){
    if(!entries.length){ ui.toast('还没有录入单词'); return; }
    importView = 'preview';
    ui.rerender();
  };
  YX.actions.backToImportEdit = function(){ importView = 'edit'; importTab = 'single'; ui.rerender(); };
  YX.actions.editEntry = function(ds){
    var i = Number(ds.index);
    if(!entries[i]) return;
    editIndex = i;
    importTab = 'single';
    importView = 'edit';
    ui.rerender();
  };
  YX.actions.cancelEditEntry = function(){ editIndex = -1; importView = 'preview'; ui.rerender(); };
  YX.actions.removeEntry = function(ds){
    var i = Number(ds.index);
    if(!entries[i]) return;
    entries.splice(i, 1);
    if(!entries.length){ importView = 'edit'; }
    ui.rerender();
  };
  YX.actions.confirmImportGroup = function(){
    if(!entries.length){ ui.toast('还没有可导入的单词'); return; }
    var dup = duplicateSet();
    var dupCount = Object.keys(dup).length;
    var doImport = function(){
      if(editingGroupId){
        var g = D.groupById(editingGroupId);
        if(!g){ ui.toast('单词组不存在'); return; }
        var oldMap = {};
        g.words.forEach(function(w){ oldMap[String(w.w).toLowerCase()] = w; });
        g.words = entries.map(function(e){
          var old = oldMap[String(e.en).toLowerCase()];
          return {
            w: e.en, m: e.zh, p: old ? old.p || '' : '', e: old ? old.e || '' : '',
            history: old ? old.history || [] : [], lastDiff: old ? old.lastDiff : ''
          };
        });
        g.resumeIndex = 0;
        g.pending = null;
        var gp = P.wordGroupPlan(g);
        var gnd = gp.next ? gp.next.date : '';
        g.words.forEach(function(w){ w.nextDue = gnd; });
        YX.save();
        ui.toast('单词组已更新');
        resetImport();
        ui.navigate('wordManage', {}, { replace: true });
        return;
      }
      var maxNo = 0;
      YX.state.wordGroups.forEach(function(x){ if(x.no > maxNo) maxNo = x.no; });
      var group = {
        id: YX.uid('wg'), date: F.todayISO(), no: maxNo + 1, step: 0,
        reviewedOn: null, resumeIndex: 0, postponedTo: null, history: [], pending: null,
        words: entries.map(function(e){ return { w: e.en, m: e.zh, p: '', e: '', history: [] }; })
      };
      YX.state.wordGroups.unshift(group);
      var gp = P.wordGroupPlan(group);
      var gnd = gp.next ? gp.next.date : '';
      group.words.forEach(function(w){ w.nextDue = gnd; });
      YX.save();
      resetImport();
      var count = group.words.length;
      ui.navigate('today');
      YX.actions.todayTab({ tab: 'words' });
      ui.toast('已打包成第 ' + group.no + ' 组，共 ' + count + ' 词，明天开始复习');
    };
    if(dupCount){
      ui.confirm({
        title: '有重复单词',
        message: '有 ' + dupCount + ' 个单词已经出现在其他单词组里。仍然导入吗？',
        confirmText: '仍然导入', danger: false,
        onConfirm: doImport
      });
    }else{
      doImport();
    }
  };
  YX.actions.editWordGroup = function(ds){
    var g = D.groupById(ds.id);
    if(!g) return;
    entries = g.words.map(function(w){ return { en: w.w, zh: w.m }; });
    editingGroupId = g.id;
    importView = 'preview';
    importTab = 'single';
    editIndex = -1;
    ui.navigate('wordImport');
  };
  YX.actions.deleteWordGroup = function(ds){
    var g = D.groupById(ds.id);
    if(!g) return;
    ui.confirm({
      title: '删除第 ' + g.no + ' 组？',
      message: '这一组的 ' + g.words.length + ' 个单词和复习记录会被删除，且不可恢复。',
      confirmText: '删除', danger: true,
      onConfirm: function(){
        YX.removeGroup(g.id);
        ui.toast('单词组已删除');
        ui.rerender();
        ui.refreshChrome();
      }
    });
  };
  YX.actions.wordReveal = function(){
    if(!wreview || wreview.finished) return;
    wreview.revealed = !wreview.revealed;
    ui.rerender();
  };
  YX.actions.wordRate = function(ds){
    if(!wreview || wreview.finished) return;
    var g = D.groupById(wreview.groupId);
    if(!g) return;
    var diff = ds.diff || 'normal';
    wreview.decisions[wreview.index] = diff;
    g.pending = { date: F.todayISO(), index: wreview.index + 1, decisions: YX.util.clone(wreview.decisions) };
    g.resumeIndex = wreview.index + 1;
    YX.save();
    if(wreview.index >= g.words.length - 1){
      var diffs = g.words.map(function(_, i){ return wreview.decisions[i] || null; });
      P.applyWordGroupReview(g, diffs);
      g.pending = null;
      wreview.finished = true;
      wreview.stats = wStats(wreview);
      YX.save();
      ui.refreshChrome();
      ui.rerender();
      return;
    }
    wreview.index++;
    wreview.revealed = false;
    ui.rerender();
  };
  YX.actions.wordPrev = function(){
    if(!wreview || wreview.finished || wreview.index <= 0) return;
    var g = D.groupById(wreview.groupId);
    if(!g) return;
    wreview.index--;
    delete wreview.decisions[wreview.index];
    g.pending = { date: F.todayISO(), index: wreview.index, decisions: YX.util.clone(wreview.decisions) };
    g.resumeIndex = wreview.index;
    YX.save();
    wreview.revealed = true;
    ui.rerender();
  };
  YX.actions.wordSavePosition = function(){
    if(!wreview || wreview.finished) return;
    var g = D.groupById(wreview.groupId);
    if(!g) return;
    g.resumeIndex = wreview.index;
    g.pending = { date: F.todayISO(), index: wreview.index, decisions: YX.util.clone(wreview.decisions) };
    YX.save();
    ui.back();
    ui.toast('已记在第 ' + (wreview.index + 1) + ' 个词，下次从这里继续');
  };
  YX.actions.wordBackToday = function(){ ui.navigate('today'); };
  YX.actions.wordNextGroup = function(){
    var due = P.dueWordGroups();
    if(!due.length){ ui.toast('今天没有其他待复习的单词组'); return; }
    wreview = null;
    wreviewKey = '';
    ui.navigate('wordReview', { id: due[0].group.id }, { replace: true });
  };
  YX.actions.openWordExamDialog = function(){
    var current = YX.state.wordExamISO;
    ui.dialog({
      title: '六级考试日期',
      message: '复习节点会截止到考试前一天；修改后，已完成的复习记录不会删除。',
      html: '<div class="field" style="margin-bottom:0"><label class="field-label" for="wordExamDate">考试日期</label>'
        + '<input class="input" type="date" id="wordExamDate" value="' + current + '"></div>',
      actions: [
        { label: '取消', className: 'btn-ghost' },
        { label: '保存', className: 'btn-primary', onClick: function(overlay){
          var v = overlay.querySelector('#wordExamDate').value;
          if(!v){ ui.toast('请选择日期'); return false; }
          YX.state.wordExamISO = v;
          YX.save();
          ui.toast('六级考试日期已更新');
          ui.rerender();
        } }
      ]
    });
  };
})();
