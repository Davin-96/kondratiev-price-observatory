/* ============================================================
 * enhance.js — 康波观测台动效增强层（anime.js v5）
 * 设计原则：零侵入。不修改 app.js 的业务逻辑与 onclick 绑定，
 * 全部通过事件委托 + CSS 变量动画实现，可整体删除而不影响功能。
 * ============================================================ */
(function () {
  'use strict';
  var anime = window.anime;
  if (!anime) return; // 库缺失时静默降级，页面功能不受影响

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return; // 尊重系统「减少动画」设置

  var A = anime.animate, TL = anime.createTimeline, ST = anime.stagger, SPR = anime.spring;

  /* 1. 入场：分区交错淡入上浮 */
  function intro() {
    var groups = [
      '.head',
      '.statusbar',
      '#controlCard',
      '#chartCard',
      '.wrap > .card:not(#controlCard):not(#chartCard)',
      '.disc'
    ];
    groups = groups.filter(function (sel) { return document.querySelector(sel); });
    A(groups, {
      opacity: [0, 1],
      y: [18, 0],
      duration: 720,
      ease: 'outExpo',
      delay: ST(90, { start: 60 })
    });

    var sub = document.querySelector('.sub');
    if (sub) A(sub, { opacity: [0, 1], x: [-10, 0], duration: 800, delay: 220, ease: 'outExpo' });

    // 状态脉冲点呼吸：app.js 实时更新会重建该节点，故用 CSS keyframes
    // （选择器匹配对新节点自动生效），比 anime 绑定单次节点更稳健
    var st = document.createElement('style');
    st.textContent = '@keyframes kcardBreathe{0%,100%{transform:scale(1);opacity:1}'
      + '50%{transform:scale(1.55);opacity:.45}}'
      + '.statusbar .pulse{animation:kcardBreathe 1.9s ease-in-out infinite !important;}';
    document.head.appendChild(st);

    window.__ENHANCE__ = true; // 执行标记，便于自动化验证
  }

  /* 2. 按钮点击弹性 + 涟漪（pointerdown 不冲突 onclick） */
  document.addEventListener('pointerdown', function (e) {
    var btn = e.target.closest && e.target.closest('button');
    if (!btn || btn.disabled) return;
    A(btn, { scale: [1, 0.94], duration: 130, ease: 'outQuad', autoplay: true,
      onComplete: function () { A(btn, { scale: [0.94, 1], duration: 260, ease: SPR({ bounce: 0.65 }) }); }
    });
    var r = document.createElement('span');
    r.className = 'ripple';
    var rect = btn.getBoundingClientRect();
    var d = Math.max(rect.width, rect.height);
    r.style.width = r.style.height = d + 'px';
    r.style.left = (e.clientX - rect.left - d / 2) + 'px';
    r.style.top = (e.clientY - rect.top - d / 2) + 'px';
    btn.appendChild(r);
    setTimeout(function () { if (r.parentNode) r.parentNode.removeChild(r); }, 620);
  });

  /* 3. Seg 切换强调（观察 app.js 切换的 .on 类） */
  function watchSeg() {
    document.querySelectorAll('.seg').forEach(function (seg) {
      var last = seg.querySelector('button.on');
      var ob = new MutationObserver(function () {
        var cur = seg.querySelector('button.on');
        if (cur && cur !== last) {
          last = cur;
          A(cur, { opacity: [0.55, 1], y: [3, 0], duration: 320, ease: 'outExpo' });
        }
      });
      ob.observe(seg, { subtree: true, attributes: true, attributeFilter: ['class'] });
    });
  }

  /* 4. 品种 chips 交错入场 */
  function chipsIntro() {
    var chips = document.querySelectorAll('#seriesChips .chip');
    if (!chips.length) return;
    A(chips, {
      opacity: [0, 1], y: [10, 0], scale: [0.94, 1],
      duration: 520, ease: 'outExpo', delay: ST(45, { start: 460 })
    });
  }

  /* 5. 主题 / 刷新按钮：统一缩放弹跳 */
  function bounceScale(el) {
    A(el, { scale: [1, 0.82], duration: 120, ease: 'outQuad',
      onComplete: function () {
        A(el, { scale: [0.82, 1.06, 1], duration: 480, ease: SPR({ bounce: 0.7 }) });
      }
    });
  }
  ['themeBtn', 'refreshBtn'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('click', function () { bounceScale(el); });
  });

  function boot() {
    intro();
    watchSeg();
    chipsIntro();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
