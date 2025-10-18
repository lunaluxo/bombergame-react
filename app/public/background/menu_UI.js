import { getCsrfToken, getUser, getLang } from "./api/call_get.js";
import { renderUser } from "./app_UX.js";
import { updateUI } from "./app_UX.js";

document.getElementById('ownerLink').addEventListener('click', () => {
  window.open('https://t.me/lunaluxo', '_blank');
});

export function $$(sel) {
  return document.querySelector(sel)
}

function setActive(clickedBtn) {
  document.querySelectorAll('.btn').forEach(b => b.classList.remove('active'))
  clickedBtn.classList.add('active')
}

function toggleView(id) {
  const sections = {
    profile:  '.block-profile',
    help:     '.block-help',
    settings: '.block-settings',
    rankings: '.block-rankings',
    shop: '.block-shop',
    skins: '.block-skin',
    achievements: '.block-achiev',
    block_board: '.block-board',
  }
  Object.values(sections).forEach(sel => {
    const el = $$(sel)
    if (el) el.style.display = 'none'
  })
  const selector = sections[id]
  const toShow = $$(selector)
  if (toShow) toShow.style.display = id === 'profile' ? 'flex' : ''
  if (id === 'help' && !toggleView.helpInit) {
    toggleView.helpInit = true
    initHelp()
  }
}

window.logout = async function (clickedBtn) {
  setActive(clickedBtn);
  const Csrf = await getCsrfToken();

  fetch('/logout', {
    method: 'POST',
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      'CSRF-Token': Csrf
    }
  })
  .then(r => {
    if (r.ok) {
      window.location.href = '/';
    }
  });
};

function checkHashAndActivate() {
  const hash = window.location.hash.slice(1)
  if (!hash) return
  const btn = document.getElementById(hash)
  if (!btn) return
  setActive(btn)
  toggleView(hash)
}

function initHelp() {
  const buttons = document.querySelectorAll('.help-btn')
  const panels  = document.querySelectorAll('.content-panel')
  const container = document.querySelector('.help-content')
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('active'))
      btn.classList.add('active')
      const tgt = btn.dataset.target
      panels.forEach(p => {
        if (p.id === tgt) p.classList.add('active')
        else p.classList.remove('active')
      })
      container.scrollTop = 0
    })
  })
}

function preloadImages(paths) {
    return new Promise((resolve) => {
        let loaded = 0;
        const images = {};

        paths.forEach(path => {
            const img = new Image();
            img.onload = checkIfAllLoaded;
            img.onerror = checkIfAllLoaded; 
            img.src = path;
            images[path] = img;
        });

        function checkIfAllLoaded() {
            loaded++;
            if (loaded === paths.length) {
                resolve(images);
            }
        }
    });
}

document.addEventListener('DOMContentLoaded', async () => {
  try {
    const res = await fetch('/api/user/me', { credentials: 'same-origin' })
    const data = await res.json()
    if (!data.ok) return window.location.href = '/'
    renderUser(data.user)

    await preloadImages([
        '../assets/map/tileset.png',
        '../assets/player/test_rank.png',
        '../assets/player/achievs.png',
        '../assets/background.jpg',
        '../assets/player/profile_sprite.png',
        '../assets/player/medales.png'
    ]);
    
    updateUI();
  } catch {
    return window.location.href = '/'
  }
    
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.id;
      setActive(btn);
      toggleView(id);
      window.location.hash = id;
    });
  });

  window.addEventListener('hashchange', checkHashAndActivate);
  checkHashAndActivate();
});