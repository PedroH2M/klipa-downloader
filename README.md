# Klipa — Baixador de Vídeos e Áudios

Aplicação web em Node.js + Express com identidade visual 60-30-10, integração preparada para Google AdSense e suporte a downloads reais via `yt-dlp` + `ffmpeg` para YouTube, X (Twitter), TikTok e Instagram.

## Deploy no Railway (Passo a passo)

1. Crie um repositório no GitHub e envie os arquivos desta pasta.
2. Acesse [railway.com](https://railway.com) e clique em **New Project → Deploy from GitHub repo**.
3. Selecione o repositório do **Klipa**.
4. O Railway vai ler automaticamente o `railway.json` e o `Dockerfile` (instalando Node.js, Python, `yt-dlp` e `ffmpeg`).
5. Quando o deploy finalizar, abra o serviço → aba **Settings → Networking → Generate Domain** para gerar seu link público com HTTPS.
6. Para conectar seu domínio próprio (ex.: `klipa.com.br`), clique em **Custom Domain** na mesma aba e aponte o DNS conforme instruído.

## Ativar Google AdSense

Consulte o guia em [ADSENSE_SETUP.md](./ADSENSE_SETUP.md) para inserir seu `ca-pub-...`, atualizar `public/ads.txt` e ativar os 4 blocos de anúncio.
