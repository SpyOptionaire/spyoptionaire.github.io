/* Module quiz: answers checked in the browser; the best score is remembered in this browser only. */
(function () {
  'use strict';
  var box = document.getElementById('quiz'), Q = window.QUIZ;
  if (!box || !Q || !Q.length) return;
  var slug = box.getAttribute('data-slug'), got = 0, done = 0;
  function el(t, c, txt) { var e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; }
  function save() { try { var k = 'spyo_quiz_' + slug, prev = +(localStorage.getItem(k) || 0); if (got > prev) localStorage.setItem(k, String(got)); } catch (e) {} }
  var score = el('p', 'qscore');
  Q.forEach(function (q, i) {
    var card = el('div', 'qcard'); card.appendChild(el('p', 'qq', (i + 1) + '. ' + q.q));
    var why = el('p', 'qwhy'); why.hidden = true;
    var order = q.a.map(function (_, k) { return k; });
    for (var k = order.length - 1; k > 0; k--) { var r = Math.floor(Math.random() * (k + 1)), t = order[k]; order[k] = order[r]; order[r] = t; }
    var correctPos = order.indexOf(q.c);
    order.map(function (k) { return q.a[k]; }).forEach(function (opt, j) {
      var b = el('button', 'qopt', opt); b.type = 'button';
      b.addEventListener('click', function () {
        if (card.classList.contains('answered')) return;
        card.classList.add('answered'); done++;
        var ok = j === correctPos; if (ok) got++;
        b.classList.add(ok ? 'right' : 'wrong');
        if (!ok) card.querySelectorAll('.qopt')[correctPos].classList.add('right');
        why.textContent = (ok ? 'Right. ' : 'Not quite. ') + q.w; why.hidden = false;
        if (done === Q.length) { score.textContent = 'You got ' + got + ' of ' + Q.length + '.' + (got === Q.length ? ' Nice work.' : ' Re-read the parts you missed, then try again.'); save(); }
      });
      card.appendChild(b);
    });
    card.appendChild(why); box.appendChild(card);
  });
  box.appendChild(score);
  var again = el('button', 'lnk', 'Start over'); again.type = 'button';
  again.addEventListener('click', function () { location.reload(); });
  box.appendChild(again);
})();
(function () {   // the Education hub: tick the modules whose quiz was passed in this browser
  var mods = document.querySelectorAll('.mod[data-slug]');
  if (!mods.length) return;
  try { mods.forEach(function (m) { var v = +(localStorage.getItem('spyo_quiz_' + m.getAttribute('data-slug')) || 0); if (v >= 4) m.classList.add('passed'); }); } catch (e) {}
})();
