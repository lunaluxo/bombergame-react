import { getCsrfToken, getLang } from './api/call_get.js'
import { achievementsConfig } from './cfg.js'
async function loadAchievements() {
  try {
    const lang = await getLang();
    const csrfToken = await getCsrfToken();

    const res = await fetch('/api/achievs', {
      method: 'GET',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        'CSRF-Token': csrfToken
      }
    });

    const data = await res.json();
    if (!data.ok || !data.achievs) {
      console.error('Invalid achievements data', data);
      return;
    }

    renderAchievements(data.achievs, lang);
  } catch (err) {
    console.error('Fetch error:', err);
  }
}

document.addEventListener('DOMContentLoaded', loadAchievements);


function renderAchievements(achievs, lang) {
  document.querySelectorAll(".achievement").forEach(el => {
    const key   = el.dataset.achiev;
    const cfg   = achievementsConfig[key];
    const count = achievs[key];
    if (!cfg || typeof count !== 'number') return;

    const { thresholds, text } = cfg;
    const total  = thresholds.length;
    const active = thresholds.filter(t => count >= t).length;

    const name = text[lang].name;
    const desc = text[lang].desc.replace('{count}', count);

    let starsHTML = "";
    for (let i = 0; i < total; i++) {
      const cls = i < active ? "active" : "slot";
      starsHTML += `
        <div class="star-frame" data-idx="${i}" data-achiev="${key}">
          <div class="star star-${i+1} ${cls}"></div>
        </div>`;
    }

    let nextHTML;
    if (active < total) {
      const nextThreshold = thresholds[active];
      const remaining = nextThreshold - count;
      if (lang === 'ru') {
        nextHTML = `<div class="next-star">До след уровня: ${remaining}</div>`;
      } else {
        nextHTML = `<div class="next-star">To next level: ${remaining}</div>`;
      }
    } else {
      const doneText = lang === 'ru' ? 'Достижение пройдено' : 'All stars unlocked';
      nextHTML = `<div class="next-star">${doneText}</div>`;
    }

    el.innerHTML = `
      <div class="achiev-header">
        <span class="achiev-name">${name}</span>
        <span class="achiev-desc">${desc}</span>
      </div>
      <div class="stars-row">${starsHTML}</div>
      ${nextHTML}
    `;
  });

  document.querySelectorAll('.star-frame .star.active').forEach(star => {
    const frame = star.parentElement;
    frame.style.cursor = 'pointer';
    frame.addEventListener('click', () => {
      const key = frame.dataset.achiev;
      const idx = +frame.dataset.idx;
      const cfg = achievementsConfig[key];
      openStyledModal(cfg.text[lang].name, cfg.starDesc[lang][idx]);
    });
  });
}

function openStyledModal(titleText, bodyText) {
  const existing = document.getElementById("achievement-modal");
  if (existing) existing.remove();

  const overlay = document.createElement("div");
  overlay.id = "achievement-modal";
  Object.assign(overlay.style, {
    position: "fixed", top: 0, left: 0,
    width: "100vw", height: "100vh",
    background: "rgba(0,0,0,0.7)",
    display: "flex", justifyContent: "center", alignItems: "center",
    zIndex: 10000
  });

  const box = document.createElement("div");
  Object.assign(box.style, {
    background: "#1f1f1f",
    border: "2px solid #00ffc3",
    borderRadius: "12px",
    padding: "24px",
    maxWidth: "400px",
    width: "90%",
    color: "#f0f0f0",
    fontFamily: "'Orbitron', sans-serif",
    position: "relative",
    boxShadow: "0 0 20px rgba(0,255,195,0.5)",
    textAlign: "center"
  });

  const closeBtn = document.createElement("button");
  closeBtn.innerHTML = "✕";
  Object.assign(closeBtn.style, {
    position: "absolute", top: "12px", right: "16px",
    background: "none", border: "none",
    color: "#00ffc3", fontSize: "20px", cursor: "pointer"
  });
  closeBtn.addEventListener("click", () => overlay.remove());

  const titleEl = document.createElement("h2");
  titleEl.textContent = titleText;
  Object.assign(titleEl.style, {
    margin: "0 0 12px",
    fontSize: "1.4rem",
    color: "#00ffc3"
  });

  const descEl = document.createElement("p");
  descEl.textContent = bodyText;
  Object.assign(descEl.style, {
    margin: "0",
    fontSize: "1rem",
    lineHeight: "1.4"
  });

  box.append(closeBtn, titleEl, descEl);
  overlay.append(box);
  overlay.addEventListener("click", e => {
    if (e.target === overlay) overlay.remove();
  });

  document.body.append(overlay);
}