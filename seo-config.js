const SITE_URL = (process.env.SITE_URL || 'https://klipa.up.railway.app').replace(/\/+$/, '');

const I18N = {
  pt: {
    htmlLang: 'pt-BR',
    ogLocale: 'pt_BR',
    navPlatforms: 'Plataformas',
    navHow: 'Como funciona',
    navFaq: 'Dúvidas',
    adLabel: 'Publicidade',
    videoTab: 'Vídeo (MP4)',
    audioTab: 'Áudio (MP3)',
    waitingLink: 'Aguardando link',
    linkNotRecognized: 'Link não reconhecido',
    detectedSuffix: 'detectado',
    placeholder: 'Cole o link do YouTube, X, TikTok, Instagram ou Pinterest...',
    pasteBtn: 'Colar',
    searchBtn: 'Buscar mídia',
    analyzingBtn: 'Analisando...',
    tryNow: 'Testar agora:',
    shareBtn: 'Compartilhar Klipa',
    shareCopied: 'Link copiado!',
    shareTitle: 'Klipa — Baixe vídeos e áudios em segundos',
    shareText: 'Baixe vídeos em MP4 e áudios em MP3 do YouTube, X, TikTok, Instagram e Pinterest grátis:',
    prepTitle: 'Preparando {ext} ({label})...',
    prepSub: 'Convertendo e verificando o fluxo de mídia.',
    prepDoneTitle: 'Download iniciado!',
    prepDoneSub: 'Seu navegador iniciou o salvamento do arquivo.',
    prepDemoSub: 'Arquivo de demonstração enviado. Instale o yt-dlp no servidor para mídia real.',
    downloadBtn: 'Baixar {ext}',
    platformsTitle: 'Cinco plataformas, um só fluxo',
    platformsDesc: 'Detecção automática pelo endereço colado. Acesse também a página dedicada de cada rede:',
    platformCards: [
      { id: 'youtube', name: 'YouTube', desc: 'Vídeos longos, Shorts e extrações de áudio MP3 em até 320 kbps.', href: '/baixar-video-youtube' },
      { id: 'x', name: 'X (Twitter)', desc: 'Vídeos publicados em posts públicos e faixas de áudio convertidas na hora.', href: '/baixar-video-x' },
      { id: 'tiktok', name: 'TikTok', desc: 'Download rápido de vídeos verticais em alta definição e trilha sonora.', href: '/baixar-video-tiktok' },
      { id: 'instagram', name: 'Instagram', desc: 'Reels, publicações em vídeo e áudio original de conteúdos públicos.', href: '/baixar-reels-instagram' },
      { id: 'pinterest', name: 'Pinterest', desc: 'Pins em vídeo, Idea Pins e extração de áudio em MP3 direto do link.', href: '/baixar-video-pinterest' }
    ],
    howTitle: 'Como funciona em 3 passos',
    howDesc: 'Sem cadastro, sem pop-ups enganosos e sem extensões obrigatórias.',
    steps: [
      { num: '01', title: 'Copie o link público', text: 'Abra o YouTube, X, TikTok, Instagram ou Pinterest, toque em compartilhar e copie o endereço do vídeo.' },
      { num: '02', title: 'Escolha MP4 ou MP3', text: 'Cole o link no campo principal do Klipa e selecione a resolução de vídeo ou taxa de bits de áudio.' },
      { num: '03', title: 'Salve no dispositivo', text: 'Clique em baixar e aguarde a preparação rápida. O arquivo vai direto para a pasta de downloads.' }
    ],
    faqTitle: 'Perguntas frequentes',
    faqDesc: 'Respostas diretas sobre formatos, privacidade e uso responsável.',
    faqs: [
      { q: 'O serviço é realmente gratuito?', a: 'Sim. O Klipa é mantido pelos anúncios exibidos na página, permitindo uso gratuito e ilimitado sem exigir conta ou assinatura.' },
      { q: 'Posso baixar apenas o áudio em MP3?', a: 'Sim. Basta alternar o seletor para "Áudio (MP3)" antes ou depois de analisar o link e escolher entre 128, 192 ou 320 kbps.' },
      { q: 'O Klipa armazena os vídeos ou meu histórico?', a: 'Não. O processamento acontece sob demanda e nenhum arquivo de mídia fica salvo permanentemente nos servidores.' },
      { q: 'Quais direitos autorais devo respeitar?', a: 'Utilize o Klipa apenas para baixar conteúdos próprios, sob licença Creative Commons ou com autorização expressa do detentor dos direitos.' }
    ],
    footerPrivacy: 'Política de Privacidade',
    footerTerms: 'Termos de Uso',
    footerDmca: 'Direitos Autorais (DMCA)',
    footerDisclaimer: 'Aviso legal: O Klipa é uma ferramenta independente e não possui afiliação com YouTube, X Corp., TikTok, Instagram/Meta ou Pinterest. Baixe apenas conteúdos de sua autoria ou com permissão legal de uso.',
    cookieText: 'Usamos cookies próprios e do Google AdSense para exibir anúncios relevantes e manter o Klipa gratuito.',
    cookieLearnMore: 'Saiba mais',
    cookieEssential: 'Apenas essenciais',
    cookieAccept: 'Aceitar cookies',
    emptyUrlErr: 'Cole um link do YouTube, X, TikTok, Instagram ou Pinterest para continuar.',
    clipboardErr: 'Não foi possível acessar a área de transferência. Use Ctrl+V no campo.',
    networkErr: 'Erro de conexão com o servidor. Tente novamente em instantes.',
    legal: {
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
    }
  },
  en: {
    htmlLang: 'en',
    ogLocale: 'en_US',
    navPlatforms: 'Platforms',
    navHow: 'How it works',
    navFaq: 'FAQ',
    adLabel: 'Advertisement',
    videoTab: 'Video (MP4)',
    audioTab: 'Audio (MP3)',
    waitingLink: 'Waiting for link',
    linkNotRecognized: 'Unrecognized link',
    detectedSuffix: 'detected',
    placeholder: 'Paste a YouTube, X, TikTok, Instagram, or Pinterest link...',
    pasteBtn: 'Paste',
    searchBtn: 'Fetch media',
    analyzingBtn: 'Analyzing...',
    tryNow: 'Try now:',
    shareBtn: 'Share Klipa',
    shareCopied: 'Link copied!',
    shareTitle: 'Klipa — Download videos and audio in seconds',
    shareText: 'Download MP4 videos and MP3 audio from YouTube, X, TikTok, Instagram, and Pinterest for free:',
    prepTitle: 'Preparing {ext} ({label})...',
    prepSub: 'Converting and verifying the media stream.',
    prepDoneTitle: 'Download started!',
    prepDoneSub: 'Your browser has started saving the file.',
    prepDemoSub: 'Demo file sent. Install yt-dlp on the server for real media downloads.',
    downloadBtn: 'Download {ext}',
    platformsTitle: 'Five platforms, one clean flow',
    platformsDesc: 'Automatic link detection. Open the dedicated page for each supported platform:',
    platformCards: [
      { id: 'youtube', name: 'YouTube', desc: 'Full videos, Shorts, and crisp MP3 audio extraction up to 320 kbps.', href: '/en/youtube-downloader' },
      { id: 'x', name: 'X (Twitter)', desc: 'Public post videos and instant audio conversion in one click.', href: '/en/x-downloader' },
      { id: 'tiktok', name: 'TikTok', desc: 'Fast HD vertical video downloads and background soundtrack extraction.', href: '/en/tiktok-downloader' },
      { id: 'instagram', name: 'Instagram', desc: 'Public Reels, video posts, and original audio tracks.', href: '/en/instagram-downloader' },
      { id: 'pinterest', name: 'Pinterest', desc: 'Video Pins, Idea Pins, and MP3 audio extraction from any public pin.', href: '/en/pinterest-downloader' }
    ],
    howTitle: 'How it works in 3 steps',
    howDesc: 'No sign-up, no misleading pop-ups, and no browser extensions required.',
    steps: [
      { num: '01', title: 'Copy the public link', text: 'Open YouTube, X, TikTok, Instagram, or Pinterest, tap Share, and copy the video URL.' },
      { num: '02', title: 'Pick MP4 or MP3', text: 'Paste the link into Klipa and choose your preferred video resolution or audio bitrate.' },
      { num: '03', title: 'Save to your device', text: 'Click download and wait a few seconds. The file saves straight to your device.' }
    ],
    faqTitle: 'Frequently asked questions',
    faqDesc: 'Straight answers on formats, privacy, and responsible use.',
    faqs: [
      { q: 'Is Klipa completely free?', a: 'Yes. Klipa is supported by clearly labeled ads on the page, keeping it free with no account required.' },
      { q: 'Can I download audio only as MP3?', a: 'Yes. Switch the toggle to "Audio (MP3)" before or after analyzing a link and pick 128, 192, or 320 kbps.' },
      { q: 'Does Klipa store my videos or download history?', a: 'No. Media is processed on demand and no video or audio files are permanently stored on our servers.' },
      { q: 'What copyright rules apply?', a: 'Use Klipa only for content you own, Creative Commons media, or material you have explicit permission to download.' }
    ],
    footerPrivacy: 'Privacy Policy',
    footerTerms: 'Terms of Use',
    footerDmca: 'Copyright (DMCA)',
    footerDisclaimer: 'Disclaimer: Klipa is an independent tool and is not affiliated with YouTube, X Corp., TikTok, Instagram/Meta, or Pinterest. Only download content you own or have legal permission to use.',
    cookieText: 'We use essential cookies and Google AdSense to display relevant ads and keep Klipa free.',
    cookieLearnMore: 'Learn more',
    cookieEssential: 'Essential only',
    cookieAccept: 'Accept cookies',
    emptyUrlErr: 'Paste a YouTube, X, TikTok, Instagram, or Pinterest link to continue.',
    clipboardErr: 'Could not read clipboard. Press Ctrl+V inside the input box.',
    networkErr: 'Connection error. Please try again in a moment.',
    legal: {
      privacy: {
        title: 'Privacy Policy',
        paragraphs: [
          'Klipa respects your privacy. No account, login, or personal data is required to use our downloader.',
          'This website displays ads from third-party partners (such as Google AdSense), which may use cookies to serve relevant ads.',
          'Submitted links are processed solely to fulfill your download request and are never sold to third parties.'
        ]
      },
      terms: {
        title: 'Terms of Use',
        paragraphs: [
          'By using Klipa, you agree to download only content you own, public domain material, or media with explicit creator permission.',
          'You may not use this service to infringe intellectual property rights or violate platform terms.',
          'The service is provided "as is", supported free of charge through transparent advertising.'
        ]
      },
      dmca: {
        title: 'Copyright (DMCA)',
        paragraphs: [
          'Klipa does not host, store, or index copyrighted video or audio files on its servers.',
          'If you are a rights holder and identify unauthorized use involving our domain, contact us with the specific URL for immediate blocking.'
        ]
      }
    }
  },
  es: {
    htmlLang: 'es',
    ogLocale: 'es_ES',
    navPlatforms: 'Plataformas',
    navHow: 'Cómo funciona',
    navFaq: 'Preguntas',
    adLabel: 'Publicidad',
    videoTab: 'Video (MP4)',
    audioTab: 'Audio (MP3)',
    waitingLink: 'Esperando enlace',
    linkNotRecognized: 'Enlace no reconocido',
    detectedSuffix: 'detectado',
    placeholder: 'Pega un enlace de YouTube, X, TikTok, Instagram o Pinterest...',
    pasteBtn: 'Pegar',
    searchBtn: 'Buscar medio',
    analyzingBtn: 'Analizando...',
    tryNow: 'Probar ahora:',
    shareBtn: 'Compartir Klipa',
    shareCopied: '¡Enlace copiado!',
    shareTitle: 'Klipa — Descarga videos y audios en segundos',
    shareText: 'Descarga videos MP4 y audios MP3 de YouTube, X, TikTok, Instagram y Pinterest gratis:',
    prepTitle: 'Preparando {ext} ({label})...',
    prepSub: 'Convirtiendo y verificando el archivo.',
    prepDoneTitle: '¡Descarga iniciada!',
    prepDoneSub: 'Tu navegador comenzó a guardar el archivo.',
    prepDemoSub: 'Archivo de demostración enviado. Instala yt-dlp en el servidor para descargas reales.',
    downloadBtn: 'Descargar {ext}',
    platformsTitle: 'Cinco plataformas, un solo flujo',
    platformsDesc: 'Detección automática del enlace. Visita también la página dedicada de cada red:',
    platformCards: [
      { id: 'youtube', name: 'YouTube', desc: 'Videos largos, Shorts y extracción de audio MP3 hasta 320 kbps.', href: '/es/descargar-youtube' },
      { id: 'x', name: 'X (Twitter)', desc: 'Videos de publicaciones públicas y conversión de audio al instante.', href: '/es/descargar-x' },
      { id: 'tiktok', name: 'TikTok', desc: 'Descarga rápida de videos verticales en HD y extracción de sonido.', href: '/es/descargar-tiktok' },
      { id: 'instagram', name: 'Instagram', desc: 'Reels públicos, publicaciones en video y audio original.', href: '/es/descargar-instagram' },
      { id: 'pinterest', name: 'Pinterest', desc: 'Video Pins, Idea Pins y extracción de audio MP3 desde el enlace.', href: '/es/descargar-pinterest' }
    ],
    howTitle: 'Cómo funciona en 3 pasos',
    howDesc: 'Sin registro, sin ventanas engañosas y sin extensiones obligatorias.',
    steps: [
      { num: '01', title: 'Copia el enlace público', text: 'Abre YouTube, X, TikTok, Instagram o Pinterest, toca compartir y copia la dirección del video.' },
      { num: '02', title: 'Elige MP4 o MP3', text: 'Pega el enlace en Klipa y selecciona la resolución de video o calidad de audio.' },
      { num: '03', title: 'Guarda en tu dispositivo', text: 'Haz clic en descargar y espera unos segundos. El archivo se guarda directamente.' }
    ],
    faqTitle: 'Preguntas frecuentes',
    faqDesc: 'Respuestas claras sobre formatos, privacidad y uso responsable.',
    faqs: [
      { q: '¿El servicio es realmente gratis?', a: 'Sí. Klipa se mantiene gracias a los anuncios mostrados en la página, permitiendo uso gratuito y sin cuenta.' },
      { q: '¿Puedo descargar solo el audio en MP3?', a: 'Sí. Cambia el selector a "Audio (MP3)" antes o después de analizar el enlace y elige entre 128, 192 o 320 kbps.' },
      { q: '¿Klipa guarda mis videos o historial?', a: 'No. El procesamiento ocurre bajo demanda y ningún archivo multimedia queda guardado permanentemente.' },
      { q: '¿Qué derechos de autor debo respetar?', a: 'Usa Klipa únicamente para descargar contenido propio, bajo licencia Creative Commons o con permiso expreso del autor.' }
    ],
    footerPrivacy: 'Política de Privacidad',
    footerTerms: 'Términos de Uso',
    footerDmca: 'Derechos de Autor (DMCA)',
    footerDisclaimer: 'Aviso legal: Klipa es una herramienta independiente y no tiene afiliación con YouTube, X Corp., TikTok, Instagram/Meta ni Pinterest. Descarga solo contenido propio o con permiso legal.',
    cookieText: 'Usamos cookies esenciales y Google AdSense para mostrar anuncios relevantes y mantener Klipa gratuito.',
    cookieLearnMore: 'Saber más',
    cookieEssential: 'Solo esenciales',
    cookieAccept: 'Aceptar cookies',
    emptyUrlErr: 'Pega un enlace de YouTube, X, TikTok, Instagram o Pinterest para continuar.',
    clipboardErr: 'No se pudo leer el portapapeles. Usa Ctrl+V en el campo.',
    networkErr: 'Error de conexión con el servidor. Inténtalo nuevamente.',
    legal: {
      privacy: {
        title: 'Política de Privacidad',
        paragraphs: [
          'Klipa respeta tu privacidad. No requerimos registro, inicio de sesión ni datos personales.',
          'Este sitio muestra anuncios de terceros (como Google AdSense), que pueden usar cookies para mostrar publicidad relevante.',
          'Los enlaces enviados se procesan únicamente para completar tu descarga.'
        ]
      },
      terms: {
        title: 'Términos de Uso',
        paragraphs: [
          'Al usar Klipa, aceptas descargar únicamente contenido propio, de dominio público o con autorización del creador.',
          'Está prohibido usar el servicio para infringir derechos de propiedad intelectual.',
          'El servicio se ofrece "tal cual", financiado de forma gratuita mediante publicidad transparente.'
        ]
      },
      dmca: {
        title: 'Derechos de Autor (DMCA)',
        paragraphs: [
          'Klipa no aloja, almacena ni indexa archivos de video o audio protegidos por derechos de autor.',
          'Si eres titular de derechos y detectas uso indebido, contáctanos indicando la URL para bloqueo inmediato.'
        ]
      }
    }
  }
};

// 18 SEO Landing Pages (Home + 5 Platforms × 3 Languages)
const SEO_PAGES = [
  // --- Português (padrão) ---
  {
    path: '/',
    lang: 'pt',
    key: 'home',
    title: 'Klipa — Baixe vídeos e áudios do YouTube, X, TikTok, Instagram e Pinterest',
    description: 'Baixe vídeos em MP4 e áudios em MP3 do YouTube, X (Twitter), TikTok, Instagram e Pinterest de forma rápida, gratuita e direta no navegador.',
    h1: 'Baixe vídeos e áudios em segundos.',
    subtitle: 'Cole um link público do YouTube, X, TikTok, Instagram ou Pinterest para extrair vídeo em MP4 ou áudio em MP3 direto no navegador, sem instalar nada.'
  },
  {
    path: '/baixar-video-youtube',
    lang: 'pt',
    key: 'youtube',
    title: 'Baixar Vídeo e Áudio do YouTube em MP4 e MP3 Grátis — Klipa',
    description: 'Baixe vídeos do YouTube, Shorts e converta para áudio MP3 em 320 kbps grátis, rápido e direto no navegador com o Klipa.',
    h1: 'Baixe vídeos e MP3 do YouTube.',
    subtitle: 'Cole o link de qualquer vídeo ou Shorts público do YouTube para salvar em Full HD (MP4) ou extrair o áudio limpo em MP3.'
  },
  {
    path: '/baixar-video-tiktok',
    lang: 'pt',
    key: 'tiktok',
    title: 'Baixar Vídeo do TikTok em HD e MP3 Grátis — Klipa',
    description: 'Salve vídeos do TikTok em alta definição (MP4) ou extraia a trilha sonora em MP3 direto no celular ou PC sem instalar aplicativos.',
    h1: 'Baixe vídeos e áudios do TikTok.',
    subtitle: 'Cole o link do TikTok para baixar o vídeo em alta qualidade ou salvar apenas a música em MP3 em segundos.'
  },
  {
    path: '/baixar-reels-instagram',
    lang: 'pt',
    key: 'instagram',
    title: 'Baixar Reels e Vídeos do Instagram em MP4 e MP3 Grátis — Klipa',
    description: 'Baixe Instagram Reels, vídeos públicos e áudios em MP3 grátis e rápido direto pelo navegador no celular ou computador.',
    h1: 'Baixe Reels e vídeos do Instagram.',
    subtitle: 'Cole o link de um Reel ou post público do Instagram para baixar em MP4 ou extrair o áudio original em MP3.'
  },
  {
    path: '/baixar-video-x',
    lang: 'pt',
    key: 'x',
    title: 'Baixar Vídeo do X (Twitter) em MP4 e MP3 Grátis — Klipa',
    description: 'Baixe vídeos de posts públicos do X (Twitter) em alta definição (MP4) ou converta para áudio MP3 online e grátis no Klipa.',
    h1: 'Baixe vídeos do X (Twitter).',
    subtitle: 'Cole o endereço do post público no X para salvar o vídeo em MP4 ou extrair o áudio em MP3 sem cadastro.'
  },
  {
    path: '/baixar-video-pinterest',
    lang: 'pt',
    key: 'pinterest',
    title: 'Baixar Vídeo e Áudio do Pinterest em MP4 e MP3 Grátis — Klipa',
    description: 'Baixe vídeos do Pinterest, Idea Pins e extraia áudio em MP3 grátis em alta definição direto no navegador com o Klipa.',
    h1: 'Baixe vídeos e áudios do Pinterest.',
    subtitle: 'Cole o link de um Pin público (pinterest.com ou pin.it) para salvar o vídeo em MP4 ou extrair o áudio em MP3.'
  },

  // --- English ---
  {
    path: '/en',
    lang: 'en',
    key: 'home',
    title: 'Klipa — Free Video & Audio Downloader for YouTube, X, TikTok, Instagram & Pinterest',
    description: 'Download MP4 videos and MP3 audio from YouTube, X (Twitter), TikTok, Instagram, and Pinterest fast and free right in your browser.',
    h1: 'Download videos and audio in seconds.',
    subtitle: 'Paste a public link from YouTube, X, TikTok, Instagram, or Pinterest to save HD MP4 video or crisp MP3 audio directly in your browser.'
  },
  {
    path: '/en/youtube-downloader',
    lang: 'en',
    key: 'youtube',
    title: 'YouTube Video & MP3 Audio Downloader Online Free — Klipa',
    description: 'Download YouTube videos and Shorts in Full HD MP4 or convert to 320 kbps MP3 audio online for free with Klipa.',
    h1: 'Download YouTube videos and MP3.',
    subtitle: 'Paste any public YouTube video or Shorts URL to save in 1080p MP4 or extract high-quality MP3 audio.'
  },
  {
    path: '/en/tiktok-downloader',
    lang: 'en',
    key: 'tiktok',
    title: 'TikTok Video & MP3 Downloader Online Free — Klipa',
    description: 'Save public TikTok videos in HD MP4 or extract TikTok audio tracks as MP3 online with no app required.',
    h1: 'Download TikTok videos and audio.',
    subtitle: 'Paste a TikTok link to download vertical HD video or save the soundtrack in MP3 in seconds.'
  },
  {
    path: '/en/instagram-downloader',
    lang: 'en',
    key: 'instagram',
    title: 'Instagram Reels & Video Downloader Online Free — Klipa',
    description: 'Download public Instagram Reels, videos, and original MP3 audio fast and free on mobile or desktop with Klipa.',
    h1: 'Download Instagram Reels and videos.',
    subtitle: 'Paste a public Instagram Reel or video post link to save in MP4 or extract the audio track as MP3.'
  },
  {
    path: '/en/x-downloader',
    lang: 'en',
    key: 'x',
    title: 'X (Twitter) Video & Audio Downloader Online Free — Klipa',
    description: 'Download public videos from X (Twitter) in HD MP4 or convert to MP3 audio online for free with Klipa.',
    h1: 'Download X (Twitter) videos.',
    subtitle: 'Paste any public X post URL to save the video in MP4 or extract clean MP3 audio with no sign-up.'
  },
  {
    path: '/en/pinterest-downloader',
    lang: 'en',
    key: 'pinterest',
    title: 'Pinterest Video & MP3 Audio Downloader Online Free — Klipa',
    description: 'Download Pinterest Video Pins, Idea Pins, and MP3 audio in HD online for free on mobile or desktop with Klipa.',
    h1: 'Download Pinterest videos and audio.',
    subtitle: 'Paste any public Pinterest Pin URL (pinterest.com or pin.it) to save HD MP4 video or extract MP3 audio.'
  },

  // --- Español ---
  {
    path: '/es',
    lang: 'es',
    key: 'home',
    title: 'Klipa — Descargar Videos y Audios de YouTube, X, TikTok, Instagram y Pinterest Gratis',
    description: 'Descarga videos en MP4 y audios en MP3 de YouTube, X (Twitter), TikTok, Instagram y Pinterest gratis y rápido desde tu navegador.',
    h1: 'Descarga videos y audios en segundos.',
    subtitle: 'Pega un enlace público de YouTube, X, TikTok, Instagram o Pinterest para guardar video en MP4 o audio en MP3 sin instalar nada.'
  },
  {
    path: '/es/descargar-youtube',
    lang: 'es',
    key: 'youtube',
    title: 'Descargar Videos y MP3 de YouTube Online Gratis — Klipa',
    description: 'Descarga videos y Shorts de YouTube en Full HD MP4 o convierte a audio MP3 de 320 kbps gratis con Klipa.',
    h1: 'Descarga videos y MP3 de YouTube.',
    subtitle: 'Pega el enlace de cualquier video o Short público de YouTube para guardarlo en MP4 o extraer el audio en MP3.'
  },
  {
    path: '/es/descargar-tiktok',
    lang: 'es',
    key: 'tiktok',
    title: 'Descargar Videos de TikTok en HD y MP3 Gratis — Klipa',
    description: 'Guarda videos de TikTok en alta definición (MP4) o extrae el sonido en MP3 gratis desde tu móvil o PC.',
    h1: 'Descarga videos y audios de TikTok.',
    subtitle: 'Pega el enlace de TikTok para descargar el video en HD o guardar solo el audio en MP3 en segundos.'
  },
  {
    path: '/es/descargar-instagram',
    lang: 'es',
    key: 'instagram',
    title: 'Descargar Reels y Videos de Instagram en MP4 y MP3 Gratis — Klipa',
    description: 'Descarga Instagram Reels, videos públicos y audio MP3 gratis y rápido directamente en tu navegador.',
    h1: 'Descarga Reels y videos de Instagram.',
    subtitle: 'Pega el enlace de un Reel o publicación pública de Instagram para guardarlo en MP4 o extraer el audio MP3.'
  },
  {
    path: '/es/descargar-x',
    lang: 'es',
    key: 'x',
    title: 'Descargar Videos de X (Twitter) en MP4 y MP3 Gratis — Klipa',
    description: 'Descarga videos de publicaciones públicas de X (Twitter) en MP4 o convierte a audio MP3 online gratis con Klipa.',
    h1: 'Descarga videos de X (Twitter).',
    subtitle: 'Pega el enlace de una publicación pública en X para descargar el video en MP4 o extraer el audio MP3.'
  },
  {
    path: '/es/descargar-pinterest',
    lang: 'es',
    key: 'pinterest',
    title: 'Descargar Videos y MP3 de Pinterest Online Gratis — Klipa',
    description: 'Descarga Video Pins, Idea Pins y audio MP3 de Pinterest en HD gratis desde tu móvil o PC con Klipa.',
    h1: 'Descarga videos y audios de Pinterest.',
    subtitle: 'Pega el enlace de un Pin público (pinterest.com o pin.it) para guardarlo en MP4 o extraer el audio en MP3.'
  }
];

function getAlternatesForKey(key) {
  const matches = SEO_PAGES.filter((p) => p.key === key);
  const byLang = {};
  for (const m of matches) byLang[m.lang] = m.path;
  return byLang;
}

module.exports = {
  SITE_URL,
  I18N,
  SEO_PAGES,
  getAlternatesForKey
};
