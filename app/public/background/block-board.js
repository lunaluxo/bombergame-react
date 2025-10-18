(function(){
  const root = document.querySelector('.block-board');
  if (!root) return;
  const items = Array.from(root.querySelectorAll('.showcase-item'));
  const search = root.querySelector('#bb-search');
  const visibleCount = root.querySelector('#visibleCount');
  const subscribeBtn = root.querySelector('#subscribeBtn');
  const lastSyncSmall = root.querySelector('#lastSyncSmall');
  const langData = {
    en: {
      title: 'Feed',
      subtitle: 'community · socials',
      search_placeholder: 'Search',
      tab_all: 'All',
      tab_show: 'Show',
      badge_new: 'New',
      badge_tip: 'Tip',
      item1_title: 'Interactive shader-ish background',
      item1_time: '25 Sep 2025',
      item1_desc: 'SVG morph, glowy strokes and soft motion reacting to cursor.',
      item2_title: 'Compact and language-aware UI',
      item2_time: '20 Sep 2025',
      item2_desc: 'Switch language from the header to instantly translate visible text.',
      meta_demo: 'Demo',
      meta_open: 'Open',
      pinned_title: 'Pinned',
      pinned_body: 'Concept art preview now in the community channel.',
      connect_title: 'Connect',
      last_sync_title: 'Last sync',
      showing: 'Showing',
      subscribe: 'Subscribe',
      fps_label: 'FPS'
    },
    ru: {
      title: 'Лента',
      subtitle: 'сообщество · соцсети',
      search_placeholder: 'Поиск',
      tab_all: 'Все',
      tab_show: 'Показ',
      badge_new: 'Новое',
      badge_tip: 'Совет',
      item1_title: 'Интерактив: шейдерный фон',
      item1_time: '25 Сен 2025',
      item1_desc: 'SVG-морф, мягкие сияния и движение по курсору.',
      item2_title: 'Компактный режим и язык интерфейса',
      item2_time: '20 Сен 2025',
      item2_desc: 'Переключай язык в шапке — текст переводится моментально.',
      meta_demo: 'Демо',
      meta_open: 'Открыть',
      pinned_title: 'Закреплено',
      pinned_body: 'Превью концепт-артов в сообществе.',
      connect_title: 'Связаться',
      last_sync_title: 'Последн. синхр.',
      showing: 'Показано',
      subscribe: 'Подписаться',
      fps_label: 'FPS'
    },
    uk: {
      title: 'Стрічка',
      subtitle: 'спільнота · соцмережі',
      search_placeholder: 'Пошук',
      tab_all: 'Усі',
      tab_show: 'Показати',
      badge_new: 'Нове',
      badge_tip: 'Порада',
      item1_title: 'Інтерактив: шейдерний фон',
      item1_time: '25 Вер 2025',
      item1_desc: 'SVG-морф, м\'які сяйва та рух по курсору.',
      item2_title: 'Компактний режим і мова UI',
      item2_time: '20 Вер 2025',
      item2_desc: 'Перемикай мову в шапці — інтерфейс адаптується.',
      meta_demo: 'Демо',
      meta_open: 'Відкрити',
      pinned_title: 'Закріплено',
      pinned_body: 'Прев\'ю концепт-артів у спільноті.',
      connect_title: 'Підключитись',
      last_sync_title: 'Останн. синхр.',
      showing: 'Показано',
      subscribe: 'Підписатися',
      fps_label: 'FPS'
    }
  };

  function detectLang(){
    const nav = navigator.language || navigator.userLanguage || 'en';
    const code = nav.toLowerCase();
    if (code.startsWith('ru')) return 'ru';
    if (code.startsWith('uk')) return 'uk';
    return 'en';
  }

  function initLocale(){
    const saved = localStorage.getItem('ui_lang');
    const lang = saved || detectLang();
  }

  function initOrbs(){
    const orbs = root.querySelectorAll('.orb');
    root.addEventListener('mousemove', function(e){
      const r = root.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      orbs.forEach(function(o, i){
        const depth = (i + 1) * 6;
        o.style.transform = 'translate3d(' + (x * depth) + 'px,' + (y * depth) + 'px,0)';
      });
      const blobs = root.querySelectorAll('.badge-svg .blob');
      blobs.forEach(function(b, idx){
        const s = 1 + x * 0.03 + y * 0.02;
        b.style.transform = 'scale(' + s + ')';
      });
    });
  }

  function entrance(){
    const reduce = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
    if (!reduce){
      items.forEach(function(el, i){
        setTimeout(function(){ el.classList.add('in'); }, 70 * i);
      });
    } else {
      items.forEach(function(el){ el.classList.add('in'); });
    }
  }

  function filter(q){
    q = (q || '').trim().toLowerCase();
    let visible = 0;
    items.forEach(function(li){
      const title = (li.querySelector('.si-title') && li.querySelector('.si-title').textContent || '').toLowerCase();
      const desc = (li.querySelector('.si-desc') && li.querySelector('.si-desc').textContent || '').toLowerCase();
      const ok = (title + ' ' + desc).indexOf(q) !== -1;
      li.style.display = ok ? '' : 'none';
      if (ok) visible++;
    });
    if (visibleCount) visibleCount.textContent = visible;
    const showingEl = root.querySelector('.status');
    if (showingEl) showingEl.textContent = (langData[localStorage.getItem('ui_lang')] || langData[detectLang()]).showing + ' ' + visible;
  }

  if (search){
    search.addEventListener('input', function(e){ filter(e.target.value); });
  }

  if (subscribeBtn){
    subscribeBtn.addEventListener('click', function(){
      const lang = localStorage.getItem('ui_lang') || detectLang();
      subscribeBtn.textContent = (langData[lang] || langData.en).subscribe + ' ✓';
      subscribeBtn.disabled = true;
    });
  }

  if (lastSyncSmall){
    const d = new Date();
    lastSyncSmall.textContent = d.toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' });
  }

  initLocale();
  initOrbs();
  entrance();
})();
