# Site GEO/AEO/SEO — Brasão Legado

Site estático pronto para publicar (GitHub Pages, Cloudflare Pages, Netlify ou qualquer hospedagem de arquivos). Sem build, sem banco, sem plataforma de pagamento: pedido pelo Instagram @brasao.legado, Pix direto metade/metade.

## Antes de publicar (1 passo)
1. Em `gerar_site.py`, troque `BASE_URL = "https://SEU-DOMINIO.example"` pelo domínio final (ex.: `https://brasaolegado.com.br`, sem barra no fim).
2. Rode `python3 gerar_site.py` — regenera páginas, canonical, sitemap, robots e llms com o domínio certo.
3. Suba o conteúdo desta pasta (pode excluir `gerar_site.py` e este README do deploy, se quiser).

## O que tem dentro
- **32 páginas**: home, preços, comparativo PB x cor x Legado, como funciona, significado dos símbolos, objetos, Elite Familiar, FAQ, índice + 10 sobrenomes (Silva, Santos, Oliveira, Souza, Costa, Pereira, Almeida, Ferreira, Rodrigues, Gomes) e índice + 12 combinações quartelado. Mais `404.html`.
- **AEO (resposta direta)**: toda página abre com bloco "Resposta direta" citável, tabelas de comparação e FAQ em `<details>`.
- **Schema JSON-LD**: Product com Offers (R$ 49,90 / 89,90 / 149,90 BRL), FAQPage, BreadcrumbList e WebSite — validado por parse em todas as páginas.
- **GEO**: `llms.txt` (resumo + mapa de páginas) e `llms-full.txt` (texto puro integral para leitura por IA), `robots.txt` permitindo OAI-SearchBot, ChatGPT-User, GPTBot, Googlebot, Bingbot, ClaudeBot, PerplexityBot e demais, `sitemap.xml` com 32 URLs.
- **SEO técnico**: title/description únicos, canonical, Open Graph, `lang="pt-BR"`, alt text descritivo, imagens otimizadas (máx. 900px, JPEG progressivo), CSS único leve, sem JavaScript.
- **Regra honesta em toda página**: símbolo contemporâneo original inspirado em heráldica; não é brasão histórico oficial, não copia brasão existente, não prova origem nem nobreza. Sem spam: cada sobrenome/combinação tem conteúdo próprio (símbolos, significado, lema, FAQ específica).

## Depois de publicar
- Enviar o sitemap no Google Search Console e no Bing Webmaster Tools.
- Colocar o link do site na bio do @brasao.legado.
- Novas combinações/sobrenomes: adicionar em `SURNAMES`/`COMBOS` no gerador (com imagem em `sobrenomes-comuns/` ou `instagram/combinacoes/`) e rodar de novo.
