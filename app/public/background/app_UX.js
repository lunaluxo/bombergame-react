import { getUser, getLang } from "./api/call_get.js";
import { $$ } from "./menu_UI.js";
import { langData } from "./cfg.js";
import skins from "../data/assets.js";

export async function renderUser() {
  const user = await getUser();
  const levels = [
    0, 100, 500, 2500, 10000, 26041, 57038, 97234, 181535, 309533,
    513443, 824533, 1300000, 2104343, 3000000, 10000000
  ];

  const exp = user.exp || 0;
  const lvl = user.lvl || 0;

  const nextLvlExp = levels[lvl] ?? levels.at(-1);
  const prevLvlExp = levels[lvl - 1] ?? 0;

  let percent = 100;
  if (nextLvlExp > prevLvlExp) {
    percent = Math.floor(((exp - prevLvlExp) / (nextLvlExp - prevLvlExp)) * 100);
    percent = Math.max(0, Math.min(percent, 100));
  }

  document.querySelectorAll('[data-field]').forEach(el => {
    const key = el.dataset.field;
    switch (key) {
      case 'progress':
        el.textContent = `${exp - prevLvlExp} / ${nextLvlExp - prevLvlExp}`;
        break;
      case 'percent':
        el.textContent = `${percent}%`;
        if (typeof setProgress === 'function') setProgress(percent);
        break;
      case 'lvl':
        el.textContent = lvl;
        break;
      case 'next_rank':
        el.textContent = `${nextLvlExp}` || 'Max Level';
        break;
      default:
        if (key in user) {
          const v = user[key];
          el.textContent = typeof v === 'number' ? v.toLocaleString('ru-RU') : v;
        } else {
          el.textContent = '—';
        }
    }
  });
}

function setProgress(percent) {
  const progressBar = $$('.progress-active');
  if (progressBar) {
    progressBar.style.width = percent + '%';
  }
}

export async function updateShopUI() {
  const user = getUser();
  const have = user.plutonium;
  document.querySelectorAll('.shop-item').forEach(item => {
    const btn = item.querySelector('.buy-btn');
    const cost = +item.dataset.cost;
    btn.style.borderColor = have >= cost ? '#0f0' : '#f00';
  });
}

function formatRemaining(sec) {
    if (sec <= 0) return '0с';

    const days    = Math.floor(sec / 86400);
    const hours   = Math.floor((sec % 86400) / 3600);
    const minutes = Math.floor((sec % 3600) / 60);
    const seconds = sec % 60;

    if (sec < 3600) {
        return `${minutes}м ${seconds}с`;
    }

    if (sec < 86400) {
        return `${hours}ч ${minutes}м`;
    }

    return `${days}д ${hours}ч`;
}

export async function updateTimers() {
    const user  = await getUser();
    const perks = Array.isArray(user.perks) ? user.perks : [];

    document.querySelectorAll('.shop-item').forEach(item => {
        const name    = item.dataset.name;
        const timerEl = item.querySelector('.timer');
        const perk    = perks.find(p => p.name === name);

        if (!perk || typeof perk.seconds !== 'number') {
            timerEl.textContent = '';
            return;
        }

        timerEl.style.color   = perk.seconds < 900 ? '#ad5050' : '#aaa';
        timerEl.textContent   = formatRemaining(perk.seconds);
    });
}

export function updateSkinDescription(skinName) {
  const COLLECTION_TEXTS = {
    private: { ru: 'Приватная', en: 'Private', pl: 'Prywatna', de: 'Privat', es: 'Privada', fr: 'Privée', it: 'Privata', ja: 'プライベート' },
    unical:  { ru: 'Уникальная', en: 'Unique', pl: 'Unikalna', de: 'Einzigartig', es: 'Única', fr: 'Unique', it: 'Unica', ja: 'ユニーク' },
    super_rare: { ru: 'Супер редкая', en: 'Super Rare', pl: 'Super rzadka', de: 'Super selten', es: 'Súper rara', fr: 'Super rare', it: 'Super rara', ja: '超レア' },
    rare:    { ru: 'Редкая', en: 'Rare', pl: 'Rzadka', de: 'Selten', es: 'Rara', fr: 'Rare', it: 'Rara', ja: 'レア' },
    no:      { ru: 'Не в коллекции', en: 'Not in collection', pl: 'Nie w kolekcji', de: 'Nicht in Sammlung', es: 'No en colección', fr: 'Pas dans la collection', it: 'Non in collezione', ja: 'コレクションにない' },
    default: { ru: 'Обычная', en: 'Default', pl: 'Domyślna', de: 'Standard', es: 'Por defecto', fr: 'Par défaut', it: 'Predefinita', ja: 'デフォルト' }
  };

  const TYPE_TEXTS = {
    free:    { ru: 'Бесплатный', en: 'Free', pl: 'Darmowy', de: 'Kostenlos', es: 'Gratis', fr: 'Gratuit', it: 'Gratuito', ja: '無料' },
    no_sale: { ru: 'Не продается', en: 'Not for sale', pl: 'Nie na sprzedaż', de: 'Nicht verkäuflich', es: 'No se vende', fr: 'Pas à vendre', it: 'Non in vendita', ja: '非売品' },
    sale:    { ru: 'В продаже', en: 'For sale', pl: 'Na sprzedaż', de: 'Zu verkaufen', es: 'En venta', fr: 'À vendre', it: 'In vendita', ja: '販売中' }
  };

  const LABEL_TEXTS = {
    collection: { ru: 'Коллекция', en: 'Collection', pl: 'Kolekcja', de: 'Sammlung', es: 'Colección', fr: 'Collection', it: 'Collezione', ja: 'コレクション' }
  };

  function ensureSkinStyles() {
    if (document.getElementById('skin-desc-styles')) return;
    const css = `
.skin-active-desc { box-sizing: border-box; }
.skin-desc-wrap {
  padding: 14px;
  height: 100%;
  display:flex;
  flex-direction:column;
  justify-content:space-between;
  align-items:center;
  gap:8px;
  box-sizing:border-box;
  position:relative;
  overflow:hidden;
  border-radius:8px;
}
.skin-collection__label {
  font-size:10px;
  color:rgba(255,255,255,0.75);
  text-transform:uppercase;
  letter-spacing:1px;
  margin-bottom:4px;
}
.skin-collection__title {
  display:inline-flex;
  align-items:center;
  gap:8px;
  font-size:10px;
  font-weight:800;
  text-transform:uppercase;
  letter-spacing:1px;
  padding:6px 12px;
  border-radius:999px;
  position:relative;
  vertical-align:middle;
  z-index:2;
}
.skin-collection__title .skin-ico { height:18px; width:18px; display:inline-block; vertical-align:middle; flex:0 0 18px; }
.skin-type {
  font-size:11px;
  text-transform:uppercase;
  padding:6px 10px;
  border-radius:10px;
  border:1px solid rgba(255,255,255,0.12);
  background:linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02));
  backdrop-filter: blur(8px);
  box-shadow: 0 6px 18px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.08);
  font-weight:700;
  color:#fff;
  white-space:nowrap;
}
.skin-type--small {
  font-size:10px;
  padding:5px 8px;
  letter-spacing:0.6px;
}

/* collection backgrounds */
.skin-collection--private::before {
  content:"";
  position:absolute; inset:0;
  background:radial-gradient(circle at 20% 25%, rgba(255,90,120,0.12), transparent 20%),
             radial-gradient(circle at 80% 75%, rgba(255,200,60,0.12), transparent 20%),
             linear-gradient(180deg, rgba(20,12,40,0.08), rgba(0,0,0,0.06));
  animation: private-glow 5s ease-in-out infinite alternate;
  z-index:0;
  border-radius:8px;
}
.skin-collection--unical::before {
  content:"";
  position:absolute; inset:0;
  background:linear-gradient(45deg, rgba(102,126,234,0.10), rgba(118,75,162,0.10));
  z-index:0;
  border-radius:8px;
}
.skin-collection--super_rare::before {
  content:"";
  position:absolute; inset:0;
  background:linear-gradient(120deg, rgba(120,255,220,0.08), rgba(80,180,160,0.10));
  z-index:0;
  border-radius:8px;
  box-shadow: 0 0 0 2px rgba(80,180,160,0.08) inset;
  animation: super-rare-fade 4s ease-in-out infinite alternate;
}
.skin-collection--rare::before {
  content:"";
  position:absolute; inset:0;
  background:linear-gradient(120deg, rgba(255,223,150,0.06), rgba(196,181,255,0.04));
  z-index:0;
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.02);
  border-radius:6px;
}
.skin-collection--default::before {
  content:"";
  position:absolute; inset:0;
  background:linear-gradient(180deg, rgba(30,40,60,0.02), rgba(0,0,0,0.02));
  z-index:0;
  border-radius:6px;
}
.skin-collection--no::before {
  content:"";
  position:absolute; inset:0;
  background:transparent;
  z-index:0;
}

/* title text effects */
.skin-collection__title.rainbow {
  background: linear-gradient(90deg,#ff6b6b,#ffd93d,#6bcf7f,#4ecdc4,#45b7d1);
  background-size:200% 100%;
  -webkit-background-clip:text;
  -webkit-text-fill-color:transparent;
  animation: skin-rainbow 3s linear infinite;
}
.skin-collection__title.unical-gradient {
  background:linear-gradient(135deg,#667eea 0%, #764ba2 100%);
  -webkit-background-clip:text;
  -webkit-text-fill-color:transparent;
}
.skin-collection__title.super_rare-gradient {
  background:linear-gradient(90deg,#7fffe2 0%, #50b4a0 100%);
  -webkit-background-clip:text;
  -webkit-text-fill-color:transparent;
  /* слабая анимация */
  animation: super-rare-title-fade 2.5s ease-in-out infinite alternate;
}
.skin-collection__title.rare-gradient {
  background:linear-gradient(90deg,#ffd7a6 0%, #c4b5ff 100%);
  -webkit-background-clip:text;
  -webkit-text-fill-color:transparent;
}

/* svg / icon animations */
.skin-ico svg { display:block; width:100%; height:100%; }
.skin-ico .spin { transform-origin: 50% 50%; animation: spin 6s linear infinite; }
.skin-ico .pulse { transform-origin: 50% 50%; animation: pulse 1.6s ease-in-out infinite; }
.skin-ico .sparkle { transform-origin: 50% 50%; animation: sparkle 1.2s linear infinite; }
.skin-ico .super-rare-fade { opacity: 0.85; animation: super-rare-fade 2.8s ease-in-out infinite alternate; }

/* keyframes */
@keyframes skin-rainbow {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}
@keyframes private-glow {
  0% { opacity: 0.25; transform: scale(1); }
  100% { opacity: 0.6; transform: scale(1.02); }
}
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
@keyframes pulse {
  0% { transform: scale(1); opacity:1; }
  50% { transform: scale(1.14); opacity:0.85; }
  100% { transform: scale(1); opacity:1; }
}
@keyframes sparkle {
  0% { opacity: 0.85; transform: translateY(0) scale(1); }
  50% { opacity: 0.2; transform: translateY(-3px) scale(0.9); }
  100% { opacity: 0.85; transform: translateY(0) scale(1); }
}
@keyframes super-rare-fade {
  0% { opacity: 0.7; }
  100% { opacity: 1; }
}
@keyframes super-rare-title-fade {
  0% { filter: brightness(1); }
  100% { filter: brightness(1.12); }
}

/* accessibility focus */
.skin-desc-wrap:focus { outline: 2px solid rgba(255,255,255,0.12); outline-offset:2px; }
`;
    const style = document.createElement('style');
    style.id = 'skin-desc-styles';
    style.textContent = css;
    document.head.appendChild(style);
  }

  function getCurrentLang() {
    return document.querySelector('.lang-btn.active')?.getAttribute('data-lang') || 'en';
  }

  function tCollection(key, lang) {
    return (COLLECTION_TEXTS[key] && COLLECTION_TEXTS[key][lang]) || key;
  }

  function tType(key, lang) {
    return (TYPE_TEXTS[key] && TYPE_TEXTS[key][lang]) || key;
  }

  function tLabel(key, lang) {
    return (LABEL_TEXTS[key] && LABEL_TEXTS[key][lang]) || key;
  }

  function svgForCollection(kind) {
    if (kind === 'private') {
      return `<span class="skin-ico" aria-hidden="true">
        <svg viewBox="0 0 24 24" role="img" focusable="false">
          <defs>
            <linearGradient id="g1" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0" stop-color="#ff9aa2"/><stop offset="1" stop-color="#ffdf80"/>
            </linearGradient>
          </defs>
          <g class="spin">
            <circle cx="12" cy="12" r="9" fill="url(#g1)" opacity="0.18"></circle>
          </g>
          <g class="pulse" transform="translate(0,0)">
            <path d="M12 7c.9 0 1.7.45 2.2 1.15C14.9 8.8 16 10.2 16 12c0 2.8-2.2 5-5 5s-5-2.2-5-5c0-1.8 1.1-3.2 1.8-3.85C10.3 7.45 11.1 7 12 7z" fill="#ff6b6b"/>
          </g>
          <g class="sparkle" transform="translate(0,0)">
            <polygon points="19,5 20.2,7.5 22.8,8 20.8,9.5 21.2,12 19,10.8 16.8,12 17.2,9.5 15.2,8 17.8,7.5" fill="#ffd93d" opacity="0.95"/>
          </g>
        </svg>
      </span>`;
    }
    if (kind === 'unical') {
      return `<span class="skin-ico" aria-hidden="true">
        <svg viewBox="0 0 24 24" role="img" focusable="false">
          <defs>
            <linearGradient id="g2" x1="0" x2="1">
              <stop offset="0" stop-color="#667eea"/><stop offset="1" stop-color="#764ba2"/>
            </linearGradient>
          </defs>
          <g transform="translate(2,2)">
            <path class="spin" d="M10 0 L12.5 6 L19 7 L14 11.5 L15.5 18 L10 14.5 L4.5 18 L6 11.5 L1 7 L7.5 6 Z" fill="url(#g2)" opacity="0.95"></path>
            <circle class="sparkle" cx="18" cy="2" r="1.6" fill="#fff" opacity="0.9"></circle>
          </g>
        </svg>
      </span>`;
    }
    if (kind === 'super_rare') {
      return `<span class="skin-ico" aria-hidden="true">
        <svg viewBox="0 0 24 24" role="img" focusable="false">
          <defs>
            <radialGradient id="g4" cx="50%" cy="50%" r="60%">
              <stop offset="0%" stop-color="#7fffe2" stop-opacity="0.9"/>
              <stop offset="100%" stop-color="#50b4a0" stop-opacity="0.5"/>
            </radialGradient>
            <linearGradient id="g4b" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0%" stop-color="#7fffe2"/>
              <stop offset="100%" stop-color="#50b4a0"/>
            </linearGradient>
          </defs>
          <g>
            <ellipse class="super-rare-fade" cx="12" cy="12" rx="7" ry="7.8" fill="url(#g4)" opacity="0.7"></ellipse>
            <polygon points="12,5 15,12 12,19 9,12" fill="url(#g4b)" opacity="0.85"/>
            <circle class="super-rare-fade" cx="12" cy="12" r="2.2" fill="#bafff2" opacity="0.7"></circle>
            <circle cx="17" cy="8" r="0.7" fill="#bafff2" opacity="0.7"/>
          </g>
        </svg>
      </span>`;
    }
    if (kind === 'rare') {
      return `<span class="skin-ico" aria-hidden="true">
        <svg viewBox="0 0 24 24" role="img" focusable="false">
          <defs>
            <linearGradient id="g3" x1="0" x2="1">
              <stop offset="0" stop-color="#ffd7a6"/><stop offset="1" stop-color="#c4b5ff"/>
            </linearGradient>
          </defs>
          <g>
            <path class="pulse" d="M12 2 L15 9 L22 10 L17 14 L18.5 21 L12 17.8 L5.5 21 L7 14 L2 10 L9 9 Z" fill="url(#g3)"></path>
            <g class="sparkle" transform="translate(0,0)">
              <circle cx="4.8" cy="4.8" r="0.9" fill="#fff" opacity="0.9"></circle>
            </g>
          </g>
        </svg>
      </span>`;
    }
    if (kind === 'no') {
      return `<span class="skin-ico" aria-hidden="true">
        <svg viewBox="0 0 24 24" role="img" focusable="false">
          <g>
            <rect x="3" y="7" width="18" height="10" rx="3" ry="3" fill="rgba(180,180,180,0.12)"></rect>
            <line x1="5" y1="9" x2="19" y2="15" stroke="rgba(200,200,200,0.28)" stroke-width="1.6"></line>
            <circle class="sparkle" cx="19" cy="5" r="1.2" fill="#b0b0b0"></circle>
          </g>
        </svg>
      </span>`;
    }
    return `<span class="skin-ico" aria-hidden="true">
      <svg viewBox="0 0 24 24" role="img" focusable="false">
        <g>
          <circle cx="7" cy="12" r="2.6" fill="#9fd1ff" class="pulse"></circle>
          <rect x="11" y="8" width="9" height="8" rx="3" fill="rgba(159,209,255,0.06)"></rect>
        </g>
      </svg>
    </span>`;
  }

  function rendererFor(collection) {
    if (collection === 'private') return function(params) {
      return `
<div class="skin-desc-wrap skin-collection--private" aria-hidden="false" tabindex="0">
  <div style="position:relative;z-index:2;text-align:center;">
    <div class="skin-collection__label">${params.collectionLabel}:</div>
    <div class="skin-collection__title rainbow">${svgForCollection('private')} ${params.collectionText}</div>
  </div>
  <div style="width:100%;display:flex;justify-content:center;position:relative;z-index:2;">
    <div class="skin-type ${params.typeKey === 'no_sale' ? 'skin-type--small' : ''}">${params.typeText}</div>
  </div>
</div>
`;
    };
    if (collection === 'unical') return function(params) {
      return `
<div class="skin-desc-wrap skin-collection--unical" aria-hidden="false" tabindex="0">
  <div style="position:relative;z-index:2;text-align:center;">
    <div class="skin-collection__label">${params.collectionLabel}:</div>
    <div class="skin-collection__title unical-gradient">${svgForCollection('unical')} ${params.collectionText}</div>
  </div>
  <div style="width:100%;display:flex;justify-content:center;position:relative;z-index:2;">
    <div class="skin-type ${params.typeKey === 'no_sale' ? 'skin-type--small' : ''}" style="border-color:rgba(102,126,234,0.3);background:linear-gradient(180deg, rgba(102,126,234,0.15), rgba(118,75,162,0.1));color:#ddd;">
      ${params.typeText}
    </div>
  </div>
</div>
`;
    };
    if (collection === 'super_rare') return function(params) {
      return `
<div class="skin-desc-wrap skin-collection--super_rare" aria-hidden="false" tabindex="0">
  <div style="position:relative;z-index:2;text-align:center;">
    <div class="skin-collection__label">${params.collectionLabel}:</div>
    <div class="skin-collection__title super_rare-gradient">${svgForCollection('super_rare')} ${params.collectionText}</div>
  </div>
  <div style="width:100%;display:flex;justify-content:center;position:relative;z-index:2;">
    <div class="skin-type ${params.typeKey === 'no_sale' ? 'skin-type--small' : ''}" style="border-color:rgba(80,180,160,0.18);background:linear-gradient(180deg, rgba(120,255,220,0.08), rgba(80,180,160,0.10));color:#eafff7;">
      ${params.typeText}
    </div>
  </div>
</div>
`;
    };
    if (collection === 'rare') return function(params) {
      return `
<div class="skin-desc-wrap skin-collection--rare" aria-hidden="false" tabindex="0">
  <div style="position:relative;z-index:2;text-align:center;">
    <div class="skin-collection__label">${params.collectionLabel}:</div>
    <div class="skin-collection__title rare-gradient">${svgForCollection('rare')} ${params.collectionText}</div>
  </div>
  <div style="width:100%;display:flex;justify-content:center;position:relative;z-index:2;">
    <div class="skin-type ${params.typeKey === 'no_sale' ? 'skin-type--small' : ''}" style="border-color:rgba(200,160,40,0.18);background:linear-gradient(180deg, rgba(255,248,235,0.06), rgba(230,230,255,0.03));color:#fff;">
      ${params.typeText}
    </div>
  </div>
</div>
`;
    };
    if (collection === 'no') return function(params) {
      return `
<div class="skin-desc-wrap skin-collection--no" aria-hidden="false" tabindex="0">
  <div style="text-align:center;position:relative;z-index:2;">
    <div class="skin-collection__label" style="color:rgba(170,170,170,0.85)">${params.collectionLabel}:</div>
    <div style="font-size:11px;color:rgba(170,170,170,0.95);text-transform:uppercase;letter-spacing:0.6px;">${svgForCollection('no')}${params.collectionText}</div>
  </div>
  <div style="width:100%;display:flex;justify-content:center;position:relative;z-index:2;">
    <div class="skin-type ${params.typeKey === 'no_sale' ? 'skin-type--small' : ''}" style="border:1px solid rgba(160,160,160,0.18);background:rgba(25,25,25,0.14);color:rgba(200,200,200,0.95);">
      ${params.typeText}
    </div>
  </div>
</div>
`;
    };
    return function(params) {
      return `
<div class="skin-desc-wrap skin-collection--default" aria-hidden="false" tabindex="0">
  <div style="text-align:center;position:relative;z-index:2;">
    <div class="skin-collection__label">${params.collectionLabel}:</div>
    <div style="font-size:12px;font-weight:700;color:#9fd1ff;text-transform:uppercase;letter-spacing:0.8px;" class="skin-collection__title">
      ${svgForCollection('default')}${params.collectionText}
    </div>
  </div>
  <div style="width:100%;display:flex;justify-content:center;position:relative;z-index:2;">
    <div class="skin-type ${params.typeKey === 'no_sale' ? 'skin-type--small' : ''}" style="border:1px solid rgba(74,158,255,0.25);background:linear-gradient(180deg, rgba(74,158,255,0.1), rgba(255,255,255,0.02));color:#dff3ff;font-weight:700;">
      ${params.typeText}
    </div>
  </div>
</div>
`;
    };
  }

  ensureSkinStyles();

  const desc = document.querySelector('.skin-active-desc');
  if (!desc) return;

  const skin = typeof skins !== 'undefined' ? skins[skinName] : undefined;
  if (!skin) return;

  const collection = skin.collection || 'default';
  const type = skin.type || 'free';
  const lang = getCurrentLang();

  const collectionText = tCollection(collection, lang);
  const typeText = tType(type, lang);
  const collectionLabel = tLabel('collection', lang);

  const renderer = rendererFor(collection) || rendererFor('default');

  const html = renderer({ collectionText, typeText, collectionLabel, typeKey: type });

  desc.innerHTML = html;
}




export async function updateUI() {
  const lang = await getLang();
  const dict = langData[lang];
  document.querySelectorAll('[lang-title]').forEach(el => {
    const key = el.getAttribute('lang-title');
    if (dict && dict[key]) {
      el.innerHTML = dict[key];
    }
  });
  document.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('active'));
  const btn = document.querySelector(`.lang-btn[data-lang="${lang}"]`);
  if (btn) btn.classList.add('active');
  
  document.getElementById('loading').style.display = '';
}