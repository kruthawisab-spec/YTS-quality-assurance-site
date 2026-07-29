/* ===================================================================
   Shared behaviours for the QA site (Phase 1 features)
   Include after body content: <script src="assets/theme.js" defer></script>
   =================================================================== */
(function(){
  const THEME_KEY = 'ystTheme';

  function applyTheme(theme){
    document.documentElement.setAttribute('data-theme', theme);
    try{ localStorage.setItem(THEME_KEY, theme); }catch(e){}
    document.querySelectorAll('[data-theme-toggle]').forEach(btn=>{
      btn.textContent = theme === 'dark' ? '☀️' : '🌙';
      btn.setAttribute('aria-label', theme === 'dark' ? 'สลับเป็นโหมดสว่าง' : 'สลับเป็นโหมดมืด');
    });
  }

  function initTheme(){
    let saved;
    try{ saved = localStorage.getItem(THEME_KEY); }catch(e){ saved = null; }
    const preferDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(saved || (preferDark ? 'dark' : 'light'));
  }

  function toggleTheme(){
    const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    applyTheme(current === 'dark' ? 'light' : 'dark');
  }

  function initBackToTop(){
    const btn = document.querySelector('[data-back-to-top]');
    if(!btn) return;
    function toggle(){ btn.classList.toggle('hidden', window.scrollY < 400); }
    window.addEventListener('scroll', toggle);
    toggle();
    btn.addEventListener('click', ()=> window.scrollTo({ top:0, behavior:'smooth' }));
  }

  function initReveal(){
    const items = document.querySelectorAll('.reveal');
    if(!items.length) return;
    if(!('IntersectionObserver' in window)){
      items.forEach(el=> el.classList.add('in-view'));
      return;
    }
    const io = new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){ entry.target.classList.add('in-view'); io.unobserve(entry.target); }
      });
    }, { threshold:0.15 });
    items.forEach(el=> io.observe(el));
  }

  function initCounters(){
    const items = document.querySelectorAll('[data-count]');
    if(!items.length) return;
    function animate(el){
      const target = parseFloat(el.dataset.count);
      const duration = 900;
      const start = performance.now();
      function step(now){
        const p = Math.min(1, (now-start)/duration);
        const val = Math.round(target * (1 - Math.pow(1-p, 3)));
        el.textContent = val;
        if(p < 1) requestAnimationFrame(step); else el.textContent = target;
      }
      requestAnimationFrame(step);
    }
    if(!('IntersectionObserver' in window)){ items.forEach(animate); return; }
    const io = new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){ animate(entry.target); io.unobserve(entry.target); }
      });
    }, { threshold:0.4 });
    items.forEach(el=> io.observe(el));
  }

  function initThemeToggleButtons(){
    document.querySelectorAll('[data-theme-toggle]').forEach(btn=>{
      btn.addEventListener('click', toggleTheme);
    });
  }

  /* ---- Site search: pages register their own index via window.YST_SEARCH_INDEX ---- */
  function initSearch(){
    const openBtns = document.querySelectorAll('[data-search-open]');
    const panel = document.querySelector('[data-search-panel]');
    if(!panel) return;
    const input = panel.querySelector('input');
    const results = panel.querySelector('[data-search-results]');
    const closeBtn = panel.querySelector('[data-search-close]');

    function open(){
      panel.classList.add('open');
      setTimeout(()=> input && input.focus(), 30);
    }
    function close(){ panel.classList.remove('open'); }

    openBtns.forEach(b=> b.addEventListener('click', open));
    if(closeBtn) closeBtn.addEventListener('click', close);
    panel.addEventListener('click', e=>{ if(e.target === panel) close(); });
    document.addEventListener('keydown', e=>{
      if(e.key === 'Escape') close();
      if((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k'){ e.preventDefault(); open(); }
    });

    function render(query){
      const index = window.YST_SEARCH_INDEX || [];
      const q = query.trim().toLowerCase();
      if(!q){ results.innerHTML = '<div class="search-empty">พิมพ์คำค้นหา เช่น "SAR", "มาตรฐาน", "ปฏิทิน"</div>'; return; }
      const hits = index.filter(item =>
        item.title.toLowerCase().includes(q) || (item.text||'').toLowerCase().includes(q)
      ).slice(0, 20);
      if(!hits.length){ results.innerHTML = '<div class="search-empty">ไม่พบผลลัพธ์สำหรับ "' + query + '"</div>'; return; }
      results.innerHTML = hits.map(h => `<a href="${h.url}"><b>${h.title}</b><br>${h.section || ''}</a>`).join('');
    }
    if(input) input.addEventListener('input', ()=> render(input.value));
    render('');
  }

  /* ---- Session / role awareness (Phase 10 prototype) ---- */
  function getSession(){
    try{
      const raw = sessionStorage.getItem('ystDemoSession');
      return raw ? JSON.parse(raw) : null;
    }catch(e){ return null; }
  }
  function isAdmin(){
    const s = getSession();
    return !!(s && s.isSuperAdmin);
  }
  window.ystAuth = { getSession, isAdmin };

  function renderSessionBadge(){
    const holder = document.querySelector('[data-session-slot]');
    if(!holder) return;
    const session = getSession();
    if(session){
      holder.innerHTML = `<span style="font-size:0.82rem; color:#F6C877;">👤 ${session.name}${session.isSuperAdmin ? ' · Admin' : ''}</span>
        <a href="#" data-logout style="font-size:0.82rem; margin-left:8px;">ออกจากระบบ</a>`;
      const logoutLink = holder.querySelector('[data-logout]');
      if(logoutLink) logoutLink.addEventListener('click', (e) => {
        e.preventDefault();
        try{ sessionStorage.removeItem('ystDemoSession'); }catch(err){}
        window.location.reload();
      });
    } else {
      holder.innerHTML = `<a href="login.html" style="font-size:0.85rem;">🔐 เข้าสู่ระบบ</a>`;
    }
  }

  /* ---- Admin-gated elements: add [data-admin-only] to restrict to the verified admin session ---- */
  function applyAdminGating(){
    const adminOk = isAdmin();
    document.querySelectorAll('[data-admin-only]').forEach(el => {
      if(!adminOk){
        el.setAttribute('disabled', 'disabled');
        el.classList.add('admin-locked');
        el.title = 'ต้องเข้าสู่ระบบด้วยบัญชีผู้ดูแลระบบ (Admin) จึงจะใช้งานส่วนนี้ได้';
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function(){
    initTheme();
    initThemeToggleButtons();
    initBackToTop();
    initReveal();
    initCounters();
    initSearch();
    renderSessionBadge();
    applyAdminGating();
  });
})();
