/*
 * CIO Landing self-assessments: one shared engine for every assessment.
 *
 * Embed on a page:
 *   <div id="cio-assessment" data-assessment="ai"></div>
 *   <script src="https://ciomkt.github.io/it-maturity-assessment/engine/cio-assessments.js?v=VERSION" defer></script>
 *
 * data-assessment: ai | cyber | debt | maturity
 * data-preview (attribute) or ?preview=1 in the URL: nothing is sent to Attio or analytics.
 *
 * Flow (same for every assessment):
 *   intro -> questions (no contact info needed) -> "your report is ready" form
 *   (first name, last name, work email, number of computers) -> report on screen.
 *   The completed run is sent to the Attio "Website Leads" webhook, which adds the lead,
 *   creates the follow-up task and enrolls them in the report email sequence.
 *
 * Anonymous counts: each step pushes a dataLayer event "cio_assessment" with
 *   cio_action = start | gate_view | complete, cio_assessment = key.
 */
(function () {
  'use strict';

  var CONFIG = {
    webhook: 'https://hooks.attio.com/w/c154bf13-f9a2-4c01-bb12-d59914a39bf7/d1857f1e-7e22-4a9d-9bec-8ce06b94c0f4',
    bookingUrl: 'https://ciolanding.timezest.com/discovery-call/teams-meeting-30',
    salesPhone: '312-858-8886',
    computerRanges: ['1–9', '10–24', '25–49', '50–99', '100–249', '250+'],
    freeDomains: ['gmail.com', 'googlemail.com', 'yahoo.com', 'ymail.com', 'hotmail.com', 'outlook.com', 'live.com',
      'msn.com', 'aol.com', 'icloud.com', 'me.com', 'mac.com', 'proton.me', 'protonmail.com', 'pm.me', 'gmx.com',
      'mail.com', 'zoho.com', 'yandex.com', 'comcast.net', 'att.net', 'sbcglobal.net', 'verizon.net'],
    logo: 'https://www.ciolanding.com/wp-content/uploads/2026/10/CIO-Landing-Logo-440.webp',
    // One scale for every assessment (the Dark Web Scan uses the same one).
    levelMins: [0, 40, 60, 80],
    levelColors: ['#c2362f', '#d98a00', '#0d65ce', '#1f9d6b'],
    // The whole suite, in the order we suggest taking them. Used for "Your Technology Profile".
    suite: [
      { key: 'cyber', name: 'Cybersecurity Readiness', url: '/cybersecurity-self-assessment/', time: '3 minutes' },
      { key: 'darkweb', name: 'Dark Web Scan', url: '/resources/darkweb/', time: '1 minute' },
      { key: 'debt', name: 'Technical Debt', url: '/technical-debt-self-assessment/', time: '3 minutes' },
      { key: 'maturity', name: 'IT Maturity', url: '/maturity/', time: '6 minutes' },
      { key: 'ai', name: 'AI Readiness', url: '/ai-readiness-self-assessment/', time: '3 minutes' }
    ],
    storeKey: 'cio_assessment_results'
  };

  var ASSESSMENTS = /*DATA*/null/*END*/;

  var CSS = /*CSS*/''/*END*/;

  // ---------- helpers ----------
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    attrs = attrs || {};
    Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'text') n.textContent = v;
      else if (k === 'html') n.innerHTML = v;
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  function track(action, key) {
    if (window.CIO_PREVIEW) return;
    try {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: 'cio_assessment', cio_action: action, cio_assessment: key });
    } catch (e) {}
  }
  function levelIndex(pct) { var k = 0; CONFIG.levelMins.forEach(function (m, i) { if (pct >= m) k = i; }); return k; }
  function color(pct) { return CONFIG.levelColors[levelIndex(pct)]; }

  // Results kept in this browser only, so each report can show the whole profile.
  function loadResults() {
    try { return JSON.parse(localStorage.getItem(CONFIG.storeKey) || '{}') || {}; } catch (e) { return {}; }
  }
  function saveResult(key, rec) {
    try { var all = loadResults(); all[key] = rec; localStorage.setItem(CONFIG.storeKey, JSON.stringify(all)); } catch (e) {}
  }

  // ---------- scoring ----------
  function weight(q) { return q.w || 1; }
  function maxPts(q) { return Math.max.apply(null, q.opts.map(function (o) { return o[1]; })); }
  function score(a, answers) {
    var got = 0, max = 0;
    a.questions.forEach(function (q, i) {
      max += maxPts(q) * weight(q);
      var ans = answers[i];
      if (ans && !ans.unsure) got += ans.pts * weight(q);
    });
    return max ? Math.round(got / max * 100) : 0;
  }
  function levelFor(a, pct) {
    var lv = a.levels[0];
    a.levels.forEach(function (l) { if (pct >= l.min) lv = l; });
    return lv;
  }
  function levelLabel(a, lv) { return lv.name; }
  function shortLevel(name) { return String(name).replace(/^Level \d · /, ''); }
  function catScores(a, answers) {
    return a.categories.map(function (name, c) {
      var got = 0, max = 0;
      a.questions.forEach(function (q, i) {
        if (q.cat !== c) return;
        max += maxPts(q) * weight(q);
        var ans = answers[i];
        if (ans && !ans.unsure) got += ans.pts * weight(q);
      });
      return { name: name, pct: max ? Math.round(got / max * 100) : 0 };
    });
  }

  // ---------- report link (answers live in the URL hash) ----------
  function encode(a, answers, lead) {
    var r = answers.map(function (x) { return !x || x.unsure ? 'u' : String(x.idx); }).join('.');
    var p = 'a=' + a.key + '&r=' + r;
    if (lead && lead.first_name) p += '&n=' + encodeURIComponent(lead.first_name);
    if (lead && lead.computers) p += '&c=' + encodeURIComponent(lead.computers);
    return p;
  }
  function decode(a, hash) {
    var h = (hash || '').replace(/^#/, '');
    if (!h) return null;
    var p = {};
    h.split('&').forEach(function (kv) {
      var i = kv.indexOf('=');
      if (i > 0) p[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1));
    });
    if (p.a !== a.key || !p.r) return null;
    var parts = p.r.split('.');
    if (parts.length !== a.questions.length) return null;
    var answers = parts.map(function (s, i) {
      var q = a.questions[i], n = parseInt(s, 10);
      if (isNaN(n) || n < 0 || n >= q.opts.length) return { idx: -1, pts: 0, unsure: true };
      return { idx: n, pts: q.opts[n][1], unsure: false };
    });
    return { answers: answers, first: p.n || '', computers: p.c || '' };
  }

  // ---------- one assessment instance ----------
  function mount(root) {
    var params = new URLSearchParams(location.search);
    var key = root.getAttribute('data-assessment') || params.get('a') || 'ai';
    var a = ASSESSMENTS[key];
    if (!a) { root.textContent = 'Unknown assessment.'; return; }
    var preview = root.hasAttribute('data-preview') || params.get('preview') === '1';
    if (preview) window.CIO_PREVIEW = true;

    var s = { step: -1, answers: [], lead: null, started: false };
    var curScore = 0;
    var wrap = el('div', { class: 'cio-wrap' });
    root.innerHTML = '';
    root.appendChild(wrap);

    function show(card) {
      wrap.innerHTML = '';
      wrap.appendChild(card);
    }
    function scrollTop() {
      var y = root.getBoundingClientRect().top + window.pageYOffset - 120;
      if (window.pageYOffset > y) window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    }

    // intro
    function intro() {
      show(el('div', { class: 'cio-card' }, [
        el('p', { class: 'cio-eyebrow', text: 'Free self-assessment' }),
        el('h2', { class: 'cio-h', text: a.name }),
        el('p', { class: 'cio-p', text: a.intro }),
        el('div', { class: 'cio-actions' }, [
          el('button', { type: 'button', class: 'cio-btn primary', text: 'Start the assessment →', onclick: function () {
            if (!s.started) { s.started = true; track('start', a.key); }
            s.step = 0; question();
          } }),
          el('span', { class: 'cio-fine', text: 'No sign-up to start. ' + a.questions.length + ' questions.' })
        ])
      ]));
    }

    // question screens
    function question() {
      var i = s.step, q = a.questions[i], n = a.questions.length, cur = s.answers[i];
      var nextBtn = el('button', { type: 'button', class: 'cio-btn primary', text: i === n - 1 ? 'See my results →' : 'Next →', disabled: !cur, onclick: next });
      function pick(ans) {
        s.answers[i] = ans;
        question();
      }
      function next() {
        if (!s.answers[i]) return;
        if (i < n - 1) { s.step++; question(); } else { gate(); }
        scrollTop();
      }
      var order = q.opts.map(function (o, k) { return k; }).sort(function (x, y) { return q.opts[y][1] - q.opts[x][1] || x - y; });
      var opts = el('div', { class: 'cio-opts', role: 'radiogroup' }, order.map(function (k) {
        var o = q.opts[k];
        var sel = cur && !cur.unsure && cur.idx === k;
        var label = o[2] ? el('span', { class: 'lbl' }, [el('b', { text: o[0] }), el('span', { class: 'desc', text: o[2] })]) : el('span', { class: 'lbl', text: o[0] });
        return el('button', { type: 'button', role: 'radio', 'aria-checked': sel ? 'true' : 'false', class: 'cio-opt' + (sel ? ' sel' : ''), onclick: function () { pick({ idx: k, pts: o[1], unsure: false }); } },
          [el('span', { class: 'dot' }), label]);
      }));
      var unsure = el('button', { type: 'button', class: 'cio-unsure' + (cur && cur.unsure ? ' sel' : ''), text: 'Not sure', onclick: function () { pick({ idx: -1, pts: 0, unsure: true }); } });
      var why = q.why ? el('div', { class: 'cio-why' }, [el('b', { text: 'Why this matters' }), el('p', { text: q.why })]) : null;
      show(el('div', { class: 'cio-card' }, [
        el('div', { class: 'cio-step' }, [el('span', { text: 'Question ' + (i + 1) + ' of ' + n }), el('span', { class: 'cio-cat', text: a.categories[q.cat] })]),
        el('div', { class: 'cio-progress' }, [el('i', { style: 'width:' + Math.round((i + 1) / n * 100) + '%' })]),
        el('div', { class: 'cio-q', text: q.q }),
        opts, unsure, why,
        el('div', { class: 'cio-actions' }, [
          el('button', { type: 'button', class: 'cio-btn ghost', text: '← Back', onclick: function () { if (i === 0) intro(); else { s.step--; question(); } } }),
          nextBtn
        ])
      ]));
    }

    // gate: details are asked only once the questions are done
    function gate() {
      track('gate_view', a.key);
      var err = el('div', { class: 'cio-err', role: 'alert' });
      function field(name, label, input, full) {
        input.id = 'cio-' + name; input.name = name; input.required = true;
        return el('div', { class: 'cio-field' + (full ? ' full' : '') }, [el('label', { for: 'cio-' + name, text: label }), input]);
      }
      var comp = el('select', {}, [el('option', { value: '', text: 'Select…' })].concat(CONFIG.computerRanges.map(function (r) { return el('option', { value: r, text: r }); })));
      var btn = el('button', { type: 'submit', class: 'cio-btn cta', text: 'Show my report' });
      var form = el('form', { novalidate: true, onsubmit: function (e) {
        e.preventDefault();
        var f = form.elements;
        if (f.website.value) return; // honeypot
        var first = f.first_name.value.trim(), last = f.last_name.value.trim();
        var email = f.email.value.trim().toLowerCase(), computers = f.computers.value;
        var msg = '';
        if (!first || !last) msg = 'Please enter your first and last name.';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) msg = 'Please enter a valid work email.';
        else if (CONFIG.freeDomains.indexOf(email.split('@')[1]) > -1) msg = 'Please use your work email (not Gmail, Yahoo, Outlook.com, etc.).';
        else if (!computers) msg = 'Please choose how many computers your company has.';
        err.textContent = msg;
        if (msg) return;
        btn.disabled = true;
        s.lead = { first_name: first, last_name: last, email: email, computers: computers, company: email.split('@')[1] };
        send();
        track('complete', a.key);
        var pct0 = score(a, s.answers);
        if (!preview) saveResult(a.key, { score: pct0, level: levelLabel(a, levelFor(a, pct0)), date: new Date().toISOString().slice(0, 10),
          url: location.pathname + '#' + encode(a, s.answers, s.lead) });
        try { history.replaceState(null, '', location.pathname + location.search + '#' + encode(a, s.answers, s.lead)); } catch (x) {}
        results(s.answers, s.lead, true);
        scrollTop();
      } }, [
        el('div', { class: 'cio-grid' }, [
          field('first_name', 'First name', el('input', { type: 'text', autocomplete: 'given-name', maxlength: '60' })),
          field('last_name', 'Last name', el('input', { type: 'text', autocomplete: 'family-name', maxlength: '60' })),
          field('email', 'Work email', el('input', { type: 'email', autocomplete: 'email', maxlength: '120', placeholder: 'you@company.com' }), true),
          field('computers', 'Number of computers in your company', comp, true)
        ]),
        el('div', { class: 'cio-hp', 'aria-hidden': 'true' }, [el('input', { type: 'text', name: 'website', tabindex: '-1', autocomplete: 'off' })]),
        err,
        el('div', { class: 'cio-actions' }, [
          el('button', { type: 'button', class: 'cio-btn ghost', text: '← Back', onclick: function () { s.step = a.questions.length - 1; question(); } }),
          btn
        ]),
        el('p', { class: 'cio-fine', text: 'Your report appears right away and we’ll email you a copy. No spam, and we never share your information.' })
      ]);
      show(el('div', { class: 'cio-card' }, [
        el('div', { class: 'cio-progress' }, [el('i', { style: 'width:100%' })]),
        el('p', { class: 'cio-eyebrow', text: 'All ' + a.questions.length + ' questions answered' }),
        el('h2', { class: 'cio-h', text: 'Your report is ready' }),
        el('p', { class: 'cio-p', text: 'Tell us where to send it and we’ll show your score, your level and your top priorities.' }),
        form
      ]));
      setTimeout(function () { try { form.elements.first_name.focus({ preventScroll: true }); } catch (x) {} }, 50);
    }

    // send the completed run to Attio
    function payload() {
      var pct = score(a, s.answers), lv = levelFor(a, pct);
      var reportUrl = location.origin + location.pathname + '#' + encode(a, s.answers, s.lead);
      var lines = [a.short + ' self-assessment — completed', 'Computers: ' + s.lead.computers,
        'Score: ' + pct + '/100 (' + a.scoreLabel + ')', 'Level: ' + levelLabel(a, lv)];
      catScores(a, s.answers).forEach(function (c) { lines.push(c.name + ': ' + c.pct + '%'); });
      lines.push('Report: ' + reportUrl, '');
      a.questions.forEach(function (q, i) {
        var x = s.answers[i];
        lines.push((i + 1) + '. ' + q.q + ' → ' + (!x || x.unsure ? 'Not sure' : q.opts[x.idx][0]));
      });
      return {
        form: a.form, page_url: location.href.split('#')[0],
        email: s.lead.email, first_name: s.lead.first_name, last_name: s.lead.last_name,
        company: s.lead.company, phone: null, details: lines.join('\n'),
        assessment: a.key, assessment_name: a.form.replace('Self-Assessment - ', ''), status: 'completed', computers: s.lead.computers,
        score: pct, level: levelLabel(a, lv), report_url: reportUrl
      };
    }
    function send() {
      if (preview) return;
      try {
        var body = new URLSearchParams({ payload: JSON.stringify(payload()) });
        fetch(CONFIG.webhook, { method: 'POST', mode: 'no-cors', body: body, keepalive: true }).catch(function () {});
      } catch (e) {}
    }

    // report
    function gauge(pct) {
      var c = 2 * Math.PI * 64, off = c * (1 - pct / 100);
      return el('div', { class: 'cio-gauge' }, [
        el('div', { html: '<svg width="150" height="150" viewBox="0 0 150 150" aria-hidden="true"><circle cx="75" cy="75" r="64" fill="none" stroke="#eef1f6" stroke-width="14"/><circle cx="75" cy="75" r="64" fill="none" stroke="' + color(pct) + '" stroke-width="14" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg>' }),
        el('div', { class: 'num' }, [el('b', { text: String(pct) }), el('span', { text: 'out of 100' })])
      ]);
    }
    function results(answers, lead, fresh) {
      var pct = score(a, answers), lv = levelFor(a, pct), li = a.levels.indexOf(lv);
      curScore = pct;
      var name = lead && lead.first_name ? lead.first_name + ', here are your results' : 'Your results';
      var prios = a.questions.map(function (q, i) { return { q: q, a: answers[i], i: i }; })
        .filter(function (x) { return x.a && (x.a.unsure || x.a.pts < maxPts(x.q)); })
        .sort(function (x, y) { return (x.a.pts / maxPts(x.q)) - (y.a.pts / maxPts(y.q)) || weight(y.q) - weight(x.q) || x.i - y.i; })
        .slice(0, 5);
      var kids = [];
      var today = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
      kids.push(el('div', { class: 'cio-brand' }, [
        el('img', { src: CONFIG.logo, alt: 'CIO Landing', width: '150', height: '38' }),
        el('span', { text: a.short + ' Report · ' + today })
      ]));
      if (fresh && lead && lead.email) kids.push(el('p', { class: 'cio-sent cio-noprint', text: 'Done! A copy of this report is on its way to ' + lead.email + '.' }));
      kids.push(el('h2', { class: 'cio-h', text: name }));
      kids.push(el('div', { class: 'cio-score' }, [gauge(pct), el('div', { style: 'flex:1;min-width:240px' }, [
        el('div', { class: 'cio-level', text: a.scoreLabel }),
        el('div', { class: 'cio-level-name', style: 'color:' + CONFIG.levelColors[li], text: levelLabel(a, lv) }),
        el('p', { class: 'cio-p', text: lv.summary }),
        el('div', { class: 'cio-scale' }, a.levels.map(function (l, k) { return el('div', { style: k <= li ? 'background:' + CONFIG.levelColors[li] : null }); })),
        el('div', { class: 'cio-scale-l' }, a.levels.map(function (l, k) { return el('span', { class: k === li ? 'on' : '', text: shortLevel(l.name) }); }))
      ])]));
      kids.push(el('h2', { class: 'cio-h2', text: 'Score by area' }));
      kids.push(el('div', { class: 'cio-bars' }, catScores(a, answers).map(function (c) {
        return el('div', { class: 'cio-bar' }, [el('div', { class: 't' }, [el('span', { text: c.name }), el('span', { text: c.pct + '%' })]),
          el('div', { class: 'track' }, [el('i', { style: 'width:' + Math.max(c.pct, 3) + '%;background:' + color(c.pct) })])]);
      })));
      if (prios.length) {
        kids.push(el('h2', { class: 'cio-h2', text: 'Your top priorities' }));
        kids.push(el('ol', { class: 'cio-prio' }, prios.map(function (x) {
          var tag = x.a.unsure ? el('span', { class: 'cio-tag unk', text: 'Not sure' }) : x.a.pts === 0 ? el('span', { class: 'cio-tag bad', text: 'Gap' }) : el('span', { class: 'cio-tag mid', text: 'Partial' });
          return el('li', {}, [el('div', { class: 'qq' }, [(x.q.name || a.categories[x.q.cat]), tag]), el('div', { text: x.q.fix })]);
        })));
      }
      kids.push(el('h2', { class: 'cio-h2', text: 'What companies at your level focus on' }));
      kids.push(el('ul', { class: 'cio-focus' }, lv.focus.map(function (f) { return el('li', { text: f }); })));
      if (lv.page) kids.push(el('p', { class: 'cio-noprint', style: 'margin-top:14px' }, [el('a', { href: lv.page, text: 'Read our guide for companies at this stage →' })]));
      kids.push(profile());
      kids.push(el('div', { class: 'cio-cta cio-noprint' }, [
        el('h3', { text: 'Want a second opinion on your results?' }),
        el('p', { text: 'Book a free 30-minute call. We’ll walk through your report ' + (lead && lead.computers ? '(' + lead.computers + ' computers) ' : '') + 'and give you a practical, prioritized plan. No pressure, no jargon.' }),
        el('div', { class: 'row' }, [
          el('a', { class: 'cio-btn cta', href: CONFIG.bookingUrl, target: '_blank', rel: 'noopener', text: 'Book my free call' }),
          el('span', {}, ['or call ', el('a', { class: 'tel', href: 'tel:' + CONFIG.salesPhone.replace(/\D/g, ''), text: CONFIG.salesPhone })])
        ])
      ]));
      kids.push(el('details', { class: 'cio-ans' }, [el('summary', { text: 'See all your answers' }),
        el('table', { class: 'cio-table' }, [el('tbody', {}, a.questions.map(function (q, i) {
          var x = answers[i];
          return el('tr', {}, [el('td', { text: (i + 1) + '. ' + q.q }), el('td', { text: !x || x.unsure ? 'Not sure' : q.opts[x.idx][0] })]);
        }))])]));
      kids.push(el('div', { class: 'cio-actions cio-noprint' }, [
        el('button', { type: 'button', class: 'cio-btn ghost', text: 'Download PDF report', onclick: printReport }),
        el('button', { type: 'button', class: 'cio-btn ghost', text: 'Retake', onclick: function () {
          s = { step: -1, answers: [], lead: null, started: false };
          try { history.replaceState(null, '', location.pathname + location.search); } catch (x) {}
          intro(); scrollTop();
        } })
      ]));
      kids.push(el('p', { class: 'cio-printonly cio-fine', text: 'CIO Landing · ' + CONFIG.salesPhone + ' · ciolanding.com · Book a free call: ' + CONFIG.bookingUrl }));
      show(el('div', { class: 'cio-card cio-report' }, kids));
    }

    // "Your Technology Profile": every assessment, with results from this browser and what to take next
    function profile() {
      var all = loadResults(), next = null;
      var rows = CONFIG.suite.map(function (x) {
        var r = all[x.key], me = x.key === a.key;
        if (!r && !me && !next) next = x;
        var right;
        if (me) right = el('span', { class: 'cio-chip', style: 'background:' + color(curScore) }, [curScore + ' · ' + shortLevel(levelLabel(a, levelFor(a, curScore))) + ' (this report)']);
        else if (r) right = el('a', { class: 'cio-chip', href: r.url || x.url, style: 'background:' + color(r.score) }, [r.score + ' · ' + shortLevel(r.level)]);
        else right = el('a', { class: 'cio-start', href: x.url }, ['Start (' + x.time + ') →']);
        return el('li', { class: me ? 'me' : '' }, [el('span', { class: 'n', text: x.name }), right]);
      });
      var box = el('div', { class: 'cio-profile cio-noprint' }, [
        el('h3', { text: 'Your Technology Profile' }),
        el('p', { class: 'cio-p', text: 'Each assessment looks at a different side of your technology, and all five use the same 0–100 scale and the same four levels, so you can compare them side by side.' }),
        el('ul', {}, rows)
      ]);
      if (next) box.appendChild(el('a', { class: 'cio-btn primary', href: next.url, text: 'Next: ' + next.name + ' (' + next.time + ') →' }));
      return box;
    }
    function printReport() {
      var d = wrap.querySelectorAll('details');
      for (var k = 0; k < d.length; k++) d[k].open = true;
      document.documentElement.classList.add('cio-printing');
      window.print();
      setTimeout(function () { document.documentElement.classList.remove('cio-printing'); }, 500);
    }

    var fromLink = decode(a, location.hash);
    if (fromLink) results(fromLink.answers, { first_name: fromLink.first, computers: fromLink.computers }, false);
    else intro();
  }

  function init() {
    if (!document.getElementById('cio-assessment-css')) {
      var st = document.createElement('style');
      st.id = 'cio-assessment-css';
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    var nodes = document.querySelectorAll('#cio-assessment');
    for (var i = 0; i < nodes.length; i++) if (!nodes[i].getAttribute('data-ready')) { nodes[i].setAttribute('data-ready', '1'); mount(nodes[i]); }
  }
  window.CIO_ASSESSMENTS = ASSESSMENTS;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
