(() => {
  const PAGE = window.__KLIPA_PAGE__ || null;
  const T = PAGE && PAGE.i18n ? PAGE.i18n : null;

  const urlInput = document.getElementById('mediaUrl');
  const pasteBtn = document.getElementById('pasteBtn');
  const analyzeForm = document.getElementById('analyzeForm');
  const analyzeBtn = document.getElementById('analyzeBtn');
  const analyzeBtnLabel = document.getElementById('analyzeBtnLabel');
  const detectedPill = document.getElementById('detectedPill');
  const errorBanner = document.getElementById('errorBanner');
  const resultPanel = document.getElementById('resultPanel');
  const resultThumb = document.getElementById('resultThumb');
  const resultDuration = document.getElementById('resultDuration');
  const resultPlatform = document.getElementById('resultPlatform');
  const resultTitle = document.getElementById('resultTitle');
  const resultAuthor = document.getElementById('resultAuthor');
  const demoNotice = document.getElementById('demoNotice');
  const formatList = document.getElementById('formatList');
  const prepBox = document.getElementById('prepBox');
  const prepTitle = document.getElementById('prepTitle');
  const prepSub = document.getElementById('prepSub');
  const progressFill = document.getElementById('progressFill');
  const segmentedBtns = document.querySelectorAll('.segmented-btn');
  const exampleChips = document.querySelectorAll('.example-chip');
  const shareBtn = document.getElementById('shareBtn');
  const shareBtnLabel = document.getElementById('shareBtnLabel');

  let currentMode = 'video';
  let currentMedia = null;
  let prepTimer = null;

  function applyI18n() {
    if (!PAGE || !T) return;

    // Update language switcher links to preserve the current platform page
    document.querySelectorAll('[data-lang-link]').forEach((link) => {
      const code = link.dataset.langLink;
      if (PAGE.alternates && PAGE.alternates[code]) {
        link.href = PAGE.alternates[code];
      }
      link.classList.toggle('is-active', code === PAGE.lang);
    });

    // Update static data-i18n labels
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n;
      if (T[key]) el.textContent = T[key];
    });

    document.querySelectorAll('.ad-label').forEach((el) => {
      el.textContent = T.adLabel;
    });

    urlInput.placeholder = T.placeholder;
    pasteBtn.textContent = T.pasteBtn;
    analyzeBtnLabel.textContent = T.searchBtn;
    detectedPill.textContent = T.waitingLink;

    // Update platform cards hrefs & descriptions
    if (Array.isArray(T.platformCards)) {
      T.platformCards.forEach((card) => {
        const el = document.querySelector(`[data-platform-card="${card.id}"]`);
        if (!el) return;
        el.href = card.href;
        const nameEl = el.querySelector('.platform-name');
        const descEl = el.querySelector('.platform-detail');
        if (nameEl) nameEl.textContent = card.name;
        if (descEl) descEl.textContent = card.desc;
      });
    }

    // Update 3 steps
    const stepsGrid = document.getElementById('stepsGrid');
    if (stepsGrid && Array.isArray(T.steps)) {
      stepsGrid.innerHTML = T.steps
        .map(
          (s) =>
            `<article class="step-item"><span class="step-num">${s.num}</span><h3 class="step-title">${s.title}</h3><p class="step-text">${s.text}</p></article>`
        )
        .join('');
    }

    // Update FAQ
    const faqList = document.getElementById('faqList');
    if (faqList && Array.isArray(T.faqs)) {
      faqList.innerHTML = T.faqs
        .map(
          (f, i) =>
            `<details class="faq-item"${i === 0 ? ' open' : ''}><summary>${f.q}</summary><div class="faq-answer">${f.a}</div></details>`
        )
        .join('');
    }

    // Update Cookie bar copy
    const cookieText = document.querySelector('.cookie-text');
    const cookieRejectBtn = document.getElementById('cookieReject');
    const cookieAcceptBtn = document.getElementById('cookieAccept');
    if (cookieText) {
      cookieText.innerHTML = `${T.cookieText} <button type="button" class="cookie-link" data-legal="privacy">${T.cookieLearnMore}</button>`;
    }
    if (cookieRejectBtn) cookieRejectBtn.textContent = T.cookieEssential;
    if (cookieAcceptBtn) cookieAcceptBtn.textContent = T.cookieAccept;
  }

  const PLATFORM_MATCHERS = [
    { name: 'YouTube', re: /(youtube\.com|youtu\.be)/i },
    { name: 'X (Twitter)', re: /(twitter\.com|x\.com)/i },
    { name: 'TikTok', re: /tiktok\.com/i },
    { name: 'Instagram', re: /instagram\.com/i },
    { name: 'Pinterest', re: /(pinterest\.|pin\.it)/i }
  ];

  function updateDetectedPlatform(value) {
    const trimmed = (value || '').trim();
    if (!trimmed) {
      detectedPill.textContent = T ? T.waitingLink : 'Aguardando link';
      detectedPill.classList.remove('is-detected');
      return;
    }
    const match = PLATFORM_MATCHERS.find((p) => p.re.test(trimmed));
    if (match) {
      detectedPill.textContent = `${match.name} ${T ? T.detectedSuffix : 'detectado'}`;
      detectedPill.classList.add('is-detected');
    } else {
      detectedPill.textContent = T ? T.linkNotRecognized : 'Link não reconhecido';
      detectedPill.classList.remove('is-detected');
    }
  }

  function showError(msg) {
    errorBanner.textContent = msg;
    errorBanner.classList.add('is-visible');
  }

  function clearError() {
    errorBanner.textContent = '';
    errorBanner.classList.remove('is-visible');
  }

  function renderFormats() {
    if (!currentMedia) return;
    const list = currentMode === 'audio' ? currentMedia.formats.audio : currentMedia.formats.video;
    formatList.innerHTML = '';

    list.forEach((fmt) => {
      const row = document.createElement('div');
      row.className = 'format-row';

      const info = document.createElement('div');
      info.className = 'format-info';

      const ext = document.createElement('span');
      ext.className = 'format-ext';
      ext.textContent = fmt.ext;

      const label = document.createElement('span');
      label.className = 'format-label';
      label.textContent = fmt.label;

      const size = document.createElement('span');
      size.className = 'format-size';
      size.textContent = fmt.size;

      info.append(ext, label, size);

      if (fmt.badge) {
        const badge = document.createElement('span');
        badge.className = 'format-badge';
        badge.textContent = fmt.badge;
        info.appendChild(badge);
      }

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'download-row-btn';
      btn.textContent = T ? T.downloadBtn.replace('{ext}', fmt.ext) : `Baixar ${fmt.ext}`;
      btn.addEventListener('click', () => startDownload(fmt));

      row.append(info, btn);
      formatList.appendChild(row);
    });
  }

  function startDownload(fmt) {
    if (!currentMedia) return;
    if (prepTimer) clearInterval(prepTimer);

    prepBox.classList.add('is-visible');
    if (window.KlipaAds) window.KlipaAds.loadInflowAd();
    prepTitle.textContent = T
      ? T.prepTitle.replace('{ext}', fmt.ext).replace('{label}', fmt.label)
      : `Preparando ${fmt.ext} (${fmt.label})...`;
    prepSub.textContent = T ? T.prepSub : 'Convertendo e verificando o fluxo de mídia.';
    progressFill.style.width = '12%';

    let progress = 12;
    prepTimer = setInterval(() => {
      progress += 22;
      if (progress >= 100) {
        progress = 100;
        clearInterval(prepTimer);
        progressFill.style.width = '100%';
        prepTitle.textContent = T ? T.prepDoneTitle : 'Download iniciado!';
        prepSub.textContent =
          currentMedia.mode === 'demo'
            ? (T ? T.prepDemoSub : 'Arquivo de demonstração enviado. Instale o yt-dlp no servidor para mídia real.')
            : (T ? T.prepDoneSub : 'Seu navegador iniciou o salvamento do arquivo.');

        const params = new URLSearchParams({
          url: currentMedia.url,
          type: currentMode,
          format: fmt.id,
          title: currentMedia.title
        });
        window.location.href = `/api/download?${params.toString()}`;
      } else {
        progressFill.style.width = `${progress}%`;
      }
    }, 450);
  }

  async function analyzeUrl(url) {
    clearError();
    prepBox.classList.remove('is-visible');
    analyzeBtn.disabled = true;
    analyzeBtnLabel.textContent = T ? T.analyzingBtn : 'Analisando...';

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      });
      const data = await res.json();

      if (!res.ok) {
        resultPanel.classList.remove('is-visible');
        showError(data.error || (T ? T.networkErr : 'Não foi possível analisar este link.'));
        return;
      }

      currentMedia = data;
      resultThumb.src = data.thumbnail;
      resultDuration.textContent = data.duration || '--:--';
      resultPlatform.textContent = data.platformName;
      resultTitle.textContent = data.title;
      resultAuthor.textContent = data.views ? `${data.author} • ${data.views}` : data.author;
      demoNotice.hidden = data.mode !== 'demo';

      renderFormats();
      resultPanel.classList.add('is-visible');
    } catch (_err) {
      showError(T ? T.networkErr : 'Erro de conexão com o servidor. Verifique se o backend está rodando.');
    } finally {
      analyzeBtn.disabled = false;
      analyzeBtnLabel.textContent = T ? T.searchBtn : 'Buscar mídia';
    }
  }

  // Events
  urlInput.addEventListener('input', (e) => updateDetectedPlatform(e.target.value));

  pasteBtn.addEventListener('click', async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        urlInput.value = text.trim();
        updateDetectedPlatform(urlInput.value);
        urlInput.focus();
      }
    } catch (_err) {
      showError('Não foi possível acessar a área de transferência. Use Ctrl+V no campo.');
    }
  });

  segmentedBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      segmentedBtns.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      currentMode = btn.dataset.mode;
      if (currentMedia) renderFormats();
    });
  });

  exampleChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const exampleUrl = chip.dataset.example;
      urlInput.value = exampleUrl;
      updateDetectedPlatform(exampleUrl);
      analyzeUrl(exampleUrl);
    });
  });

  analyzeForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = urlInput.value.trim();
    if (!val) {
      showError(T ? T.emptyUrlErr : 'Cole um link do YouTube, X, TikTok ou Instagram para continuar.');
      urlInput.focus();
      return;
    }
    analyzeUrl(val);
  });

  // Dismissible anchor ad
  const anchorAd = document.getElementById('anchorAd');
  const closeAnchorAd = document.getElementById('closeAnchorAd');
  closeAnchorAd.addEventListener('click', () => anchorAd.classList.add('is-hidden'));

  // Legal Modals (required for AdSense / ad network approval)
  const LEGAL_CONTENT = {
    privacy: {
      title: 'Política de Privacidade',
      paragraphs: [
        'O Klipa respeita sua privacidade. Não exigimos cadastro, login ou envio de dados pessoais para utilizar o conversor.',
        'Este site exibe anúncios de parceiros terceiros (como Google AdSense), que podem utilizar cookies para apresentar anúncios relevantes conforme as preferências do usuário.',
        'Os links inseridos são processados apenas para gerar o download solicitado e não são compartilhados com terceiros.'
      ]
    },
    terms: {
      title: 'Termos de Uso',
      paragraphs: [
        'Ao utilizar o Klipa, você concorda em baixar exclusivamente conteúdos dos quais detém os direitos autorais, conteúdos em domínio público ou com autorização expressa do criador.',
        'É proibido utilizar o serviço para violar leis de propriedade intelectual ou os termos das plataformas de origem.',
        'O serviço é fornecido "como está", mantido gratuitamente por meio de publicidade transparente.'
      ]
    },
    dmca: {
      title: 'Direitos Autorais (DMCA)',
      paragraphs: [
        'O Klipa não hospeda, armazena nem indexa arquivos de vídeo ou áudio protegidos por direitos autorais em seus servidores.',
        'Caso você seja titular de direitos e identifique uso indevido envolvendo nosso domínio, entre em contato pelo canal de suporte informando o URL específico para bloqueio imediato.'
      ]
    }
  };

  const legalModal = document.getElementById('legalModal');
  const legalModalTitle = document.getElementById('legalModalTitle');
  const legalModalBody = document.getElementById('legalModalBody');
  const closeLegalModal = document.getElementById('closeLegalModal');

  closeLegalModal.addEventListener('click', () => legalModal.classList.remove('is-open'));
  legalModal.addEventListener('click', (e) => {
    if (e.target === legalModal) legalModal.classList.remove('is-open');
  });

  // Aviso de Cookies / LGPD (Google AdSense)
  const cookieBar = document.getElementById('cookieBar');
  const cookieAccept = document.getElementById('cookieAccept');
  const cookieReject = document.getElementById('cookieReject');

  function initCookieConsent() {
    try {
      const choice = localStorage.getItem('klipa-cookie-consent');
      if (!choice && cookieBar) {
        cookieBar.hidden = false;
      }
    } catch (_e) {
      if (cookieBar) cookieBar.hidden = false;
    }
  }

  function saveCookieConsent(value) {
    try {
      localStorage.setItem('klipa-cookie-consent', value);
    } catch (_e) {}
    if (cookieBar) cookieBar.hidden = true;
  }

  if (cookieAccept) cookieAccept.addEventListener('click', () => saveCookieConsent('accepted'));
  if (cookieReject) cookieReject.addEventListener('click', () => saveCookieConsent('essential'));

  // Share button (Web Share API on mobile + copy link fallback on desktop)
  if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
      const shareData = {
        title: T ? T.shareTitle : document.title,
        text: T ? T.shareText : 'Baixe vídeos e áudios grátis com o Klipa:',
        url: window.location.href
      };
      if (navigator.share) {
        try {
          await navigator.share(shareData);
          return;
        } catch (_err) {
          // User canceled share sheet
        }
      }
      try {
        await navigator.clipboard.writeText(window.location.href);
        const prev = shareBtnLabel.textContent;
        shareBtnLabel.textContent = T ? T.shareCopied : 'Link copiado!';
        setTimeout(() => {
          shareBtnLabel.textContent = prev;
        }, 2000);
      } catch (_err) {}
    });
  }

  // Legal Modals (delegated so dynamically translated cookie link works too)
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-legal]');
    if (!btn) return;
    const legalSource = T && T.legal ? T.legal : LEGAL_CONTENT;
    const entry = legalSource[btn.dataset.legal];
    if (!entry) return;
    legalModalTitle.textContent = entry.title;
    legalModalBody.innerHTML = entry.paragraphs.map((p) => `<p>${p}</p>`).join('');
    legalModal.classList.add('is-open');
  });

  applyI18n();
  initCookieConsent();
})();
