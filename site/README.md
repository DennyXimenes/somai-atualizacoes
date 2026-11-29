# Site do Somaí

Site estático do aplicativo Android e do Somaí Desktop. O ponto de entrada é `index.html`.

## Hospedar

Conecte este repositório à hospedagem estática e selecione a branch `main`. Use `site` como diretório de publicação e deixe o comando de build vazio. Em hospedagem com gerenciador de arquivos, envie todo o conteúdo desta pasta para a pasta pública. As páginas usam caminhos relativos e funcionam também sob um subdiretório.

## Abrir no computador

Na pasta `site`, abra `index.html` no navegador. Para testar com um servidor HTTP local, execute `python -m http.server 8000` e abra `http://localhost:8000`.

## Google Play

Quando a ficha pública estiver disponível, coloque a URL oficial em `googlePlayUrl`, no arquivo `release.js`, e publique os arquivos atualizados. O site passa a priorizar a loja na página inicial e na aba Google Play. O link direto do APK continua nas páginas Downloads e Instalar APK.

## Arquivos

- As sete páginas HTML contêm o conteúdo e os links de download.
- `assets/site.css` define a identidade visual e as regras responsivas.
- `assets/site.js` controla a galeria, o menu e as animações com GSAP 3.13.0.
- As capturas distribuídas nesta pasta são as imagens da versão 1.9.7 já publicadas em `docs/capturas` do repositório. O download aponta para a release 2.0.10. Ao trocar a release, atualize os links e rótulos de versão das páginas.
- GSAP é distribuído com seu aviso de licença no cabeçalho de `assets/gsap.min.js`. Origem: https://github.com/greensock/GSAP/tree/3.13.0
