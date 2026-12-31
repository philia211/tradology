<script>(function(){
  /* One entrance for every screen, from the stylesheet: .tz-stag on a screen's block container
     runs tzRise on its children, 12px rise, fade, 80ms apart, 220ms each, capped at 8.
     It is a CSS animation, so it starts on the element's first paint: no frame ever shows the
     blocks at full opacity and then blanks them, and only opacity and transform move. */
  var key = '';

  function visible(el){
    if (!el) return false;
    var r = el.getBoundingClientRect();
    return r.width > 2 && r.height > 2;
  }

  function target(){
    var gate = document.querySelector('#tz-gate');
    if (visible(gate)) return {name: 'gate', el: gate.querySelector('.g-in') || gate};

    var acc = document.querySelector('.tz-acc');
    if (visible(acc)) {
      var picker = acc.querySelector('.tz-avp');
      if (visible(picker)) {
        var grid = picker.querySelector('.tz-avp-grid');
        if (grid) return {name: 'acc:picker', el: grid};
      }
      var wrap = acc.querySelector('.tz-acc-body') || acc.querySelector('.tz-acc-head') || acc;
      return {name: 'acc', el: wrap};
    }

    var main = document.querySelector('.root > .main');
    if (!main) return null;
    var node = main.querySelector('.A3-index') || main.querySelector('.page-fade') || main;
    var guard = 0;
    while (node.children.length === 1 && node.children[0].children.length > 1 && guard++ < 4) node = node.children[0];
    return {name: 'main:' + (location.hash || '').split('/').slice(0, 4).join('/'), el: node};
  }

  function mark(){
    var t = target();
    if (!t || !t.el) return false;
    if (t.name === key) {
      /* the app may re-render the same screen with fresh nodes; mark them so they still arrive */
      if (!t.el.classList.contains('tz-stag')) { t.el.classList.add('tz-stag'); return true; }
      return false;
    }
    key = t.name;
    t.el.classList.remove('tz-stag');
    void t.el.offsetWidth;              /* restart the animation on a screen that reuses its wrapper */
    t.el.classList.add('tz-stag');
    return true;
  }

  function whenReady(){
    var tries = 0;
    (function wait(){
      tries++;
      if (mark()) return;
      if (tries > 45) return;
      requestAnimationFrame(wait);
    })();
  }

  whenReady();
  window.addEventListener('hashchange', function(){ key = ''; whenReady(); });

  var queued = false;
  function queue(){
    if (queued) return;
    queued = true;
    requestAnimationFrame(function(){ queued = false; mark(); });
  }
  var mo = new MutationObserver(function(muts){
    for (var i = 0; i < muts.length; i++) {
      var m = muts[i];
      if (m.type === 'attributes' && m.target && m.target.classList && m.target.classList.contains('side')) continue;
      queue();
      return;
    }
  });
  mo.observe(document.documentElement, {childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'open']});
})();</script>

/* 31 Dec: any tap outside the chart sheet's own frame closes it, whatever element happens to
   be under the finger (the dimmed page, a fade layer, an overflowing tip). The close goes
   through the sheet's own ✕, so the closing motion is the one it always had. */
(function(){
  function outsideClose(e){
    var sheet = document.querySelector('.DB-modal .DB-sheet');
    if (!sheet) return;
    var t = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]) || e;
    if (typeof t.clientX !== 'number') return;
    var r = sheet.getBoundingClientRect();
    if (t.clientX < r.left || t.clientX > r.right || t.clientY < r.top || t.clientY > r.bottom) {
      var x = document.querySelector('.DB-modal .DB-x');
      if (x) { try { x.click(); } catch(err){} }
    }
  }
  document.addEventListener('pointerdown', outsideClose, true);
  document.addEventListener('touchstart', outsideClose, {capture: true, passive: true});
})();
