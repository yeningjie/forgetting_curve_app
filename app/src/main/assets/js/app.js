/* ============================================================
   忆曲线 · 启动与全局交互
   ============================================================ */
(function(){
  'use strict';
  var YX = window.YX, ui = YX.ui;

  YX.actions = YX.actions || {};

  YX.actions.tab = function(ds){
    var name = ds.tab;
    if(!name || !YX.routes[name] || !YX.routes[name].root) return;
    ui.navigate(name, {}, { replace: ui.current().name === name });
  };
  YX.actions.back = function(){ ui.back(); };

  document.addEventListener('click', function(e){
    var el = e.target.closest ? e.target.closest('[data-action]') : null;
    if(!el) return;
    if(el.disabled) return;
    var name = el.getAttribute('data-action');
    var fn = YX.actions[name];
    if(!fn){
      console.warn('未找到动作：' + name);
      return;
    }
    e.preventDefault();
    try{
      fn(el.dataset || {}, el, e);
    }catch(err){
      console.error('action error: ' + name, err);
      ui.toast('操作失败：' + (err && err.message ? err.message : '请重试'));
    }
  });

  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape'){
      if(document.querySelector('#modalRoot .overlay')){
        ui.closeDialog();
        return;
      }
    }
  });

  window.androidBack = function(){
    var modal = document.querySelector('#modalRoot .overlay');
    if(modal){ ui.closeDialog(); return true; }
    var stack = ui.stack();
    if(stack.length > 1){ ui.back(); return true; }
    return false;
  };

  YX.load();
  YX.focus.cleanupOldSessions();
  var lastRolloverDay = YX.fmt.todayISO();
  var autoMoved = YX.plan.shelveStaleOverdue();

  /* 如果倒计时已经在页面关闭期间完成，回到应用时先记入学习记录 */
  var active = YX.state.focusActive;
  if(active && active.mode === 'countdown' && active.targetSec > 0){
    var elapsed = YX.focus.activeElapsedMs(active);
    if(elapsed >= active.targetSec * 1000){
      var finished = YX.focus.finish();
      setTimeout(function(){
        if(finished) ui.toast('倒计时已结束，记录了 ' + YX.fmt.minutesText(finished.seconds));
      }, 400);
    }
  }

  ui.navigate('today', {}, { replace: true });
  if(YX.i18n) YX.i18n.start();
  YX.notify.schedule();

  var curSem = YX.data.currentSemester();
  if(curSem && !curSem.archivedAt && curSem.endISO && curSem.endISO < YX.fmt.todayISO()){
    setTimeout(function(){
      ui.toast('当前学期已到结束日期，可到课程页确认是否结束学期');
    }, 700);
  }
  if(autoMoved){
    setTimeout(function(){
      ui.toast('有 ' + autoMoved + ' 项逾期任务已移入「课程 → 逾期任务」');
    }, 1400);
  }

  /* 全局检查倒计时：即使用户不在自习页，也会按时结束并记录 */
  setInterval(function(){
    var today = YX.fmt.todayISO();
    if(today !== lastRolloverDay){
      lastRolloverDay = today;
      YX.focus.cleanupOldSessions();
      var moved = YX.plan.shelveStaleOverdue();
      if(moved){
        ui.refreshChrome();
        ui.toast('有 ' + moved + ' 项逾期任务已移入「课程 → 逾期任务」');
        var curName = ui.current().name;
        if(curName === 'today' || curName === 'wordManage' || curName === 'courses' || curName === 'overdueTasks') ui.rerender();
      }
    }
    var a = YX.state.focusActive;
    if(!a || a.mode !== 'countdown' || !a.running || !a.targetSec) return;
    var elapsed = YX.focus.activeElapsedMs(a);
    if(elapsed < a.targetSec * 1000) return;
    var session = YX.focus.finish();
    if(!session) return;
    ui.refreshChrome();
    if(ui.current().name === 'focus') ui.rerender();
    if(document.querySelector('#modalRoot .overlay')){
      ui.toast('专注完成，记录了 ' + YX.fmt.minutesText(session.seconds));
    }else{
      ui.dialog({
        title: '完成一次专注',
        message: '这次专注了 ' + YX.fmt.minutesText(session.seconds) + '，已经记录到学习记录里。',
        actions: [{ label: '好的', className: 'btn-primary' }]
      });
    }
  }, 1000);
})();
