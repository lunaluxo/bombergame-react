import { getCsrfToken } from "./api/call_get.js";
import { renderUser } from "./app_UX.js";
import { updatePluto } from "./api/call_other.js";
const texts = {
  ru: {
    title: "Поддержка создателя игры BomberGame",
    desc: "Вы поддерживаете разработчика игры BomberGame. Все платежи проходят через CryptoBot.",
    pay: "Оплатить",
    cancel: "Отмена",
    checking: "⏳ Проверка статуса оплаты, пожалуйста, подождите...",
    success: "✅ Оплата прошла успешно! Спасибо за вашу поддержку ❤️",
    fail: "❌ Ошибка при оплате, попробуйте снова.",
    label_amount: "Сумма к оплате:",
    label_pluto: "Вы получите:"
  },
  en: {
    title: "Support the creator of BomberGame",
    desc: "You are supporting the developer of BomberGame. All payments are processed via CryptoBot.",
    pay: "Pay",
    cancel: "Cancel",
    checking: "⏳ Checking the payment status, please wait...",
    success: "✅ Payment successful! Thank you for your support ❤️",
    fail: "❌ Payment error, please try again.",
    label_amount: "Amount to pay:",
    label_pluto: "You will receive:"
  },
  pl: {
    title: "Wspieraj twórcę gry BomberGame",
    desc: "Wspierasz twórcę gry BomberGame. Wszystkie płatności są przetwarzane przez CryptoBot.",
    pay: "Zapłać",
    cancel: "Anuluj",
    checking: "⏳ Sprawdzanie statusu płatności, proszę czekać...",
    success: "✅ Płatność zakończona sukcesem! Dziękujemy za wsparcie ❤️",
    fail: "❌ Błąd płatności, spróbuj ponownie.",
    label_amount: "Kwota do zapłaty:",
    label_pluto: "Otrzymasz:"
  },
  de: {
    title: "Unterstütze den Entwickler von BomberGame",
    desc: "Du unterstützt den Entwickler von BomberGame. Alle Zahlungen werden über CryptoBot abgewickelt.",
    pay: "Bezahlen",
    cancel: "Abbrechen",
    checking: "⏳ Überprüfung des Zahlungsstatus, bitte warten...",
    success: "✅ Zahlung erfolgreich! Vielen Dank für Ihre Unterstützung ❤️",
    fail: "❌ Zahlungsfehler, bitte versuchen Sie es erneut.",
    label_amount: "Zu zahlender Betrag:",
    label_pluto: "Sie erhalten:"
  },
  es: {
    title: "Apoya al creador de BomberGame",
    desc: "Estás apoyando al desarrollador de BomberGame. Todos los pagos se procesan a través de CryptoBot.",
    pay: "Pagar",
    cancel: "Cancelar",
    checking: "⏳ Verificando el estado del pago, por favor espera...",
    success: "✅ ¡Pago exitoso! Gracias por tu apoyo ❤️",
    fail: "❌ Error en el pago, por favor inténtalo de nuevo.",
    label_amount: "Cantidad a pagar:",
    label_pluto: "Recibirás:"
  },
  fr: {
    title: "Soutenez le créateur de BomberGame",
    desc: "Vous soutenez le développeur de BomberGame. Tous les paiements sont traités via CryptoBot.",
    pay: "Payer",
    cancel: "Annuler",
    checking: "⏳ Vérification de l'état du paiement, veuillez patienter...",
    success: "✅ Paiement réussi ! Merci pour votre soutien ❤️",
    fail: "❌ Erreur de paiement, veuillez réessayer.",
    label_amount: "Montant à payer:",
    label_pluto: "Vous recevrez:"
  },
  it: {
    title: "Supporta il creatore di BomberGame",
    desc: "Stai supportando lo sviluppatore di BomberGame. Tutti i pagamenti sono elaborati tramite CryptoBot.",
    pay: "Paga",
    cancel: "Annulla",
    checking: "⏳ Controllo dello stato del pagamento, attendere prego...",
    success: "✅ Pagamento riuscito! Grazie per il tuo supporto ❤️",
    fail: "❌ Errore di pagamento, riprova.",
    label_amount: "Importo da pagare:",
    label_pluto: "Riceverai:"
  },
  ja: {
    title: "BomberGameの開発者を支援する",
    desc: "BomberGameの開発者を支援します。すべての支払いはCryptoBotを通じて処理されます。",
    pay: "支払う",
    cancel: "キャンセル",
    checking: "⏳ 支払い状況を確認しています、少々お待ちください...",
    success: "✅ 支払いが完了しました！ご支援ありがとうございます ❤️",
    fail: "❌ 支払いエラーが発生しました。もう一度お試しください。",
    label_amount: "支払金額：",
    label_pluto: "受け取る量："
  }
  };
  
function getActiveLang() {
    return document.querySelector(".lang-btn.active")?.dataset.lang || "en";
}

document.querySelector(".support-buy-btn").addEventListener("click", () => {
    const lang = getActiveLang();
    const t = texts[lang];
  
    const modal = document.querySelector(".payment-modal");
    modal.querySelector(".payment-title").innerText = t.title;
    modal.querySelector(".payment-desc").innerText = t.desc;
  
    const payBtn = modal.querySelector(".pay-btn");
    const cancelBtn = modal.querySelector(".cancel-btn");
    const closeBtn = modal.querySelector(".modal-close");

    payBtn.style.display = "inline-flex";
    cancelBtn.style.display = "inline-flex";
    closeBtn.style.display = "none";

    payBtn.disabled = false;
    payBtn.style.cursor = "pointer";
    payBtn.style.backgroundColor = "transparent";
    payBtn.style.color = "#00ffc3";
    payBtn.innerText = t.pay;

    cancelBtn.innerText = t.cancel;

    const item = document.querySelector(".support-item.active") || document.querySelector(".support-item");
    const dollar = item.dataset.dollar;
    const pluto = item.dataset.plu;
  
    modal.querySelector(".payment-amount").innerText = `${dollar} $`;
    modal.querySelector(".payment-pluto").innerHTML = `${pluto} <i class="plutonium-icon icon"></i>`;
    modal.querySelector(".payment-summary .summary-row:nth-child(1) .label").innerText = t.label_amount;
    modal.querySelector(".payment-summary .summary-row:nth-child(2) .label").innerText = t.label_pluto;
  
    modal.dataset.currentItem = item.dataset.plu;
    modal.style.display = "flex";

    const statusBox = modal.querySelector(".payment-status");
    statusBox.style.display = "none";
});

document.querySelector(".payment-modal .cancel-btn").addEventListener("click", closeModal);
document.querySelector(".payment-modal .modal-close").addEventListener("click", closeModal);

function closeModal() {
    const modal = document.querySelector(".payment-modal");
    modal.style.display = "none";

    const statusBox = modal.querySelector(".payment-status");
    statusBox.style.display = "none";
    statusBox.querySelector(".loading").style.display = "none";
    statusBox.querySelector(".success").style.display = "none";
    statusBox.querySelector(".fail").style.display = "none";

    modal.querySelector(".pay-btn").style.display = "inline-flex";
    modal.querySelector(".cancel-btn").style.display = "inline-flex";
    modal.querySelector(".modal-close").style.display = "none";
}

document.querySelector(".payment-modal .pay-btn").addEventListener("click", async function() {
    const modal = document.querySelector(".payment-modal");
    const statusBox = modal.querySelector(".payment-status");
    const lang = getActiveLang();
    const t = texts[lang];

    const payBtn = modal.querySelector(".pay-btn");
    const cancelBtn = modal.querySelector(".cancel-btn");
    const closeBtn = modal.querySelector(".modal-close");
    const itemPluto = modal.dataset.currentItem;

    statusBox.style.display = "block";
    statusBox.querySelector(".loading").innerText = t.checking;
    statusBox.querySelector(".loading").style.display = "inline";
    statusBox.querySelector(".success").style.display = "none";
    statusBox.querySelector(".fail").style.display = "none";

    const item = document.querySelector(`.support-item[data-plu="${itemPluto}"]`);
    const dollar = item.dataset.dollar;

    const Csrf = await getCsrfToken();


    try {
        const res = await fetch("/api/create_invoice", {
            method: "POST",
            headers: { "Content-Type": "application/json", 'CSRF-Token': Csrf },
            body: JSON.stringify({ amount: dollar, plu: itemPluto })
        });
        const { pay_url, invoice_id } = await res.json();

        window.open(pay_url, "_blank");

        let paid = false;
        while (!paid) {
            await new Promise(r => setTimeout(r, 4000));
            const check = await fetch(`/api/check_invoice/${invoice_id}`);
            const { status } = await check.json();
            if (status === "paid") {
                paid = true;
                statusBox.querySelector(".loading").style.display = "none";

                const successEl = statusBox.querySelector(".success");
                successEl.innerText = t.success;
                successEl.style.display = "inline";

                successEl.style.animation = "pulseText 1s ease-in-out infinite alternate";

                payBtn.style.display = "none";
                cancelBtn.style.display = "none";

                closeBtn.style.display = "inline-flex";
                closeBtn.innerText = "✕";
                await updatePluto(itemPluto);

                await new Promise(resolve => setTimeout(resolve, 1000))
                
                await renderUser();

                break;
            }
        }
    } catch (e) {
        console.error(e);
        statusBox.querySelector(".loading").style.display = "none";
        statusBox.querySelector(".fail").innerText = t.fail;
        statusBox.querySelector(".fail").style.display = "inline";
    }
});