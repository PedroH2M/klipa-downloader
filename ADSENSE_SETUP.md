# Como ativar o Google AdSense no Klipa

O site já está estruturado com os 4 blocos de anúncio, proteção contra Layout Shift (CLS), aviso de cookies (LGPD), páginas legais e arquivo `ads.txt`.

## Passo a passo para colocar no ar

1. **Obtenha seu Publisher ID no Google AdSense**
   - Ele tem o formato `ca-pub-1234567890123456`.
   - Substitua todas as ocorrências de `ca-pub-SEU_PUBLISHER_ID` nos arquivos:
     - `public/index.html` (meta tag, script do `<head>` e atributos `data-ad-client`)
     - `public/adsense.js` (constante `ADSENSE_CLIENT`)

2. **Atualize o arquivo `public/ads.txt`**
   - Substitua `pub-SEU_PUBLISHER_ID` pelo seu número (sem o `ca-`), por exemplo:
     ```txt
     google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0
     ```
   - Esse arquivo ficará acessível automaticamente em `https://seudominio.com/ads.txt`.

3. **Crie os 4 blocos de anúncio no painel do AdSense**
   - No AdSense, acesse **Anúncios → Por bloco de anúncios → Anúncios de display**.
   - Crie os blocos e substitua os `data-ad-slot` em `public/index.html`:
     - `1111111111` → Leaderboard Superior (Horizontal / Responsivo)
     - `2222222222` → Retângulo In-Flow durante o download (300 × 250 fixo)
     - `3333333333` → Display Intermediário (Responsivo Auto)
     - `4444444444` → Barra Âncora Inferior (320 × 50 fixo)

4. **Verificação do domínio**
   - Faça o deploy do site em um domínio próprio com HTTPS (ex.: Railway, Render ou VPS com Docker).
   - O AdSense verificará a `<meta name="google-adsense-account">` e o script no `<head>` automaticamente.
