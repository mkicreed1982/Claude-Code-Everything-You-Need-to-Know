/* =====================================================================
   Agent Forge — application logic
   Hash-based router + localStorage persistence. No dependencies.
   Routes:
     #/home            landing
     #/quiz            decision helper
     #/types           agent-type gallery
     #/compare         comparison table
     #/guide/<id>/<n>  step wizard for a type
   ===================================================================== */

(function () {
  'use strict';

  const view = document.getElementById('view');
  const STORE_KEY = 'agentForgeProgress';
  const THEME_KEY = 'agentForgeTheme';

  /* ------------------------------------------------ persistence */
  function loadProgress() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; }
    catch { return {}; }
  }
  function saveProgress(p) { localStorage.setItem(STORE_KEY, JSON.stringify(p)); }

  // progress shape: { [typeId]: { doneSteps: [idx], checks: { "step-item": true } } }
  let progress = loadProgress();

  function typeProgress(typeId) {
    if (!progress[typeId]) progress[typeId] = { doneSteps: [], checks: {} };
    return progress[typeId];
  }
  function stepDone(typeId, stepIdx) { return typeProgress(typeId).doneSteps.includes(stepIdx); }
  function toggleStepDone(typeId, stepIdx) {
    const tp = typeProgress(typeId);
    const i = tp.doneSteps.indexOf(stepIdx);
    if (i >= 0) tp.doneSteps.splice(i, 1); else tp.doneSteps.push(stepIdx);
    saveProgress(progress);
  }
  function checkKey(stepIdx, itemIdx) { return stepIdx + '-' + itemIdx; }
  function isChecked(typeId, stepIdx, itemIdx) { return !!typeProgress(typeId).checks[checkKey(stepIdx, itemIdx)]; }
  function toggleCheck(typeId, stepIdx, itemIdx) {
    const tp = typeProgress(typeId);
    const k = checkKey(stepIdx, itemIdx);
    if (tp.checks[k]) delete tp.checks[k]; else tp.checks[k] = true;
    saveProgress(progress);
  }
  function pctDone(type) {
    const tp = typeProgress(type.id);
    return Math.round((tp.doneSteps.length / type.steps.length) * 100);
  }

  /* ------------------------------------------------ helpers */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function getType(id) { return AGENT_TYPES.find(t => t.id === id); }
  function dots(n, max, cls) {
    let out = '';
    for (let i = 1; i <= max; i++) out += `<span class="${i <= n ? 'on' : 'off'} ${cls || ''}">●</span>`;
    return `<span class="dots">${out}</span>`;
  }
  function nav(hash) { location.hash = hash; }

  function render(html, activeNav) {
    view.innerHTML = html;
    view.classList.remove('fade-in');
    void view.offsetWidth; // restart animation
    view.classList.add('fade-in');
    document.querySelectorAll('.navlink').forEach(b => {
      b.classList.toggle('active', b.dataset.nav === activeNav);
    });
    view.scrollTop = 0;
    window.scrollTo(0, 0);
  }

  /* ------------------------------------------------ HOME */
  function renderHome() {
    const spectrum = AGENT_TYPES.map(t => `
      <button class="spectrum-item" style="--tcolor:${t.color}" data-go="#/guide/${t.id}/0" title="${esc(t.tagline)}">
        <div class="sp-icon">${t.icon}</div>
        <div class="sp-name">${esc(t.name)}</div>
        <div class="sp-level">autonomy ${dots(t.autonomy, 4)}</div>
      </button>`).join('');

    const principles = PRINCIPLES.map(p => `
      <div class="principle">
        <div class="p-icon">${p.icon}</div>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.text)}</p>
      </div>`).join('');

    render(`
      <section class="hero">
        <h1>Build the <span class="grad">right kind</span> of AI agent,<br/>one clear step at a time.</h1>
        <p>Not every automation needs to be an agent — and not every agent needs to be a swarm.
           Agent Forge helps you pick the right approach on the automation spectrum, then walks you
           through a step-by-step workflow to build it: brief descriptions, clear flows, and
           checklists that track your progress.</p>
        <div class="hero-cta">
          <button class="btn primary" data-go="#/quiz">🧭 Find my approach</button>
          <button class="btn" data-go="#/types">Browse all agent types</button>
        </div>
      </section>

      <h2 class="section-title">The automation spectrum <span class="rule"></span></h2>
      <div class="spectrum">${spectrum}</div>
      <div class="spectrum-arrow"><span>◀ simpler · cheaper · more predictable</span><span>more autonomous · more capable · more oversight ▶</span></div>

      <h2 class="section-title">Principles that apply to every build <span class="rule"></span></h2>
      <div class="principles">${principles}</div>
    `, 'home');
  }

  /* ------------------------------------------------ TYPES gallery */
  function renderTypes() {
    const cards = AGENT_TYPES.map(t => {
      const pct = pctDone(t);
      return `
      <button class="type-card" style="--tcolor:${t.color}" data-go="#/guide/${t.id}/0">
        ${pct === 100 ? '<span class="badge-done">✓ COMPLETE</span>' : ''}
        <div class="tc-head"><span class="tc-icon">${t.icon}</span><h3>${esc(t.name)}</h3></div>
        <div class="tc-tagline">${esc(t.tagline)}</div>
        <p class="tc-desc">${esc(t.description)}</p>
        <div class="meter-row">
          <span class="meter">Autonomy ${dots(t.autonomy, 4)}</span>
          <span class="meter">Complexity ${dots(t.complexity, 5)}</span>
        </div>
        <p class="tc-desc"><strong>Use when:</strong> ${esc(t.whenToUse)}</p>
        <div class="tc-progress">
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
          <div class="pr-label">${pct > 0 ? pct + '% complete · ' : ''}${t.steps.length} guided steps</div>
        </div>
      </button>`;
    }).join('');

    render(`
      <div class="page-head">
        <h1>Choose your kind of automation</h1>
        <p>“AI agent” covers a whole spectrum — from fixed scripts to autonomous multi-agent systems.
           Each kind below has its own guided, step-by-step workflow. Pick the one that matches your
           task, or <button class="linklike" data-go="#/quiz">take the 4-question quiz</button> if you're unsure.</p>
      </div>
      <div class="type-grid">${cards}</div>
    `, 'types');
  }

  /* ------------------------------------------------ QUIZ */
  let quizState = { q: 0, scores: {} };

  function renderQuiz() {
    if (quizState.q >= QUIZ.length) return renderQuizResult();
    const q = QUIZ[quizState.q];
    const segs = QUIZ.map((_, i) => `<div class="qp-seg ${i < quizState.q ? 'done' : ''}"></div>`).join('');
    const answers = q.answers.map((a, i) => `
      <button class="quiz-answer" data-answer="${i}">${esc(a.label)}</button>`).join('');

    render(`
      <div class="quiz-wrap">
        <div class="quiz-progress">${segs}</div>
        <div class="step-eyebrow">Question ${quizState.q + 1} of ${QUIZ.length}</div>
        <h1 class="quiz-q">${esc(q.question)}</h1>
        <div class="quiz-answers">${answers}</div>
        <div class="wizard-nav">
          ${quizState.q > 0 ? '<button class="btn" id="quizBack">← Back</button>' : ''}
          <span class="spacer"></span>
          <button class="btn" id="quizRestart">Start over</button>
        </div>
      </div>
    `, 'quiz');

    view.querySelectorAll('[data-answer]').forEach(btn => {
      btn.addEventListener('click', () => {
        const a = q.answers[Number(btn.dataset.answer)];
        quizState.answersPicked = quizState.answersPicked || [];
        quizState.answersPicked[quizState.q] = a;
        quizState.q += 1;
        renderQuiz();
      });
    });
    const back = view.querySelector('#quizBack');
    if (back) back.addEventListener('click', () => { quizState.q -= 1; renderQuiz(); });
    view.querySelector('#quizRestart').addEventListener('click', () => { quizState = { q: 0, scores: {} }; renderQuiz(); });
  }

  function renderQuizResult() {
    // tally
    const totals = {};
    (quizState.answersPicked || []).forEach(a => {
      if (!a) return;
      Object.entries(a.scores).forEach(([id, pts]) => { totals[id] = (totals[id] || 0) + pts; });
    });
    const ranked = AGENT_TYPES
      .map(t => ({ t, score: totals[t.id] || 0 }))
      .sort((a, b) => b.score - a.score || a.t.complexity - b.t.complexity);
    const winner = ranked[0].t;
    const runners = ranked.slice(1, 3).filter(r => r.score > 0);

    render(`
      <div class="quiz-wrap quiz-result">
        <div class="qr-icon">${winner.icon}</div>
        <div class="step-eyebrow" style="justify-content:center">Recommended approach</div>
        <h2>${esc(winner.name)}</h2>
        <p class="qr-tagline">${esc(winner.tagline)}</p>
        <p style="color:var(--text-dim);max-width:560px;margin:0 auto">${esc(winner.description)}</p>
        <div class="qr-runners">
          ${runners.length ? 'Also worth a look: ' + runners.map(r =>
            `<button data-go="#/guide/${r.t.id}/0">${r.t.icon} ${esc(r.t.name)}</button>`).join(' · ') : ''}
        </div>
        <div class="hero-cta">
          <button class="btn primary" data-go="#/guide/${winner.id}/0">Start the ${esc(winner.name)} guide →</button>
          <button class="btn" id="quizAgain">Retake quiz</button>
        </div>
      </div>
    `, 'quiz');

    view.querySelector('#quizAgain').addEventListener('click', () => { quizState = { q: 0, scores: {} }; renderQuiz(); });
  }

  /* ------------------------------------------------ COMPARE */
  function renderCompare() {
    const rows = AGENT_TYPES.map(t => `
      <tr data-go="#/guide/${t.id}/0">
        <td><span class="tname" style="--tcolor:${t.color}">${t.icon} ${esc(t.name)}</span></td>
        <td class="dim">${esc(t.tagline)}</td>
        <td><span class="meter" style="--tcolor:${t.color}">${dots(t.autonomy, 4)}</span></td>
        <td><span class="meter" style="--tcolor:${t.color}">${dots(t.complexity, 5)}</span></td>
        <td class="dim">${esc(t.whenToUse)}</td>
        <td class="dim">${t.examples.map(esc).join('<br/>')}</td>
      </tr>`).join('');

    render(`
      <div class="page-head">
        <h1>Compare the approaches</h1>
        <p>Automation is a spectrum, not a single thing. More autonomy buys flexibility but costs
           predictability, money, and oversight effort. Click any row to open its guide.</p>
      </div>
      <div class="compare-scroll">
        <table class="compare">
          <thead>
            <tr><th>Approach</th><th>What it is</th><th>Autonomy</th><th>Complexity</th><th>Use when…</th><th>Examples</th></tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `, 'compare');
  }

  /* ------------------------------------------------ GUIDE wizard */
  function renderGuide(typeId, stepIdx) {
    const type = getType(typeId);
    if (!type) return renderTypes();
    stepIdx = Math.max(0, Math.min(stepIdx, type.steps.length - 1));
    const step = type.steps[stepIdx];
    const tp = typeProgress(typeId);
    const pct = pctDone(type);
    const allDone = tp.doneSteps.length === type.steps.length;

    // sidebar step list
    const items = type.steps.map((s, i) => `
      <button class="step-item ${i === stepIdx ? 'current' : ''} ${stepDone(typeId, i) ? 'done' : ''}"
              data-go="#/guide/${typeId}/${i}">
        <span class="si-dot">${stepDone(typeId, i) ? '✓' : i + 1}</span>
        <span>${esc(s.title)}</span>
      </button>`).join('');

    // workflow map (horizontal, clickable)
    const mapNodes = type.steps.map((s, i) => {
      const done = stepDone(typeId, i);
      const state = done ? '✅' : (i === stepIdx ? '👉' : '');
      return `
        <button class="map-node ${done ? 'done' : ''} ${i === stepIdx ? 'current' : ''}" data-go="#/guide/${typeId}/${i}">
          <span class="mn-state">${state}</span>
          <div class="mn-num">STEP ${i + 1}</div>
          <div class="mn-title">${esc(s.title)}</div>
        </button>
        ${i < type.steps.length - 1 ? '<div class="map-connector">➜</div>' : ''}`;
    }).join('');

    // step mini-flow
    const flow = step.workflow.map((w, i) =>
      `<span class="flow-node">${esc(w)}</span>${i < step.workflow.length - 1 ? '<span class="flow-arrow">➜</span>' : ''}`
    ).join('');

    // checklist
    const checks = step.checklist.map((c, i) => {
      const on = isChecked(typeId, stepIdx, i);
      return `
      <button class="check-item ${on ? 'checked' : ''}" data-check="${i}">
        <span class="box">${on ? '✓' : ''}</span>
        <span class="label">${esc(c)}</span>
      </button>`;
    }).join('');

    const isDone = stepDone(typeId, stepIdx);

    render(`
      ${allDone ? `
        <div class="complete-banner">
          <div class="cb-icon">🏆</div>
          <h2>${esc(type.name)} guide complete!</h2>
          <p>All ${type.steps.length} steps done. Revisit any step below, or explore another approach on the spectrum.</p>
        </div>` : ''}

      <div class="guide-layout">
        <aside class="guide-side">
          <div class="gs-type" style="color:${type.color}">${type.icon} ${esc(type.name)}</div>
          <div class="gs-tagline">${esc(type.tagline)}</div>
          <div class="step-list">${items}</div>
          <div class="gs-overall">
            <div class="progress-track"><div class="progress-fill" style="width:${pct}%;background:${type.color}"></div></div>
            <div class="pr-label">${tp.doneSteps.length} of ${type.steps.length} steps complete (${pct}%)</div>
          </div>
        </aside>

        <div class="step-panel">
          <div class="step-eyebrow">
            <span>Step ${stepIdx + 1} of ${type.steps.length}</span> ·
            <span>${esc(type.name)}</span>
          </div>
          <h1>${esc(step.title)}</h1>
          <p class="step-brief">${esc(step.brief)}</p>

          <div class="panel-card">
            <h3>Workflow for this step</h3>
            <div class="flow">${flow}</div>
          </div>

          <div class="panel-card">
            <h3>Checklist — click to tick off</h3>
            <div class="check-list">${checks}</div>
          </div>

          <div class="panel-card tip-card">
            <span class="tip-icon">💡</span>
            <p>${esc(step.tip)}</p>
          </div>

          <div class="wizard-nav">
            <button class="btn" id="prevStep" ${stepIdx === 0 ? 'disabled' : ''}>← Previous</button>
            <button class="btn done-btn ${isDone ? 'is-done' : ''}" id="markDone">
              ${isDone ? '✓ Step complete' : 'Mark step complete'}
            </button>
            <span class="spacer"></span>
            <button class="btn primary" id="nextStep" ${stepIdx === type.steps.length - 1 ? 'disabled' : ''}>Next step →</button>
          </div>

          <h2 class="section-title" style="margin-top:36px">Full workflow map <span class="rule"></span></h2>
          <div class="map-wrap"><div class="map-flow">${mapNodes}</div></div>
        </div>
      </div>
    `, 'types');

    // wire step-panel interactions
    view.querySelectorAll('[data-check]').forEach(btn => {
      btn.addEventListener('click', () => {
        toggleCheck(typeId, stepIdx, Number(btn.dataset.check));
        renderGuide(typeId, stepIdx);
      });
    });
    view.querySelector('#markDone').addEventListener('click', () => {
      toggleStepDone(typeId, stepIdx);
      // auto-advance on completion (except last step)
      if (stepDone(typeId, stepIdx) && stepIdx < type.steps.length - 1) {
        nav(`#/guide/${typeId}/${stepIdx + 1}`);
      } else {
        renderGuide(typeId, stepIdx);
      }
    });
    view.querySelector('#prevStep').addEventListener('click', () => nav(`#/guide/${typeId}/${stepIdx - 1}`));
    view.querySelector('#nextStep').addEventListener('click', () => nav(`#/guide/${typeId}/${stepIdx + 1}`));
  }

  /* ------------------------------------------------ router */
  function route() {
    const hash = location.hash || '#/home';
    const parts = hash.replace(/^#\//, '').split('/');
    switch (parts[0]) {
      case 'quiz': quizState = quizState.q >= QUIZ.length ? quizState : quizState; renderQuiz(); break;
      case 'types': renderTypes(); break;
      case 'compare': renderCompare(); break;
      case 'guide': renderGuide(parts[1], Number(parts[2] || 0)); break;
      default: renderHome();
    }
  }

  /* ------------------------------------------------ global events */
  // delegate all [data-go] clicks (works for dynamically rendered content)
  document.addEventListener('click', e => {
    const go = e.target.closest('[data-go]');
    if (go) { nav(go.dataset.go); }
  });

  document.querySelectorAll('.navlink').forEach(b => {
    b.addEventListener('click', () => {
      if (b.dataset.nav === 'quiz') quizState = { q: 0, scores: {} };
      nav('#/' + b.dataset.nav);
    });
  });
  document.getElementById('brandBtn').addEventListener('click', () => nav('#/home'));

  document.getElementById('resetProgress').addEventListener('click', () => {
    if (confirm('Reset all guide progress and checklists on this device?')) {
      progress = {};
      saveProgress(progress);
      route();
    }
  });

  // theme
  const themeBtn = document.getElementById('themeToggle');
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    themeBtn.textContent = theme === 'light' ? '🌙' : '☀️';
    localStorage.setItem(THEME_KEY, theme);
  }
  themeBtn.addEventListener('click', () => {
    applyTheme(document.documentElement.dataset.theme === 'light' ? 'dark' : 'light');
  });
  applyTheme(localStorage.getItem(THEME_KEY) || 'dark');

  window.addEventListener('hashchange', route);
  route();
})();
