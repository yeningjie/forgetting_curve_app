/* ============================================================
   自习 · 正计时 / 倒计时 / 学习记录
   ============================================================ */
(function(){
  'use strict';
  var YX = window.YX, ui = YX.ui, D = YX.data, F = YX.fmt, E = YX.util.esc;

  var mode = 'countdown';
  var preset = 25;
  var recordsView = 'day';
  var recordsAnchorISO = '';
  var tickHandle = null;
  var RING_R = 104;
  var RING_C = 2 * Math.PI * RING_R;

  function emptyState(mark, title, desc, actions){
    return '<div class="empty"><div class="empty-mark">' + ui.icon(mark) + '</div>'
      + '<p><b style="font-size:14px;color:var(--ink)">' + title + '</b><br>' + desc + '</p>'
      + (actions || '') + '</div>';
  }
  function currentActive(){ return YX.state.focusActive; }
  function sessionLabelOptions(){
    var active = D.activeCourses();
    return '<option value="none">不关联内容</option>'
      + '<option value="words">六级单词</option>'
      + (active.length ? '<option value="course">选择课程</option>' : '')
      + '<option value="custom">自定义</option>';
  }
  function activeRing(active){
    var elapsed = YX.focus.activeElapsedMs(active);
    var targetMs = (Number(active.targetSec) || 0) * 1000;
    var pct;
    if(active.mode === 'countdown' && targetMs > 0){
      pct = Math.min(1, elapsed / targetMs);
    }else{
      pct = (elapsed / 3600000) % 1;
    }
    return { elapsed: elapsed, pct: pct, offset: RING_C * (1 - pct) };
  }
  function ringHtml(active){
    var info = activeRing(active);
    var paused = !active.running;
    var remain = active.mode === 'countdown' ? YX.focus.activeRemainingSec(active) : Math.floor(info.elapsed / 1000);
    return '<div class="timer-ring' + (paused ? ' paused' : '') + '">'
      + '<svg viewBox="0 0 236 236"><circle class="ring-bg" cx="118" cy="118" r="' + RING_R + '"></circle>'
      + '<circle class="ring-fg" id="timerRing" cx="118" cy="118" r="' + RING_R + '" stroke-dasharray="' + RING_C + '" stroke-dashoffset="' + info.offset + '"></circle></svg>'
      + '<div class="ring-center"><div class="timer-num" id="timerNum">' + F.clockText(remain) + '</div>'
      + '<div class="timer-state" id="timerState">' + (paused ? '已暂停 · 暂停时间不计入' : (active.mode === 'countdown' ? '倒计时中' : '正计时中')) + '</div>'
      + '<div class="timer-label" id="timerLabel">' + E(YX.focus.labelText(active)) + '</div></div></div>';
  }

  function activeView(active){
    return '<div>'
      + '<div class="focus-hero" style="text-align:center;padding-top:18px">'
      + '<div class="fh-label">' + (active.mode === 'countdown' ? '倒计时专注' : '正计时专注') + '</div>'
      + ringHtml(active)
      + '<div class="fh-sub" style="margin-top:12px">' + (active.running ? '离开页面后回来，时间仍会接着计算' : '暂停中，点击继续') + '</div>'
      + '</div>'
      + '<div class="btn-row" style="margin-top:14px">'
      + (active.running
        ? '<button class="btn btn-outline" style="flex:1" data-action="focusPause">' + ui.icon('pause') + '暂停</button>'
        : '<button class="btn btn-primary" style="flex:1" data-action="focusResume">' + ui.icon('play') + '继续</button>')
      + '<button class="btn btn-tonal" style="flex:1" data-action="focusEnd">' + ui.icon('stop') + '结束本次</button>'
      + '</div>'
      + '<div class="info-box" style="margin-top:14px">只有专注中的时间会记录；暂停时间不计入。结束后可在「学习记录」里查看每日、每周和每月投入。</div>'
      + '</div>';
  }

  function setupView(){
    var todaySec = YX.focus.todayFocusSec();
    var weekSec = YX.focus.weekFocusSec();
    var activeCourses = D.activeCourses();
    return '<div>'
      + '<div class="focus-hero"><div class="row-between"><div>'
      + '<div class="fh-label">今日累计学习</div><div class="fh-big">' + F.minutesText(todaySec) + '</div>'
      + '<div class="fh-sub">按本地日期累计 · 跨午夜会自动拆分</div></div>'
      + '<div class="type-mark" style="background:#fff;width:46px;height:46px">' + ui.icon('clock') + '</div></div>'
      + '<div class="fh-grid"><div class="fh-cell"><span>本周累计</span><b>' + F.minutesText(weekSec) + '</b></div>'
      + '<div class="fh-cell"><span>今天专注次数</span><b>' + YX.focus.sessionsOnDate(F.todayISO()).length + ' 次</b></div></div></div>'
      + '<div class="seg" style="margin-top:16px">'
      + '<button class="' + (mode === 'countdown' ? 'active' : '') + '" data-action="focusMode" data-mode="countdown">倒计时</button>'
      + '<button class="' + (mode === 'stopwatch' ? 'active' : '') + '" data-action="focusMode" data-mode="stopwatch">正计时</button></div>'
      + '<div class="card" style="margin-top:10px">'
      + (mode === 'countdown'
        ? '<div class="card-title">选择专注时长</div><div class="preset-row" style="margin-top:10px">'
          + [25, 45, 60].map(function(m){
              return '<button class="preset' + (preset === m ? ' active' : '') + '" data-action="focusPreset" data-min="' + m + '">' + m + ' 分钟</button>';
            }).join('') + '</div>'
          + '<div class="custom-min"><input class="input" id="customMinutes" type="number" min="1" max="180" placeholder="自定义分钟数" inputmode="numeric">'
          + '<span class="small muted">分钟</span></div>'
        : '<div class="card-title">正计时</div><div class="card-sub">点击开始后记录实际学习时长，结束时手动停止。开始后仍可暂停。</div>')
      + '<div class="field" style="margin-top:16px;margin-bottom:0"><label class="field-label" for="focusLabelType">学习内容（可选）</label>'
      + '<select class="select" id="focusLabelType">' + sessionLabelOptions() + '</select>'
      + '<div id="focusCourseBlock" hidden style="margin-top:9px"><select class="select" id="focusCoursePick">'
      + activeCourses.map(function(c){ return '<option value="' + c.id + '">' + E(c.name) + '</option>'; }).join('')
      + (activeCourses.length ? '' : '<option value="">暂无进行中的课程</option>') + '</select></div>'
      + '<div id="focusCustomBlock" hidden style="margin-top:9px"><input class="input" id="focusCustomLabel" maxlength="30" placeholder="例如：整理笔记"></div>'
      + '</div>'
      + '<button class="btn btn-primary btn-wide" style="margin-top:18px" data-action="focusStart">' + ui.icon('play') + '开始专注</button>'
      + '</div>'
      + '<div class="section-head"><span class="section-title">最近记录</span>'
      + '<button class="link" data-action="openFocusRecords">全部记录</button></div>'
      + recentList()
      + '</div>';
  }

  function recentList(){
    var list = YX.focus.recentSessions(3);
    if(!list.length){
      return '<div class="card soft"><div class="card-sub" style="margin:0">还没有自习记录。开始第一次专注后，这里会显示时长与内容。</div></div>';
    }
    return '<div class="card flush">' + list.map(function(s){
      return '<div class="record-row"><div class="record-icon">' + ui.icon(s.mode === 'countdown' ? 'hourglass' : 'clock') + '</div>'
        + '<div class="record-main"><div class="record-title">' + E(YX.focus.labelText(s)) + '</div>'
        + '<div class="record-sub">' + F.fmtMD(F.toISO(new Date(s.startTs))) + ' · ' + F.timeHM(s.startTs) + ' – ' + F.timeHM(s.endTs) + '</div></div>'
        + '<div class="record-dur">' + F.minutesText(s.seconds) + '</div></div>';
    }).join('') + '</div>';
  }

  /* ---------------- 自习首页 ---------------- */
  YX.views.focus = {
    topbar: function(){
      return {
        title: '自习',
        sub: '专注计时与学习记录',
        actions: '<button class="tb-btn" data-action="openFocusRecords" aria-label="学习记录">' + ui.icon('chart') + '</button>'
          + '<button class="tb-btn" data-action="openProfile" aria-label="我的"><span class="avatar">忆</span></button>'
      };
    },
    render: function(){
      var active = currentActive();
      return '<div>' + (active ? activeView(active) : setupView()) + '</div>';
    },
    mount: function(){
      if(tickHandle){ clearInterval(tickHandle); tickHandle = null; }
      var labelType = document.getElementById('focusLabelType');
      var courseBlock = document.getElementById('focusCourseBlock');
      var customBlock = document.getElementById('focusCustomBlock');
      function syncLabel(){
        if(!labelType) return;
        var v = labelType.value;
        if(courseBlock) courseBlock.hidden = v !== 'course';
        if(customBlock) customBlock.hidden = v !== 'custom';
        if(v === 'course'){
          var pick = document.getElementById('focusCoursePick');
          if(pick && !pick.value){
            var first = D.activeCourses()[0];
            if(first) pick.value = first.id;
          }
        }
      }
      if(labelType){ labelType.addEventListener('change', syncLabel); syncLabel(); }
      var active = currentActive();
      if(!active) return;
      tickHandle = setInterval(function(){
        if(ui.current().name !== 'focus'){
          clearInterval(tickHandle);
          tickHandle = null;
          return;
        }
        var a = currentActive();
        if(!a) return;
        var info = activeRing(a);
        var remain = a.mode === 'countdown' ? YX.focus.activeRemainingSec(a) : Math.floor(info.elapsed / 1000);
        var num = document.getElementById('timerNum');
        var ring = document.getElementById('timerRing');
        if(num) num.textContent = F.clockText(remain);
        if(ring) ring.setAttribute('stroke-dashoffset', info.offset);
      }, 500);
    },
    unmount: function(){
      if(tickHandle){ clearInterval(tickHandle); tickHandle = null; }
    }
  };

  /* ---------------- 学习记录 ---------------- */
  YX.views.focusRecords = {
    topbar: function(){ return { title: '学习记录' }; },
    render: function(){
      var tabs = [ { k: 'day', l: '日' }, { k: 'week', l: '周' }, { k: 'month', l: '月' } ];
      var td = F.durationParts(YX.focus.todayFocusSec());
      var tw = F.durationParts(YX.focus.weekFocusSec());
      var tm = F.durationParts(YX.focus.monthFocusSec());
      var stats = '<div class="stat-grid" style="margin-bottom:14px">'
        + '<div class="stat today"><span>今日</span><b>' + td.v + '</b><small>' + td.u + '</small></div>'
        + '<div class="stat later"><span>本周</span><b>' + tw.v + '</b><small>' + tw.u + '</small></div>'
        + '<div class="stat"><span>本月</span><b>' + tm.v + '</b><small>' + tm.u + '</small></div></div>';
      var seg = '<div class="seg" style="margin-bottom:14px">' + tabs.map(function(t){
        return '<button class="' + (recordsView === t.k ? 'active' : '') + '" data-action="recordsView" data-view="' + t.k + '">' + t.l + '</button>';
      }).join('') + '</div>';
      var content = recordsView === 'day' ? dayView() : recordsView === 'week' ? weekView() : monthView();
      return '<div>' + stats + seg + '<div class="card-sub" style="margin:-4px 0 12px">计时记录只保留本月和上月，更早的会在每月自动清理。</div>' + content + '</div>';
    }
  };

  function datesWithSessions(){
    var map = {};
    YX.state.focusSessions.forEach(function(s){
      var m = YX.focus.sessionDaySeconds(s);
      Object.keys(m).forEach(function(d){ map[d] = true; });
    });
    return Object.keys(map).sort().reverse();
  }
  function dayRows(date, showDelete){
    var rows = YX.focus.sessionsOnDate(date);
    if(!rows.length) return '';
    return rows.map(function(x){
      var s = x.session;
      return '<div class="record-row"><div class="record-icon">' + ui.icon(s.mode === 'countdown' ? 'hourglass' : 'clock') + '</div>'
        + '<div class="record-main"><div class="record-title">' + E(YX.focus.labelText(s)) + '</div>'
        + '<div class="record-sub">' + F.timeHM(s.startTs) + ' – ' + F.timeHM(s.endTs) + ' · ' + (s.mode === 'countdown' ? '倒计时' : '正计时') + '</div></div>'
        + '<div class="row" style="gap:8px"><span class="record-dur">' + F.minutesText(x.seconds) + '</span>'
        + (showDelete ? '<button class="btn-icon danger" data-action="deleteSession" data-id="' + s.id + '" aria-label="删除记录">' + ui.icon('trash') + '</button>' : '')
        + '</div></div>';
    }).join('');
  }
  function dayListHtml(dates){
    if(!dates.length){
      return emptyState('clock', '还没有学习记录', '完成一次专注后，这里会按日期记录时长。',
        '<button class="btn btn-sm btn-primary" data-action="tab" data-tab="focus">开始自习</button>');
    }
    return dates.map(function(d){
      var sec = YX.focus.secondsOnDate(d);
      return '<div class="card flush" style="margin-bottom:11px">'
        + '<div class="row-between" style="padding:13px 15px;border-bottom:1px solid var(--line)">'
        + '<div><div class="card-title">' + F.fmtMDW(d) + '</div><div class="card-sub">' + F.minutesText(sec) + '</div></div>'
        + '<span class="badge ' + (d === F.todayISO() ? 'today' : 'future') + '">' + (d === F.todayISO() ? '今天' : F.minutesText(sec)) + '</span></div>'
        + dayRows(d, true) + '</div>';
    }).join('');
  }
  function dayView(){
    var dates = datesWithSessions().filter(function(d){ return d <= F.todayISO(); });
    return '<div class="section-head" style="margin-top:0"><span class="section-title">每日记录</span>'
      + '<span class="section-note">可删除误记的记录</span></div>' + dayListHtml(dates);
  }
  function periodNav(label, deltaUnit){
    return '<div class="row-between" style="margin-bottom:10px">'
      + '<button class="btn-icon plain" data-action="recordsShift" data-delta="-1" aria-label="上一段时间">' + ui.icon('chevronLeft') + '</button>'
      + '<div style="text-align:center"><div class="card-title">' + label + '</div>'
      + '<div class="tiny muted">' + (deltaUnit || '') + '</div></div>'
      + '<button class="btn-icon plain" data-action="recordsShift" data-delta="1" aria-label="下一段时间">' + ui.icon('chevronRight') + '</button>'
      + '</div>';
  }
  function weekView(){
    var anchor = recordsAnchorISO || F.todayISO();
    var start = F.startOfWeekISO(anchor);
    var end = F.endOfWeekISO(start);
    var days = [];
    for(var i = 0; i < 7; i++) days.push(F.addDaysISO(start, i));
    var total = YX.focus.secondsRange(start, end);
    var max = 1;
    days.forEach(function(d){ max = Math.max(max, YX.focus.secondsOnDate(d)); });
    var bars = '<div class="bar-chart">' + days.map(function(d){
      var sec = YX.focus.secondsOnDate(d);
      var h = Math.max(3, Math.round(sec / max * 100));
      return '<div class="bar-col"><div class="bar' + (sec > 0 ? ' has' : '') + '" style="height:' + h + '%"></div>'
        + '<span>' + '日一二三四五六'[F.fromISO(d).getDay()] + '</span></div>';
    }).join('') + '</div>';
    var nav = periodNav(F.fmtMD(start) + ' – ' + F.fmtMD(end), '周一到周日');
    if(total === 0){
      return nav + emptyState('clock', '这一周还没有学习记录', '回到自习开始一次专注，记录会按本地日期累计。',
        '<button class="btn btn-sm btn-primary" data-action="tab" data-tab="focus">去自习</button>');
    }
    return nav + '<div class="card"><div class="row-between"><div><div class="card-title">这一周专注</div>'
      + '<div class="card-sub">' + F.minutesText(total) + '</div></div></div><div style="margin-top:14px">' + bars + '</div></div>'
      + '<div class="card" style="margin-top:12px"><div class="card-title">学习时段分布</div>'
      + hourChartHtml(start, end) + '</div>'
      + '<div class="section-head"><span class="section-title">这一周明细</span></div>'
      + dayListHtml(days.slice().reverse().filter(function(d){ return YX.focus.secondsOnDate(d) > 0; }));
  }
  function monthView(){
    var anchor = recordsAnchorISO || F.todayISO();
    var start = F.monthStartISO(anchor);
    var end = F.monthEndISO(anchor);
    var days = Number(end.slice(8, 10));
    var first = F.fromISO(start).getDay();
    var total = YX.focus.secondsRange(start, end);
    var nav = periodNav(start.slice(0, 4) + ' 年 ' + Number(start.slice(5, 7)) + ' 月', '按自然月统计');
    if(total === 0){
      return nav + emptyState('clock', '这个月还没有学习记录', '开始一次专注后，日历会按每天时长着色。',
        '<button class="btn btn-sm btn-primary" data-action="tab" data-tab="focus">去自习</button>');
    }
    var cells = '';
    for(var i = 0; i < first; i++) cells += '<div class="month-cell blank"></div>';
    for(var d = 1; d <= days; d++){
      var iso = start.slice(0, 8) + F.pad2(d);
      var sec = YX.focus.secondsOnDate(iso);
      var lvl = sec === 0 ? '' : sec < 900 ? 'l1' : sec < 1800 ? 'l2' : sec < 3600 ? 'l3' : 'l4';
      cells += '<div class="month-cell ' + lvl + (iso === F.todayISO() ? ' today' : '') + '">' + d
        + (sec > 0 ? '<b>' + Math.round(sec / 60) + '′</b>' : '') + '</div>';
    }
    return nav + '<div class="card"><div class="row-between"><div><div class="card-title">这个月专注</div>'
      + '<div class="card-sub">' + F.minutesText(total) + '</div></div></div>'
      + '<div class="month-head" style="margin-top:14px"><span>日</span><span>一</span><span>二</span><span>三</span><span>四</span><span>五</span><span>六</span></div>'
      + '<div class="month-grid">' + cells + '</div></div>'
      + '<div class="card" style="margin-top:12px"><div class="card-title">学习时段分布</div>'
      + hourChartHtml(start, end) + '</div>'
      + '<div class="section-head"><span class="section-title">这个月明细</span></div>'
      + dayListHtml(datesWithSessions().filter(function(d){ return d >= start && d <= end; }));
  }
  function hourChartHtml(from, to){
    var buckets = YX.focus.hourBuckets(from, to);
    var max = 1;
    buckets.forEach(function(v){ max = Math.max(max, v); });
    return '<div class="hour-chart" style="margin-top:10px">' + buckets.map(function(v){
      return '<i class="' + (v > 0 ? 'has' : '') + '" style="height:' + Math.max(2, Math.round(v / max * 100)) + '%" title="' + F.minutesText(v) + '"></i>';
    }).join('') + '</div><div class="hour-axis"><span>0:00</span><span>6:00</span><span>12:00</span><span>18:00</span><span>23:00</span></div>';
  }

  /* ---------------- 动作 ---------------- */
  YX.actions = YX.actions || {};
  YX.actions.focusMode = function(ds){ mode = ds.mode || 'countdown'; ui.rerender(); };
  YX.actions.focusPreset = function(ds){
    preset = Number(ds.min) || 25;
    var el = document.getElementById('customMinutes');
    if(el) el.value = '';
    ui.rerender();
  };
  YX.actions.focusStart = function(){
    var active = currentActive();
    if(active){ ui.toast('已经有一段专注正在进行'); return; }
    var targetSec = 0;
    if(mode === 'countdown'){
      var custom = document.getElementById('customMinutes');
      var customVal = custom ? Number(custom.value) : 0;
      var minutes = customVal > 0 ? customVal : preset;
      if(!minutes || minutes < 1 || minutes > 180){ ui.toast('请选择 1–180 分钟的专注时长'); return; }
      targetSec = Math.round(minutes * 60);
    }
    var typeEl = document.getElementById('focusLabelType');
    var type = typeEl ? typeEl.value : 'none';
    var labelType = 'none', labelId = '', label = '';
    if(type === 'words'){ labelType = 'words'; label = '六级单词'; }
    else if(type === 'custom'){
      var input = document.getElementById('focusCustomLabel');
      label = input ? input.value.trim() : '';
      if(!label){ ui.toast('请填写自定义学习内容，或选择不关联内容'); if(input) input.focus(); return; }
      labelType = 'custom';
    }else if(type === 'course'){
      var pick = document.getElementById('focusCoursePick');
      var courseId = pick ? pick.value : '';
      var c = D.courseById(courseId);
      if(!c){ ui.toast('请选择课程'); return; }
      labelType = 'course';
      labelId = courseId;
      label = c.name;
    }
    YX.focus.start(mode, targetSec, labelType, labelId, label);
    ui.refreshChrome();
    ui.rerender();
  };
  YX.actions.focusPause = function(){
    if(!currentActive()) return;
    YX.focus.pause();
    ui.rerender();
  };
  YX.actions.focusResume = function(){
    if(!currentActive()) return;
    YX.focus.resume();
    ui.rerender();
  };
  YX.actions.focusEnd = function(){
    var a = currentActive();
    if(!a) return;
    var elapsed = YX.focus.activeElapsedMs(a);
    var text = F.minutesText(Math.floor(elapsed / 1000));
    ui.confirm({
      title: '结束本次专注？',
      message: '本次已专注 ' + text + '，结束后会记录到学习记录里。',
      confirmText: '结束并记录', danger: false,
      onConfirm: function(){
        var session = YX.focus.finish();
        ui.refreshChrome();
        ui.rerender();
        if(session){
          ui.dialog({
            title: '专注完成',
            message: '记录了 ' + F.minutesText(session.seconds) + ' 学习时间，辛苦了。',
            actions: [{ label: '好的', className: 'btn-primary' }]
          });
        }
      }
    });
  };
  YX.actions.openFocusRecords = function(){ recordsView = 'day'; recordsAnchorISO = F.todayISO(); ui.navigate('focusRecords'); };
  YX.actions.recordsView = function(ds){ recordsView = ds.view || 'day'; recordsAnchorISO = F.todayISO(); ui.rerender(); };
  YX.actions.recordsShift = function(ds){
    var delta = Number(ds.delta) || 0;
    if(recordsView === 'week'){
      recordsAnchorISO = F.addDaysISO(recordsAnchorISO || F.todayISO(), delta * 7);
    }else if(recordsView === 'month'){
      var d = F.fromISO(recordsAnchorISO || F.todayISO());
      var nd = new Date(d.getFullYear(), d.getMonth() + delta, 1);
      recordsAnchorISO = F.toISO(nd);
    }
    ui.rerender();
  };
  YX.actions.deleteSession = function(ds){
    ui.confirm({
      title: '删除这条学习记录？',
      message: '如果这是一条误记的时长，删除后统计会同步减少。',
      confirmText: '删除', danger: true,
      onConfirm: function(){ YX.removeSession(ds.id); ui.toast('记录已删除'); ui.rerender(); }
    });
  };
})();
