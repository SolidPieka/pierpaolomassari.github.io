/* ===== Utils ===== */
const $ = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => [...root.querySelectorAll(sel)];

const state = {
  projects: [
    // ==== GAMES ====
    {
      id: "marauder",
      type: "game",
      title: "Marauder Tactics",
      subtitle: "Tactical loop • Readable HUD • Controller-first UX",
      desc: "Turn-based encounters focused on readable ranges, action economy, and fast sign & feedback.",
      tags: ["Systems", "HUD", "Onboarding"],
      image: "assets/projects/marauder.jpg",
      link: "https://example.com/case/marauder"
    },
    {
      id: "skyline",
      type: "game",
      title: "Skyline Drift",
      subtitle: "Racing feel • Telemetry UI • Assist layers",
      desc: "Iterated on vehicle handling, assists, and diegetic UI for speed and clarity.",
      tags: ["Game Feel", "UI", "Accessibility"],
      image: "assets/projects/skyline.jpg",
      link: "https://example.com/case/skyline"
    },
    // ==== UX CASES ====
    {
      id: "hudpass",
      type: "ux",
      title: "HUD Pass: Clarity over Clutter",
      subtitle: "UI heuristics • Color & contrast • Visual hierarchy",
      desc: "A systematic HUD audit and redesign to reduce cognitive load across moments of play.",
      tags: ["HUD", "Heuristics", "UR"],
      image: "assets/projects/hudpass.jpg",
      link: "https://example.com/case/hudpass"
    },
    {
      id: "onboarding",
      type: "ux",
      title: "Onboarding that Teaches, not Tells",
      subtitle: "Tutorial beats • Gate & key • Affordances",
      desc: "Micro-tutorials and progressive disclosure to teach verbs in-context.",
      tags: ["Onboarding", "Sign & Feedback"],
      image: "assets/projects/onboarding.jpg",
      link: "https://example.com/case/onboarding"
    }
  ]
};

/* ===== Render Cards ===== */
function renderCards(){
  const gamesGrid = $("#gamesGrid");
  const uxGrid = $("#uxGrid");
  const tmpl = (p) => `
    <article class="card reveal" data-id="${p.id}" tabindex="0" role="button" aria-label="Open ${p.title} details">
      <div class="card__media"><img src="${p.image}" alt="${p.title} screenshot"></div>
      <div class="card__body">
        <div class="card__meta">
          <span class="badge ${p.type==='game'?'badge--magenta':'badge--accent'}">${p.type==='game'?'GAME':'UX'}</span>
          ${p.tags.slice(0,2).map(t=>`<span class="badge">${t}</span>`).join("")}
        </div>
        <h3 class="card__title">${p.title}</h3>
        <p class="muted">${p.subtitle}</p>
        <p class="card__desc">${p.desc}</p>
        <div class="card__actions">
          <a href="${p.link}" class="card__btn" target="_blank" rel="noopener">Open case study</a>
          <a href="#" class="card__btn" data-open="${p.id}">Quick view</a>
        </div>
      </div>
    </article>
  `;

  state.projects.filter(p=>p.type==='game').forEach(p=> gamesGrid.insertAdjacentHTML('beforeend', tmpl(p)));
  state.projects.filter(p=>p.type==='ux').forEach(p=> uxGrid.insertAdjacentHTML('beforeend', tmpl(p)));
}

/* ===== Interactions ===== */
function setupReveal(){
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(e.isIntersecting){ e.target.classList.add('is-visible'); io.unobserve(e.target); }
    });
  }, { threshold: .1 });
  $$('.reveal').forEach(el=> io.observe(el));
}

function setupTilt(){
  const bounds = (el) => el.getBoundingClientRect();
  $$('.card').forEach(card=>{
    let rAF = null;
    card.addEventListener('mousemove', (e)=>{
      const b = bounds(card);
      const x = (e.clientX - b.left) / b.width - 0.5;
      const y = (e.clientY - b.top) / b.height - 0.5;
      if(rAF) cancelAnimationFrame(rAF);
      rAF = requestAnimationFrame(()=>{
        card.style.transform = `perspective(900px) rotateX(${(-y*6).toFixed(2)}deg) rotateY(${(x*6).toFixed(2)}deg) translateZ(0)`;
      });
    });
    card.addEventListener('mouseleave', ()=> card.style.transform = '');
  });
}

function setupYear(){ $('#year').textContent = new Date().getFullYear(); }

function setupThemeToggle(){
  const btn = $('#themeToggle');
  btn.addEventListener('click', ()=>{
    const dark = document.documentElement.classList.toggle('light-theme');
    btn.setAttribute('aria-pressed', dark);
  });
}

function setupMenu(){
  const toggle = $('.nav__toggle');
  const menu = $('#menu');
  // mobile only
  if(getComputedStyle(toggle).display !== 'none'){
    toggle.addEventListener('click', ()=>{
      const expanded = menu.getAttribute('aria-expanded') === 'true';
      menu.setAttribute('aria-expanded', String(!expanded));
      menu.style.display = expanded ? 'none' : 'flex';
      toggle.setAttribute('aria-expanded', String(!expanded));
    });
  }
}

function setupModal(){
  const modal = $('#projectModal');
  const close = $('.modal__close', modal);
  const title = $('#modalTitle');
  const subtitle = $('#modalSubtitle');
  const img = $('#modalImage');
  const body = $('#modalBody');
  const link = $('#modalLink');

  function open(id){
    const p = state.projects.find(x=>x.id===id);
    if(!p) return;
    title.textContent = p.title;
    subtitle.textContent = p.subtitle;
    img.src = p.image; img.alt = `${p.title} image`;
    body.innerHTML = `
      <p>${p.desc}</p>
      <p class="muted">Tags: ${p.tags.join(' • ')}</p>
    `;
    link.href = p.link;
    modal.hidden = false;
    document.body.style.overflow='hidden';
    close.focus();
  }
  function closeModal(){
    modal.hidden = true;
    document.body.style.overflow='';
  }

  document.addEventListener('click', (e)=>{
    const t = e.target.closest('[data-open]');
    if(t){ e.preventDefault(); open(t.getAttribute('data-open')); }
    if(e.target.classList.contains('modal')) closeModal();
  });
  close.addEventListener('click', closeModal);
  document.addEventListener('keydown', (e)=>{ if(e.key==='Escape' && !modal.hidden) closeModal(); });
}

/* ===== Init ===== */
window.addEventListener('DOMContentLoaded', ()=>{
  renderCards();
  setupYear();
  setupThemeToggle();
  setupModal();
  setupReveal();
  setupTilt();
  setupMenu();
});