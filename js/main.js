// Entry point: nav, scroll reveals, pipeline highlight, demo tabs, simulation, modal forms.

import { initReveals, motionOK, timeline } from './animation-engine.js';
import { initForms } from './forms.js';

// Simulation step timing (ms per step at normal playback)
const simStepDuration = 900;

/* ---------- Mobile nav ---------- */
function initNav() {
  const nav = document.getElementById('site-nav');
  const toggle = document.getElementById('site-nav-toggle');
  const links = document.getElementById('site-nav-links');
  if (!toggle || !links) return;
  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('site-nav__links--open');
    nav.classList.toggle('site-nav--open', open);
    toggle.setAttribute('aria-expanded', String(open));
  });
  links.addEventListener('click', (e) => {
    if (e.target.closest('a')) {
      links.classList.remove('site-nav__links--open');
      nav.classList.remove('site-nav--open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });
}

/* ---------- Pipeline stage highlight on scroll ---------- */
function initPipeline() {
  const pipeline = document.getElementById('pipeline');
  if (!pipeline || !motionOK() || !('IntersectionObserver' in window)) return;
  const stages = pipeline.querySelectorAll('.pipeline__stage');
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    const steps = [];
    stages.forEach((stage, i) => {
      steps.push([i === 0 ? 250 : 380, () => stage.classList.add('pipeline__stage--lit')]);
    });
    timeline(steps);
  }, { threshold: 0.35 });
  io.observe(pipeline);
}

/* ---------- Demo tabs (accessible tablist) ---------- */
function initDemoTabs() {
  const widget = document.getElementById('demo-widget');
  if (!widget) return;
  const tabs = Array.from(widget.querySelectorAll('.demo__tab'));
  const panels = new Map(
    tabs.map((t) => [t.dataset.panel, document.getElementById(t.getAttribute('aria-controls'))])
  );

  function select(tab) {
    for (const t of tabs) {
      const active = t === tab;
      t.classList.toggle('demo__tab--active', active);
      t.setAttribute('aria-selected', String(active));
      t.tabIndex = active ? 0 : -1;
      const panel = panels.get(t.dataset.panel);
      if (active) {
        panel.hidden = false;
        panel.classList.add('demo__panel--entering');
        requestAnimationFrame(() => {
          panel.classList.add('demo__panel--active');
          panel.classList.remove('demo__panel--entering');
        });
      } else {
        panel.hidden = true;
        panel.classList.remove('demo__panel--active');
      }
    }
  }

  tabs.forEach((tab) => tab.addEventListener('click', () => select(tab)));
  widget.querySelector('.demo__tabs').addEventListener('keydown', (e) => {
    const i = tabs.indexOf(document.activeElement);
    if (i === -1) return;
    let next = null;
    if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
    if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
    if (e.key === 'Home') next = tabs[0];
    if (e.key === 'End') next = tabs[tabs.length - 1];
    if (next) {
      e.preventDefault();
      next.focus();
      select(next);
    }
  });
}

/* ---------- Demo simulation playback ---------- */
function initSimulation() {
  const list = document.getElementById('demo-sim');
  if (!list) return;
  const steps = Array.from(list.querySelectorAll('.demo-sim__step'));
  const playBtn = document.getElementById('demo-sim-play');
  const stepBtn = document.getElementById('demo-sim-step');
  const resetBtn = document.getElementById('demo-sim-reset');
  let cursor = -1;
  let run = null;

  function paint() {
    steps.forEach((s, i) => {
      s.classList.toggle('demo-sim__step--done', i < cursor);
      s.classList.toggle('demo-sim__step--active', i === cursor);
      s.querySelector('.demo-sim__state').textContent =
        i < cursor ? 'complete' : i === cursor ? 'active' : 'pending';
    });
  }
  function advance() {
    if (cursor >= steps.length) return;
    cursor += 1;
    paint();
    if (cursor >= steps.length) stop('Replay');
  }
  function stop(label = 'Play') {
    if (run) run.cancel();
    run = null;
    playBtn.textContent = label;
  }
  function reset() {
    stop('Play');
    cursor = -1;
    paint();
  }

  playBtn.addEventListener('click', () => {
    if (run) { stop(); return; }
    if (cursor >= steps.length) cursor = -1;
    playBtn.textContent = 'Pause';
    const dur = motionOK() ? simStepDuration : 0;
    if (dur === 0) {
      // Reduced motion: complete instantly, no stepping animation.
      cursor = steps.length;
      paint();
      stop('Replay');
      return;
    }
    const plan = [];
    const remaining = steps.length - (cursor + 1) + 1;
    for (let i = 0; i < remaining; i += 1) plan.push([i === 0 ? 150 : dur, advance]);
    run = timeline(plan);
  });
  stepBtn.addEventListener('click', () => { stop(); advance(); });
  resetBtn.addEventListener('click', reset);
}

initNav();
initReveals();
initPipeline();
initDemoTabs();
initSimulation();
initForms();
