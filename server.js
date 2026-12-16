const express = require('express');
const fs = require('fs');
const os = require('os');
const crypto = require('crypto');
const path = require('path');
const { spawn, execFile } = require('child_process');
const { SITE_URL, I18N, SEO_PAGES, getAlternatesForKey } = require('./seo-config');

const app = express();
const PORT = process.env.PORT || 3080;

app.disable('x-powered-by');
app.use(express.json());

// Dynamic multilingual sitemap.xml with hreflang alternates (registered before static)
app.get('/sitemap.xml', (_req, res) => {
  const lastmod = '2026-12-09';
  const urls = SEO_PAGES.map((p) => {
    const loc = `${SITE_URL}${p.path === '/' ? '/' : p.path}`;
    const alt = getAlternatesForKey(p.key);
    const priority = p.key === 'home' ? '1.0' : '0.9';
    return [
      '  <url>',
      `    <loc>${loc}</loc>`,
      `    <lastmod>${lastmod}</lastmod>`,
      '    <changefreq>weekly</changefreq>',
      `    <priority>${priority}</priority>`,
      `    <xhtml:link rel="alternate" hreflang="pt-BR" href="${SITE_URL}${alt.pt || '/'}" />`,
      `    <xhtml:link rel="alternate" hreflang="en" href="${SITE_URL}${alt.en || '/en'}" />`,
      `    <xhtml:link rel="alternate" hreflang="es" href="${SITE_URL}${alt.es || '/es'}" />`,
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE_URL}${alt.pt || '/'}" />`,
      '  </url>'
    ].join('\n');
  }).join('\n');

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.send(
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
      `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
      `${urls}\n</urlset>\n`
  );
});

// Static assets with smart caching for Core Web Vitals (index: false so SSR handles '/')
app.use(
  express.static(path.join(__dirname, 'public'), {
    index: false,
    setHeaders(res, filePath) {
      if (/\.(?:css|js|svg|png|jpg|webp|ico)$/i.test(filePath)) {
        res.setHeader('Cache-Control', 'public, max-age=86400');
      } else {
        res.setHeader('Cache-Control', 'no-cache');
      }
    }
  })
);

const TEMPLATE_PATH = path.join(__dirname, 'public', 'index.html');
const HTML_TEMPLATE = fs.readFileSync(TEMPLATE_PATH, 'utf8');

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderSeoPage(page) {
  const t = I18N[page.lang] || I18N.pt;
  const alternates = getAlternatesForKey(page.key);
  const canonicalUrl = `${SITE_URL}${page.path === '/' ? '/' : page.path}`;

  const hreflangLinks = [
    `<link rel="alternate" hreflang="pt-BR" href="${SITE_URL}${alternates.pt || '/'}" />`,
    `<link rel="alternate" hreflang="en" href="${SITE_URL}${alternates.en || '/en'}" />`,
    `<link rel="alternate" hreflang="es" href="${SITE_URL}${alternates.es || '/es'}" />`,
    `<link rel="alternate" hreflang="x-default" href="${SITE_URL}${alternates.pt || '/'}" />`
  ].join('\n  ');

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: 'Klipa',
        url: canonicalUrl,
        description: page.description,
        applicationCategory: 'MultimediaApplication',
        operatingSystem: 'All',
        inLanguage: t.htmlLang,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: page.lang === 'pt' ? 'BRL' : 'USD'
        }
      },
      {
        '@type': 'FAQPage',
        mainEntity: t.faqs.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.a
          }
        }))
      }
    ]
  });

  const bootScript = `<script>window.__KLIPA_PAGE__=${JSON.stringify({
    lang: page.lang,
    key: page.key,
    alternates,
    i18n: t
  })};</script>`;

  return HTML_TEMPLATE
    .replace(/<html lang="[^"]*">/, `<html lang="${t.htmlLang}">`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(page.title)}</title>`)
    .replace(
      /<meta name="description" content="[^"]*" \/>/,
      `<meta name="description" content="${escapeHtml(page.description)}" />`
    )
    .replace(
      /<link rel="canonical" href="[^"]*" \/>/,
      `<link rel="canonical" href="${canonicalUrl}" />\n  ${hreflangLinks}`
    )
    .replace(/<meta property="og:locale" content="[^"]*" \/>/, `<meta property="og:locale" content="${t.ogLocale}" />`)
    .replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${escapeHtml(page.title)}" />`)
    .replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${escapeHtml(page.description)}" />`)
    .replace(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${canonicalUrl}" />`)
    .replace(/<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${escapeHtml(page.title)}" />`)
    .replace(/<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${escapeHtml(page.description)}" />`)
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">${jsonLd}</script>`)
    .replace(/<h1 class="hero-title">[\s\S]*?<\/h1>/, `<h1 class="hero-title">${escapeHtml(page.h1)}</h1>`)
    .replace(/<p class="hero-subtitle">[\s\S]*?<\/p>/, `<p class="hero-subtitle">${escapeHtml(page.subtitle)}</p>`)
    .replace('<!-- KLIPA_BOOT -->', bootScript);
}

// Register all 15 SEO pages (PT, EN, ES × Home + 4 platforms)
for (const page of SEO_PAGES) {
  app.get(page.path, (_req, res) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');
    res.send(renderSeoPage(page));
  });
}

// Short friendly redirects
app.get('/youtube', (_req, res) => res.redirect(301, '/baixar-video-youtube'));
app.get('/tiktok', (_req, res) => res.redirect(301, '/baixar-video-tiktok'));
app.get('/instagram', (_req, res) => res.redirect(301, '/baixar-reels-instagram'));
app.get('/x', (_req, res) => res.redirect(301, '/baixar-video-x'));
app.get('/pinterest', (_req, res) => res.redirect(301, '/baixar-video-pinterest'));

// Supported platforms detection
const PLATFORMS = [
  {
    id: 'youtube',
    name: 'YouTube',
    patterns: [
      /(?:https?:\/\/)?(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/|live\/)|youtu\.be\/)[\w-]+/i
    ]
  },
  {
    id: 'x',
    name: 'X (Twitter)',
    patterns: [
      /(?:https?:\/\/)?(?:www\.|mobile\.)?(?:twitter\.com|x\.com)\/[\w]+\/status\/\d+/i
    ]
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    patterns: [
      /(?:https?:\/\/)?(?:www\.|vm\.|vt\.|m\.)?tiktok\.com\/.+/i
    ]
  },
  {
    id: 'instagram',
    name: 'Instagram',
    patterns: [
      /(?:https?:\/\/)?(?:www\.)?instagram\.com\/(?:reel|p|tv|stories)\/[\w-]+/i
    ]
  },
  {
    id: 'pinterest',
    name: 'Pinterest',
    patterns: [
      /(?:https?:\/\/)?(?:[\w-]+\.)?pinterest\.[a-z.]+\/pin\/.+/i,
      /(?:https?:\/\/)?pin\.it\/[\w-]+/i
    ]
  }
];

function detectPlatform(url) {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  for (const platform of PLATFORMS) {
    if (platform.patterns.some((re) => re.test(trimmed))) {
      return platform;
    }
  }
  return null;
}

// Check if yt-dlp is installed on the host (cached after first successful check)
let ytDlpAvailable = false;
let ytDlpChecked = false;
function checkYtDlp(force = false) {
  if (ytDlpChecked && !force) return Promise.resolve(ytDlpAvailable);
  return new Promise((resolve) => {
    execFile('yt-dlp', ['--version'], { timeout: 3000 }, (err, stdout) => {
      ytDlpAvailable = !err && Boolean(stdout && stdout.trim());
      ytDlpChecked = true;
      resolve(ytDlpAvailable);
    });
  });
}

// Fast in-memory cache for /api/analyze (15 min TTL, max 200 entries)
const analyzeCache = new Map();
const CACHE_TTL_MS = 15 * 60 * 1000;

function getCachedAnalysis(key) {
  const entry = analyzeCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    analyzeCache.delete(key);
    return null;
  }
  return entry.data;
}

function setCachedAnalysis(key, data) {
  if (analyzeCache.size >= 200) {
    const oldestKey = analyzeCache.keys().next().value;
    if (oldestKey) analyzeCache.delete(oldestKey);
  }
  analyzeCache.set(key, { data, expiresAt: Date.now() + CACHE_TTL_MS });
}

function buildStandardFormats() {
  return {
    video: [
      {
        id: 'bestvideo[height<=1080][ext=mp4]+bestaudio[ext=m4a]/best[height<=1080][ext=mp4]/bestvideo[height<=1080]+bestaudio/best[height<=1080]/bestvideo+bestaudio/best',
        label: '1080p Full HD',
        ext: 'MP4',
        size: 'Alta definição',
        badge: 'Recomendado'
      },
      {
        id: 'bestvideo[height<=720][ext=mp4]+bestaudio[ext=m4a]/best[height<=720][ext=mp4]/bestvideo[height<=720]+bestaudio/best[height<=720]/bestvideo+bestaudio/best',
        label: '720p HD',
        ext: 'MP4',
        size: 'Equilibrado',
        badge: 'Rápido'
      },
      {
        id: 'bestvideo[height<=480][ext=mp4]+bestaudio[ext=m4a]/best[height<=480][ext=mp4]/bestvideo[height<=480]+bestaudio/best[height<=480]/bestvideo+bestaudio/best',
        label: '480p SD',
        ext: 'MP4',
        size: 'Mais leve',
        badge: 'Econômico'
      }
    ],
    audio: [
      { id: 'audio-320', label: '320 kbps Estúdio', ext: 'MP3', size: 'Alta qualidade', badge: 'Alta fidelidade' },
      { id: 'audio-192', label: '192 kbps Padrão', ext: 'MP3', size: 'Equilibrado', badge: 'Recomendado' },
      { id: 'audio-128', label: '128 kbps Leve', ext: 'MP3', size: 'Compacto', badge: 'Rápido' }
    ]
  };
}

// Normalize URL for cache key (strip tracking params like ?si=, ?igsh=, ?utm_*)
function normalizeCacheKey(rawUrl) {
  try {
    const u = new URL(rawUrl);
    const drop = ['si', 'igsh', 's', 't', 'feature', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
    for (const k of drop) u.searchParams.delete(k);
    return u.toString();
  } catch (_e) {
    return rawUrl;
  }
}

function decodeHtmlEntities(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim();
}

function extractMetaTag(html, property) {
  const re1 = new RegExp(`<meta[^>]+(?:property|name)=["']${property}["'][^>]+content=["']([^"']+)["']`, 'i');
  const re2 = new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${property}["']`, 'i');
  const m = html.match(re1) || html.match(re2);
  return m ? decodeHtmlEntities(m[1]) : '';
}

// Resolve Pinterest short links (pin.it) and /login/?next=/pin/ID redirects into clean canonical Pin URLs
async function resolvePinterestUrl(rawUrl) {
  const directMatch = String(rawUrl).match(/\/pin\/(\d+)/i);
  if (directMatch) {
    return `https://www.pinterest.com/pin/${directMatch[1]}/`;
  }
  if (!/pin\.it\//i.test(rawUrl)) return rawUrl;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const resp = await fetch(rawUrl, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36'
      }
    });
    const finalUrl = resp.url || rawUrl;
    const match = finalUrl.match(/(?:\/|%2F)pin(?:\/|%2F)(\d+)/i);
    if (match) {
      return `https://www.pinterest.com/pin/${match[1]}/`;
    }
    return finalUrl;
  } catch (_err) {
    return rawUrl;
  } finally {
    clearTimeout(timer);
  }
}

// Extract direct pinimg.com MP4/M3U8, title & thumbnail from public Pinterest HTML (immune to yt-dlp 403)
async function extractPinterestFromHtml(canonicalPinUrl) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const resp = await fetch(canonicalPinUrl, {
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language': 'pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7',
        'Sec-Fetch-Dest': 'document',
        'Sec-Fetch-Mode': 'navigate',
        'Sec-Fetch-Site': 'none',
        'Upgrade-Insecure-Requests': '1'
      }
    });
    if (!resp.ok) {
      console.error(`[pinterest html] HTTP ${resp.status} for ${canonicalPinUrl}`);
      return null;
    }
    const rawHtml = await resp.text();
    const html = rawHtml.replace(/\\\//g, '/');

    const mp4Matches = [...new Set((html.match(/https:\/\/[^"'\\\s<>]+\.mp4/g) || []))];
    const m3u8Matches = [...new Set((html.match(/https:\/\/[^"'\\\s<>]+\.m3u8/g) || []))];

    // Prefer 1080p / 720p / _t4 highest quality MP4 on pinimg.com
    const bestMp4 =
      mp4Matches.find((u) => /1080p/i.test(u)) ||
      mp4Matches.find((u) => /720p/i.test(u)) ||
      mp4Matches.find((u) => /_t4\.mp4/i.test(u)) ||
      mp4Matches.find((u) => /pinimg\.com/i.test(u)) ||
      mp4Matches[0] ||
      null;

    const bestM3u8 = m3u8Matches.find((u) => /pinimg\.com/i.test(u)) || m3u8Matches[0] || null;
    if (!bestMp4 && !bestM3u8) {
      console.error(`[pinterest html] No video URL found (len=${html.length}) for ${canonicalPinUrl}`);
      return null;
    }

    const ogTitle = extractMetaTag(html, 'og:title');
    const titleTagMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    const rawTitle = ogTitle || (titleTagMatch ? decodeHtmlEntities(titleTagMatch[1]) : '');
    const title = rawTitle.replace(/\s*\|\s*Pinterest.*$/i, '').trim() || 'Vídeo do Pinterest';
    const thumbnail = extractMetaTag(html, 'og:image') || '/assets/thumb-pinterest.svg';

    return {
      title: title.slice(0, 140),
      thumbnail,
      mp4Url: bestMp4,
      m3u8Url: bestM3u8
    };
  } catch (_err) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// Fast oEmbed / Open Graph metadata lookup (~150-400ms) for all 5 platforms
async function tryFastMetadata(cleanUrl, platform) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);
  try {
    let targetUrl = cleanUrl;

    if (platform.id === 'pinterest') {
      targetUrl = await resolvePinterestUrl(cleanUrl);
      const pinData = await extractPinterestFromHtml(targetUrl);
      if (pinData) {
        return {
          mode: 'live',
          platform: 'pinterest',
          platformName: 'Pinterest',
          url: targetUrl,
          title: pinData.title,
          author: 'Pinterest',
          duration: 'HD',
          views: '',
          thumbnail: pinData.thumbnail,
          formats: buildStandardFormats()
        };
      }
    }

    let endpoint = null;
    if (platform.id === 'youtube') {
      endpoint = `https://www.youtube.com/oembed?url=${encodeURIComponent(targetUrl)}&format=json`;
    } else if (platform.id === 'tiktok') {
      endpoint = `https://www.tiktok.com/oembed?url=${encodeURIComponent(targetUrl)}`;
    } else if (platform.id === 'pinterest') {
      endpoint = `https://www.pinterest.com/oembed.json?url=${encodeURIComponent(targetUrl)}`;
    } else if (platform.id === 'x') {
      endpoint = `https://publish.twitter.com/oembed?url=${encodeURIComponent(targetUrl)}`;
    }

    if (endpoint) {
      const resp = await fetch(endpoint, {
        signal: controller.signal,
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; KlipaBot/1.0)' }
      });
      if (resp.ok) {
        const data = await resp.json();
        const rawTitle =
          data.title ||
          (data.html ? decodeHtmlEntities(String(data.html).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')).slice(0, 110) : '');
        if (rawTitle || data.author_name) {
          return {
            mode: 'live',
            platform: platform.id,
            platformName: platform.name,
            url: cleanUrl,
            title: rawTitle || `Mídia de ${data.author_name || platform.name}`,
            author: data.author_name || platform.name,
            duration: 'HD',
            views: '',
            thumbnail: data.thumbnail_url || `/assets/thumb-${platform.id}.svg`,
            formats: buildStandardFormats()
          };
        }
      }
    }

    // Lightweight Open Graph fallback for Instagram / Pinterest (~250ms)
    if (platform.id === 'instagram' || platform.id === 'pinterest') {
      const pageResp = await fetch(targetUrl, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.8'
        }
      });
      if (pageResp.ok) {
        const html = (await pageResp.text()).slice(0, 60000);
        const ogTitle = extractMetaTag(html, 'og:title');
        const ogImage = extractMetaTag(html, 'og:image');
        if (ogTitle && !/login|entrar|sign in/i.test(ogTitle)) {
          return {
            mode: 'live',
            platform: platform.id,
            platformName: platform.name,
            url: cleanUrl,
            title: ogTitle.slice(0, 120),
            author: platform.name,
            duration: 'HD',
            views: '',
            thumbnail: ogImage || `/assets/thumb-${platform.id}.svg`,
            formats: buildStandardFormats()
          };
        }
      }
    }

    return null;
  } catch (_err) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// Build demo metadata when yt-dlp is not installed locally
function buildDemoResponse(url, platform) {
  const demoCatalog = {
    youtube: {
      title: 'Como criar uma identidade visual memorável com a regra 60-30-10',
      author: 'Studio Design BR',
      duration: '12:48',
      views: '148 mil visualizações',
      thumbnail: '/assets/thumb-youtube.svg'
    },
    x: {
      title: 'Bastidores do lançamento: animação de interface em 60fps',
      author: '@designbrasil',
      duration: '00:46',
      views: '32,4 mil visualizações',
      thumbnail: '/assets/thumb-x.svg'
    },
    tiktok: {
      title: 'Dica rápida de edição de vídeo e áudio limpo no celular #criadores',
      author: '@criador.pro',
      duration: '00:58',
      views: '890 mil visualizações',
      thumbnail: '/assets/thumb-tiktok.svg'
    },
    instagram: {
      title: 'Reels: Tour pelo estúdio minimalista e setup de gravação',
      author: '@estudioklipa',
      duration: '00:34',
      views: '54 mil reproduções',
      thumbnail: '/assets/thumb-instagram.svg'
    },
    pinterest: {
      title: 'Ideia criativa de design e DIY em vídeo passo a passo',
      author: '@ideiascriativas',
      duration: '00:42',
      views: '18 mil visualizações',
      thumbnail: '/assets/thumb-pinterest.svg'
    }
  };

  const sample = demoCatalog[platform.id] || demoCatalog.youtube;

  return {
    mode: 'demo',
    platform: platform.id,
    platformName: platform.name,
    url,
    title: sample.title,
    author: sample.author,
    duration: sample.duration,
    views: sample.views,
    thumbnail: sample.thumbnail,
    formats: {
      video: [
        { id: 'demo-1080', label: '1080p Full HD', ext: 'MP4', size: '42.8 MB', badge: 'Recomendado' },
        { id: 'demo-720', label: '720p HD', ext: 'MP4', size: '21.4 MB', badge: 'Rápido' },
        { id: 'demo-480', label: '480p SD', ext: 'MP4', size: '11.2 MB', badge: 'Econômico' }
      ],
      audio: [
        { id: 'demo-320', label: '320 kbps Estúdio', ext: 'MP3', size: '9.6 MB', badge: 'Alta fidelidade' },
        { id: 'demo-192', label: '192 kbps Padrão', ext: 'MP3', size: '5.8 MB', badge: 'Equilibrado' },
        { id: 'demo-128', label: '128 kbps Leve', ext: 'MP3', size: '3.9 MB', badge: 'Compacto' }
      ]
    }
  };
}

function formatDuration(seconds) {
  if (!seconds || Number.isNaN(Number(seconds))) return '--:--';
  const total = Math.floor(Number(seconds));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatBytes(bytes) {
  if (!bytes || Number.isNaN(Number(bytes))) return 'Tamanho variável';
  const mb = Number(bytes) / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  return `${Math.max(1, Math.round(Number(bytes) / 1024))} KB`;
}

// Health & engine status
app.get('/api/status', async (_req, res) => {
  await checkYtDlp();
  res.json({
    ok: true,
    engine: ytDlpAvailable ? 'yt-dlp' : 'demo',
    platforms: PLATFORMS.map((p) => ({ id: p.id, name: p.name }))
  });
});

// Optional YouTube cookies from environment variable (raw text or base64)
let cookiesFilePath = null;
function ensureCookiesFile() {
  if (cookiesFilePath && fs.existsSync(cookiesFilePath)) return cookiesFilePath;
  const raw = process.env.YOUTUBE_COOKIES;
  if (!raw || !raw.trim()) return null;
  try {
    const content = raw.includes('Netscape HTTP Cookie File') || raw.includes('\t')
      ? raw
      : Buffer.from(raw.trim(), 'base64').toString('utf8');
    const target = path.join(os.tmpdir(), 'klipa-yt-cookies.txt');
    fs.writeFileSync(target, content, { mode: 0o600 });
    cookiesFilePath = target;
    return cookiesFilePath;
  } catch (err) {
    console.error('[cookies] Falha ao gravar YOUTUBE_COOKIES:', err.message);
    return null;
  }
}

function buildYtDlpBaseArgs(platformId, clientProfile = 'default') {
  const args = ['--no-warnings', '--no-playlist', '--geo-bypass'];
  if (platformId === 'youtube') {
    args.push('--js-runtimes', 'node', '--remote-components', 'ejs:github');
    const cookieFile = ensureCookiesFile();
    if (cookieFile) {
      args.push('--cookies', cookieFile);
      if (clientProfile === 'fallback') {
        args.push('--extractor-args', 'youtube:player_client=mweb,web_safari');
      }
    } else if (clientProfile === 'fallback') {
      args.push('--extractor-args', 'youtube:player_client=tv_embedded,mweb');
    }
  }
  return args;
}

function runYtDlpJson(cleanUrl, platformId, clientProfile = 'default') {
  return new Promise((resolve, reject) => {
    const args = [
      '--dump-single-json',
      '--skip-download',
      '--socket-timeout',
      '8',
      '--retries',
      '1',
      ...buildYtDlpBaseArgs(platformId, clientProfile),
      cleanUrl
    ];
    execFile(
      'yt-dlp',
      args,
      { timeout: 22000, maxBuffer: 15 * 1024 * 1024 },
      (err, stdout, stderr) => {
        if (err) {
          return reject({ err, stderr: String(stderr || err.message || '') });
        }
        try {
          resolve(JSON.parse(stdout));
        } catch (parseErr) {
          reject({ err: parseErr, stderr: 'JSON parse error' });
        }
      }
    );
  });
}

function mapYtDlpError(stderr) {
  const lower = String(stderr || '').toLowerCase();
  if (lower.includes('sign in to confirm') || lower.includes('not a bot')) {
    return 'O YouTube bloqueou temporariamente o IP do servidor para este vídeo. Tente outro link ou tente novamente em instantes.';
  }
  if (lower.includes('private video') || lower.includes('members-only')) {
    return 'Este vídeo é privado ou exclusivo para membros. Use um link público.';
  }
  if (lower.includes('video unavailable') || lower.includes('unavailable')) {
    return 'Este vídeo não está disponível ou foi removido da plataforma.';
  }
  return 'Não foi possível ler este link. Verifique se o vídeo é público e tente novamente.';
}

// Analyze media URL
app.post('/api/analyze', async (req, res) => {
  const { url } = req.body || {};
  if (!url || typeof url !== 'string' || !url.trim()) {
    return res.status(400).json({ error: 'Cole um link válido do YouTube, X, TikTok, Instagram ou Pinterest.' });
  }

  let cleanUrl = url.trim();
  const platform = detectPlatform(cleanUrl);
  if (!platform) {
    return res.status(400).json({
      error: 'Plataforma não reconhecida. Use um link direto do YouTube, X (Twitter), TikTok, Instagram ou Pinterest.'
    });
  }

  if (platform.id === 'pinterest') {
    cleanUrl = await resolvePinterestUrl(cleanUrl);
  }

  await checkYtDlp();

  if (!ytDlpAvailable) {
    return res.json(buildDemoResponse(cleanUrl, platform));
  }

  // 1. Check RAM cache (< 5ms, normalized URL ignores ?si= / ?igsh= tracking params)
  const cacheKey = normalizeCacheKey(cleanUrl);
  const cached = getCachedAnalysis(cacheKey);
  if (cached) {
    return res.json({ ...cached, url: cleanUrl });
  }

  // 2. Fast oEmbed / Open Graph path for all 5 platforms (~150-400ms)
  const fastResult = await tryFastMetadata(cleanUrl, platform);
  if (fastResult) {
    setCachedAnalysis(cacheKey, fastResult);
    return res.json(fastResult);
  }

  // 3. Fallback: real yt-dlp metadata extraction (for X, Instagram, or when oEmbed fails)
  let info = null;
  let lastStderr = '';
  const profiles = platform.id === 'youtube' ? ['default', 'fallback'] : ['default'];

  for (const profile of profiles) {
    try {
      info = await runYtDlpJson(cleanUrl, platform.id, profile);
      break;
    } catch (failure) {
      lastStderr = failure.stderr || '';
      console.error(`[yt-dlp analyze ${platform.id}/${profile}]`, lastStderr.slice(0, 500));
    }
  }

  if (!info) {
    return res.status(422).json({ error: mapYtDlpError(lastStderr) });
  }

  const rawFormats = Array.isArray(info.formats) ? info.formats : [];

  // Select distinct video heights (preferring mp4)
  const heights = [1080, 720, 480, 360];
  const videoFormats = [];
  for (const h of heights) {
    const match = rawFormats.find(
      (f) => f.vcodec && f.vcodec !== 'none' && Number(f.height) === h
    );
    if (match) {
      videoFormats.push({
        id: `bestvideo[height<=${h}][ext=mp4]+bestaudio[ext=m4a]/best[height<=${h}][ext=mp4]/best[height<=${h}]`,
        label: `${h}p ${h >= 1080 ? 'Full HD' : h >= 720 ? 'HD' : 'SD'}`,
        ext: 'MP4',
        size: formatBytes(match.filesize || match.filesize_approx),
        badge: h === 1080 ? 'Recomendado' : h === 720 ? 'Rápido' : 'Econômico'
      });
    }
  }

  if (videoFormats.length === 0) {
    videoFormats.push({
      id: 'best[ext=mp4]/best',
      label: 'Melhor qualidade disponível',
      ext: 'MP4',
      size: 'Automático',
      badge: 'Recomendado'
    });
  }

  const audioFormats = [
    { id: 'audio-320', label: '320 kbps Estúdio', ext: 'MP3', size: 'Alta qualidade', badge: 'Alta fidelidade' },
    { id: 'audio-192', label: '192 kbps Padrão', ext: 'MP3', size: 'Equilibrado', badge: 'Recomendado' },
    { id: 'audio-128', label: '128 kbps Leve', ext: 'MP3', size: 'Compacto', badge: 'Rápido' }
  ];

  const payload = {
    mode: 'live',
    platform: platform.id,
    platformName: platform.name,
    url: cleanUrl,
    title: info.title || 'Mídia encontrada',
    author: info.uploader || info.channel || platform.name,
    duration: formatDuration(info.duration),
    views: info.view_count ? `${Number(info.view_count).toLocaleString('pt-BR')} visualizações` : '',
    thumbnail: info.thumbnail || `/assets/thumb-${platform.id}.svg`,
    formats: {
      video: videoFormats,
      audio: audioFormats
    }
  };

  setCachedAnalysis(cacheKey, payload);
  return res.json(payload);
});

// Download media via temp file (ensures valid MP4 muxing & MP3 conversion with ffmpeg)
app.get('/api/download', async (req, res) => {
  const { url, type = 'video', format = 'best', title = 'klipa-media' } = req.query;
  const platform = detectPlatform(url);
  if (!platform) {
    return res.status(400).send('Link inválido ou plataforma não suportada.');
  }

  const safeTitle = String(title)
    .replace(/[^a-zA-Z0-9\u00C0-\u017F _-]+/g, '')
    .trim()
    .slice(0, 60) || 'klipa-download';

  await checkYtDlp();

  if (!ytDlpAvailable) {
    res.setHeader('Content-Disposition', `attachment; filename="${safeTitle}-modo-demo.txt"`);
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    return res.send(
      [
        'Klipa — Arquivo de Demonstração',
        '================================',
        `Plataforma: ${platform.name}`,
        `Link original: ${url}`,
        `Formato escolhido: ${type === 'audio' ? 'Áudio (MP3)' : 'Vídeo (MP4)'} (${format})`,
        '',
        'Para ativar downloads reais neste servidor, instale o yt-dlp e o ffmpeg no sistema',
        'ou faça deploy utilizando o Dockerfile incluído na raiz do projeto.'
      ].join('\n')
    );
  }

  const isAudio = type === 'audio';
  const ext = isAudio ? 'mp3' : 'mp4';
  const jobId = crypto.randomBytes(8).toString('hex');
  const tmpDir = path.join(os.tmpdir(), `klipa-${jobId}`);
  fs.mkdirSync(tmpDir, { recursive: true });
  const outputTemplate = path.join(tmpDir, 'media.%(ext)s');

  const cleanup = () => {
    fs.rm(tmpDir, { recursive: true, force: true }, () => {});
  };

  const bitrateMap = { 'audio-320': '320K', 'audio-192': '192K', 'audio-128': '128K' };
  const audioQuality = bitrateMap[String(format)] || '192K';

  let targetUrl = String(url).trim();
  if (platform.id === 'pinterest') {
    targetUrl = await resolvePinterestUrl(targetUrl);
    const pinData = await extractPinterestFromHtml(targetUrl);
    if (pinData && (pinData.mp4Url || pinData.m3u8Url)) {
      const mediaUrl = pinData.mp4Url || pinData.m3u8Url;
      if (!isAudio && pinData.mp4Url) {
        // Direct high-speed MP4 stream from pinimg.com (no yt-dlp 403!)
        try {
          const mediaResp = await fetch(pinData.mp4Url, {
            headers: { 'User-Agent': 'Mozilla/5.0' }
          });
          if (mediaResp.ok && mediaResp.body) {
            cleanup();
            res.setHeader('Content-Disposition', `attachment; filename="${safeTitle}.mp4"`);
            res.setHeader('Content-Type', 'video/mp4');
            const contentLength = mediaResp.headers.get('content-length');
            if (contentLength) res.setHeader('Content-Length', contentLength);
            const { Readable } = require('stream');
            return Readable.fromWeb(mediaResp.body).pipe(res);
          }
        } catch (streamErr) {
          console.error('[pinterest direct mp4 error]', streamErr.message);
        }
      } else {
        // Direct ffmpeg conversion (MP3 or HLS-to-MP4) without yt-dlp 403
        const outPath = path.join(tmpDir, `media.${ext}`);
        const ffArgs = isAudio
          ? ['-y', '-i', mediaUrl, '-vn', '-codec:a', 'libmp3lame', '-b:a', audioQuality.toLowerCase(), outPath]
          : ['-y', '-i', mediaUrl, '-c', 'copy', '-movflags', '+faststart', outPath];

        const ff = spawn('ffmpeg', ffArgs);
        let ffErr = '';
        ff.stderr.on('data', (c) => {
          ffErr += c.toString();
        });
        req.on('close', () => {
          if (!ff.killed) ff.kill();
        });
        ff.on('close', (code) => {
          if (code !== 0 || !fs.existsSync(outPath)) {
            console.error(`[pinterest ffmpeg exit ${code}]`, ffErr.slice(0, 400));
            cleanup();
            if (!res.headersSent) res.status(422).send('Não foi possível converter este vídeo do Pinterest.');
            return;
          }
          res.setHeader('Content-Disposition', `attachment; filename="${safeTitle}.${ext}"`);
          res.setHeader('Content-Type', isAudio ? 'audio/mpeg' : 'video/mp4');
          const stream = fs.createReadStream(outPath);
          stream.pipe(res);
          stream.on('close', cleanup);
          stream.on('error', cleanup);
        });
        return;
      }
    }
  }

  const baseArgs = buildYtDlpBaseArgs(platform.id, 'default');
  const safeVideoFormat = String(format).includes('/best') ? String(format) : `${String(format)}/bestvideo+bestaudio/best`;
  const args = isAudio
    ? [...baseArgs, '-f', 'bestaudio/best', '-x', '--audio-format', 'mp3', '--audio-quality', audioQuality, '-o', outputTemplate, targetUrl]
    : [...baseArgs, '-f', safeVideoFormat, '--merge-output-format', 'mp4', '-o', outputTemplate, targetUrl];

  const proc = spawn('yt-dlp', args);
  let stderrBuf = '';
  proc.stderr.on('data', (chunk) => {
    stderrBuf += chunk.toString();
  });

  req.on('close', () => {
    if (!proc.killed) proc.kill();
  });

  proc.on('error', (err) => {
    console.error('[yt-dlp download spawn error]', err.message);
    cleanup();
    if (!res.headersSent) res.status(500).send('Falha ao iniciar o download.');
  });

  proc.on('close', (code) => {
    if (code !== 0) {
      console.error(`[yt-dlp download exit ${code}]`, stderrBuf.slice(0, 500));
      cleanup();
      if (!res.headersSent) {
        return res.status(422).send(mapYtDlpError(stderrBuf));
      }
      return;
    }

    try {
      const files = fs.readdirSync(tmpDir);
      const targetFile = files.find((f) => f.endsWith(`.${ext}`)) || files[0];
      if (!targetFile) {
        cleanup();
        if (!res.headersSent) return res.status(500).send('Arquivo final não encontrado.');
        return;
      }

      const fullPath = path.join(tmpDir, targetFile);
      res.setHeader('Content-Disposition', `attachment; filename="${safeTitle}.${ext}"`);
      res.setHeader('Content-Type', isAudio ? 'audio/mpeg' : 'video/mp4');

      const stream = fs.createReadStream(fullPath);
      stream.pipe(res);
      stream.on('close', cleanup);
      stream.on('error', cleanup);
    } catch (readErr) {
      console.error('[download stream error]', readErr.message);
      cleanup();
      if (!res.headersSent) res.status(500).send('Erro ao enviar o arquivo.');
    }
  });
});

app.listen(PORT, '0.0.0.0', async () => {
  const hasEngine = await checkYtDlp();
  console.log(`Klipa rodando em http://0.0.0.0:${PORT} (modo: ${hasEngine ? 'yt-dlp ativo' : 'demonstração'})`);
});
