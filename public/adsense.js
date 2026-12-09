/* ==========================================================================
   Klipa — Integrador Google AdSense
   ==========================================================================
   1. Substitua ADSENSE_CLIENT abaixo e no index.html pelo seu ID real
      (ex.: "ca-pub-1234567890123456").
   2. Substitua os data-ad-slot no index.html pelos IDs dos blocos criados
      no painel do Google AdSense.
   ========================================================================== */

(() => {
  const ADSENSE_CLIENT = 'ca-pub-SEU_PUBLISHER_ID';
  const isConfigured =
    ADSENSE_CLIENT.startsWith('ca-pub-') &&
    !ADSENSE_CLIENT.includes('SEU_PUBLISHER_ID');

  function pushSlot(insEl) {
    if (!isConfigured || !insEl || insEl.dataset.adLoaded === 'true') return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      insEl.dataset.adLoaded = 'true';
    } catch (_err) {
      // AdSense script ainda carregando ou bloqueado pelo navegador
    }
  }

  function initVisibleAds() {
    const placeholders = document.querySelectorAll('[data-ad-placeholder]');
    const slots = document.querySelectorAll('ins.adsbygoogle');

    if (isConfigured) {
      placeholders.forEach((el) => {
        el.style.display = 'none';
      });
      slots.forEach((ins) => {
        // O bloco in-flow só é inicializado quando o painel de download abre
        if (ins.id !== 'adSlotInflow') {
          pushSlot(ins);
        }
      });
    } else {
      // Mantém visualização limpa dos blocos enquanto o ID real não foi inserido
      slots.forEach((ins) => {
        ins.style.display = 'none';
      });
    }
  }

  // Exposto para o app.js ativar o bloco 300x250 quando o painel de download aparecer
  window.KlipaAds = {
    isConfigured,
    loadInflowAd() {
      const inflow = document.getElementById('adSlotInflow');
      if (inflow) pushSlot(inflow);
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initVisibleAds);
  } else {
    initVisibleAds();
  }
})();
