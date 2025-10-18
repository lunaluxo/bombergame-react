import { getCsrfToken, getUser } from "./api/call_get.js";
import { langData } from "./cfg.js"
document.querySelectorAll('.settings-tab').forEach(btn => {
  btn.addEventListener('click', ()=>{
    document.querySelectorAll('.settings-tab').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.settings-panel').forEach(p=>p.classList.remove('active'));
    document.getElementById(btn.dataset.target).classList.add('active');
  });
});

const fpsButtons = document.querySelectorAll('#fpsButtons button');

if (fpsButtons.length > 0) {
  fpsButtons.forEach(btn => {
    btn.addEventListener('click', async () => {
      const fps = btn.getAttribute('data-fps');

      fpsButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      try {
        const Csrf = await getCsrfToken(); 

        const response = await fetch('/api/settings/framerate', { 
          method: 'POST', 
          credentials: 'same-origin',
          headers: {
            'Content-Type': 'application/json', 
            'CSRF-Token': Csrf
          }, 
          body: JSON.stringify({ fps }) 
        });

        if (!response.ok) {
          console.error('Failed to update framerate');
        }
      } catch (error) {
        console.error('Error updating framerate:', error);
      }
    });
  });
}

async function UpdateFrameUI() {
  const user = await getUser();
  const framerate = user.framerate;

  document.querySelectorAll('.fps').forEach(b => b.classList.remove('active'));
  if (framerate !== null) {
    const btn = document.querySelector(`.fps[data-fps="${framerate}"]`);
    if (btn) btn.classList.add('active');
  }
}

const fullscreenToggle = document.getElementById('fullscreenToggle');
if (fullscreenToggle) {
  fullscreenToggle.addEventListener('change', e => {
    if (e.target.checked) document.documentElement.requestFullscreen();
    else if (document.fullscreenElement) document.exitFullscreen();
  });
}

document.querySelectorAll('.lang-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
});

document.addEventListener('DOMContentLoaded', () => {
  UpdateFrameUI();
})

document.querySelectorAll('.lang-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const selectedLang = btn.dataset.lang;
    if (langData[selectedLang]) {
      updateLanguageUI(selectedLang);
    }
  });
});

async function updateLanguageUI(lang) {
  const dict = langData[lang];

  document.querySelectorAll('[lang-title]').forEach(el => {
    const key = el.getAttribute('lang-title');
    if (dict && dict[key]) {
      el.innerHTML = dict[key];
    }
  });

  try {
    const csrf = await getCsrfToken();

    const res = await fetch('/api/user/updateLang', {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        'CSRF-Token': csrf
      },
      body: JSON.stringify({ lang })
    });

    if (res.status === 404) {
      console.warn('❌ Endpoint /api/user/updateLang not found on server. Language change will not be saved.');
      return;
    }

    if (!res.ok) {
      throw new Error(`Endpoint error: ${res.status}`);
    }

    const data = await res.json();
  } catch (err) {
    console.log('❌Not save language:', err);
  }
}

