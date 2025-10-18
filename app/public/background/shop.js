import { getCsrfToken, getLang, getUser } from "./api/call_get.js";
import { renderUser, updateTimers } from "./app_UX.js";
import { langData } from "./cfg.js";

const tabs  = document.querySelectorAll('.tab-btn');
const pages = document.querySelectorAll('.tab-content');

tabs.forEach(btn => {
    btn.addEventListener('click', () => {
        tabs.forEach(x => x.classList.remove('active'));
        pages.forEach(p => p.classList.add('hidden'));

        btn.classList.add('active');
        document.querySelector(`.tab-content.${btn.dataset.target}`).classList.remove('hidden');
    });
});

document.querySelectorAll('.shop-item').forEach(item => {
    const btn = item.querySelector('.buy-btn');

    btn.addEventListener('click', async () => {
        const name  = item.dataset.name || 'Товар';
        const desc  = item.querySelector('.desc')?.textContent || 'Описание отсутствует';
        const cost  = item.dataset.cost || '0';
        const modal = document.querySelector('.confirm-buy');

        modal.style.display = 'flex';

        let iconContainer = modal.querySelector('[data-role="item-icon"]');

        if (!iconContainer) {
            iconContainer = modal.querySelector('.item-icon');
            if (iconContainer) {
                iconContainer.setAttribute('data-role', 'item-icon');
            }
        }

        if (iconContainer) {
            iconContainer.className = `perks ${name}`;
        }

        modal.querySelector('.desc-buy').textContent = desc;

        const lang    = await getLang();
        const buyText = langData[lang]?.buy || "Купить";

        modal.querySelector('.confirm-btn').innerHTML = `${buyText} за ${cost} <i class="plutonium-icon icon"></i>`;
    });
});

document.querySelector('.close-preview').addEventListener('click', () => {
  document.querySelector('.confirm-buy').style.display = 'none';
});

let currentSelectedPaurap = '';

document.querySelectorAll('.shop-item').forEach(item => {
  const btn = item.querySelector('.buy-btn');
  btn.addEventListener('click', () => {
    const name = item.dataset.name || 'Товар';
    const desc = item.querySelector('.desc')?.textContent || 'Описание отсутствует';
    const cost = item.dataset.cost || '0';

    currentSelectedPaurap = name;

    const modal = document.querySelector('.confirm-buy');
    modal.style.display = 'flex';

    let iconContainer = modal.querySelector('[data-role="item-icon"]');
    if (!iconContainer) {
      iconContainer = modal.querySelector('.item-icon');
      if (iconContainer) {
        iconContainer.setAttribute('data-role', 'item-icon');
      }
    }

    if (iconContainer) {
      iconContainer.className = `perks ${name}`;
    }

    modal.querySelector('.desc-buy').textContent = desc;

    getLang().then(lang => {
      const buytext = langData[lang]?.buy || "Купить";
      modal.querySelector('.confirm-btn').innerHTML = `${buytext} за ${cost} <i class="plutonium-icon icon"></i>`;
    });
  });
});

const confirmBuyModal = document.querySelector('.confirm-buy');
if (confirmBuyModal) {
  const confirmBtn = confirmBuyModal.querySelector('.confirm-btn');
  if (confirmBtn) {
    const newConfirmBtn = confirmBtn.cloneNode(true);
    confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);

    newConfirmBtn.addEventListener('click', async () => {
      if (!currentSelectedPaurap) {
        console.error('No paurap selected');
        return;
      }

      newConfirmBtn.disabled = true;
      newConfirmBtn.textContent = 'Покупка...';

      try {
        const csrf = await getCsrfToken();

        const res = await fetch('/api/buyPaurap', {
          method: 'POST',
          credentials: 'same-origin',
          headers: {
            'Content-Type': 'application/json',
            'CSRF-Token': csrf
          },
          body: JSON.stringify({ paurap: currentSelectedPaurap })
        });

        const j = await res.json();

        if (!j.ok) {
          if (j.error === 'not_enough_pluto') {
            document.querySelector('.confirm-buy').style.display = 'none';
            showWarnBuy();
          } else if (j.error === 'invalid_perk') {
            console.warn('Error, none selected paurape');
          } else {
            console.error('Error buy:', j.error);
          }
          return;
        }

        document.querySelector('.confirm-buy').style.display = 'none';
        await renderUser();
        await updateTimers();
        await updateShopUI();

      } catch (err) {
        console.error('Ошибка при покупке:', err);
      } finally {
        newConfirmBtn.disabled = false;
        const lang = await getLang();
        const buytext = langData[lang]?.buy || "Купить";
        newConfirmBtn.innerHTML = `${buytext} за 5 <i class="plutonium-icon icon"></i>`;
      }
    });
  }
}



const warnBuyOverlay = document.getElementById('warnBuy');
const warnBuyClose = warnBuyOverlay.querySelector('.warn-buy-close');
const buyPlutoniumBtn = warnBuyOverlay.querySelector('.buy-plutonium-btn');

function showWarnBuy() {
  warnBuyOverlay.classList.add('active');
}

function hideWarnBuy() {
  warnBuyOverlay.classList.remove('active');
}

warnBuyClose.addEventListener('click', hideWarnBuy);
warnBuyOverlay.addEventListener('click', (e) => {
  if (e.target === warnBuyOverlay) hideWarnBuy();
});

buyPlutoniumBtn.addEventListener('click', () => {
  hideWarnBuy();
  const modal = document.getElementById('plutonium-shop-modal');
  modal.style.display = 'flex';
});

document.addEventListener('DOMContentLoaded', () => {
    const openButton    = document.getElementById('open-plutonium-shop-button');
    const modal         = document.getElementById('plutonium-shop-modal');
    const overlay       = modal.querySelector('.plutonium-shop-overlay');
    const closeButton   = modal.querySelector('.plutonium-cancel-button');
    const cancelButton  = modal.querySelector('.plutonium-cancel-button');
    const gridContainer = modal.querySelector('.plutonium-shop-grid');
    const buyButton     = modal.querySelector('.plutonium-buy-button');

    let selectedPlu    = 0;
    let selectedDollar = 0;

    const openModal = () => { modal.style.display = 'flex'; };

    const closeModal = () => {
        modal.style.display = 'none';
        gridContainer.querySelectorAll('.plutonium-shop-item.active')
        .forEach(item => item.classList.remove('active'));
        buyButton.classList.add('plutonium-disabled');
        buyButton.textContent = 'Купить';
    };

    openButton?.addEventListener('click', openModal);
    overlay.addEventListener('click', closeModal);
    closeButton.addEventListener('click', closeModal);
    cancelButton.addEventListener('click', closeModal);

    const shopItems = gridContainer.querySelectorAll('.plutonium-shop-item');
    shopItems.forEach(card => {
        card.addEventListener('click', async () => {
            shopItems.forEach(otherCard => otherCard.classList.remove('active'));
            card.classList.add('active');

            selectedPlu = card.getAttribute('data-plu');
            selectedDollar = card.getAttribute('data-dollar');

            const lang = await getLang();
            let text = '';

            switch (lang) {
            case 'ru':
                text = `Купить ${selectedPlu} <i class="plutonium-icon"></i> за ${selectedDollar}$`;
                break;
            case 'en':
                text = `Buy ${selectedPlu} <i class="plutonium-icon"></i> for ${selectedDollar}$`;
                break;
            case 'pl':
                text = `Kup ${selectedPlu} <i class="plutonium-icon"></i> za ${selectedDollar}$`;
                break;
            case 'de':
                text = `Kaufen Sie ${selectedPlu} <i class="plutonium-icon"></i> für ${selectedDollar}$`;
                break;
            case 'es':
                text = `Comprar ${selectedPlu} <i class="plutonium-icon"></i> por ${selectedDollar}$`;
                break;
            case 'fr':
                text = `Acheter ${selectedPlu} <i class="plutonium-icon"></i> pour ${selectedDollar}$`;
                break;
            case 'it':
                text = `Compra ${selectedPlu} <i class="plutonium-icon"></i> per ${selectedDollar}$`;
                break;
            case 'ja':
                text = `${selectedPlu} <i class="plutonium-icon"></i> を ${selectedDollar}$ で購入`;
                break;
            default:
                text = `Buy ${selectedPlu} <i class="plutonium-icon"></i> for ${selectedDollar}$`;
            }

            buyButton.innerHTML = text;
            buyButton.classList.remove('plutonium-disabled');
        });
    });


    buyButton.addEventListener('click', () => {
        if (buyButton.classList.contains('plutonium-disabled')) return;
        closeModal();
    });
});





const chestBtns=document.querySelectorAll('.chest-btn'),
disp=document.querySelector('.chest-display .large');

chestBtns.forEach(b=>b.addEventListener('click',()=>{
    chestBtns.forEach(x=>x.classList.remove('active'));
    b.classList.add('active');
    disp.className=`profile-icons chest${b.dataset.chest} large`;
}));

const supportItems = document.querySelectorAll('.support-item');
const buyBtn = document.querySelector('.support-buy-btn');

supportItems.forEach(item => {
    item.addEventListener('click', async () => {
        supportItems.forEach(x => x.classList.remove('active'));
        item.classList.add('active');

        const plu = item.dataset.plu;
        const dollar = item.dataset.dollar;

        const lang = await getLang();

        let text = '';
        switch (lang) {
        case 'ru':
            text = `Купить ${plu} <i class="plutonium-icon icon"></i> за <span class="shop-price style">${dollar}$</span>`;
            break;
        case 'en':
            text = `Buy ${plu} <i class="plutonium-icon icon"></i> for <span class="shop-price style">${dollar}$</span>`;
            break;
        case 'pl':
            text = `Kup ${plu} <i class="plutonium-icon icon"></i> za <span class="shop-price style">${dollar}$</span>`;
            break;
        case 'de':
            text = `Kaufen Sie ${plu} <i class="plutonium-icon icon"></i> für <span class="shop-price style">${dollar}$</span>`;
            break;
        case 'es':
            text = `Comprar ${plu} <i class="plutonium-icon icon"></i> por <span class="shop-price style">${dollar}$</span>`;
            break;
        case 'fr':
            text = `Acheter ${plu} <i class="plutonium-icon icon"></i> pour <span class="shop-price style">${dollar}$</span>`;
            break;
        case 'it':
            text = `Compra ${plu} <i class="plutonium-icon icon"></i> per <span class="shop-price style">${dollar}$</span>`;
            break;
        case 'ja':
            text = `${plu} <i class="plutonium-icon icon"></i> を <span class="shop-price style">${dollar}$</span> で購入`;
            break;
        default:
            text = `Buy ${plu} <i class="plutonium-icon icon"></i> for <span class="shop-price style">${dollar}$</span>`;
            }
        buyBtn.innerHTML = text;

        
        buyBtn.classList.remove('disabled');
    });
});



document.addEventListener('DOMContentLoaded', async () => {
    await updateTimers();
});
