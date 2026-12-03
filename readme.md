# aether luminous

**No OBS** — browser source com este caminho, tamanho **625 x 263**, fundo transparente:

```
http://127.0.0.1:24050/aether%20luminous/index.html
```

Overlay para tosu: capa do mapa, metadados, mods ativos, acertos e pp dentro de um cartão.

## Tamanho

- Fonte no OBS: **625 x 263** (o navegador usa o mesmo tamanho).
- Cartão: **599 x 232**, cantos de 8px, sem borda — o recorte vem do wallpaper e da
  sombra.
- A pílula de pp sobe sobre a borda superior do cartão — daí os 31px extras de altura.
- No OBS, coloque a fonte em 625 x 263 e **reduza o item da cena para 50%** (~313 x 132):
  o overlay desenha em 625 e o OBS só diminui a imagem, o que deixa texto e bordas mais
  nítidos que deixar em tamanho cheio.

## Layout

Texto à esquerda, acertos à direita, sem divisória — a separação é o espaço entre as
duas colunas.

## O que aparece

- **Capa do mapa** dentro do cartão, com scrim em degradê e vinheta.
- **Mods** em círculos de 48px na cor de cada um, com a sigla em branco; siglas
  desconhecidas recebem cor estável por hash, e o multiplicador de rate fica num chip
  neutro.
- **Título e artista romanizados**: `title`/`artist` do mapa; `*Unicode` só como reserva.
- **Título** de 46px até 28.7px conforme o nome; abaixo disso vira **letreiro** a 36px, com
  duas cópias em loop e máscara de 35px na borda direita.
- **Artista** em branco e **mapper** em lavanda; dificuldade `[Normal]`, estrelas amarelas,
  BPM e `#id`.
- **100 / 50 / miss** em 33px, com rótulos de 16.7px nas cores do osu!, e **SB** logo
  abaixo do miss no mesmo tamanho, em cinza claro.
- **PP** na pílula sem contorno e com sombra sólida: `470 / 612 PP` com pp atual, ou só
  `612 PP` fora da gameplay. Sem dado, a pílula some.

## Tipografia

Poppins. Os tamanhos são medidos em tempo real (canvas + largura da coluna): título de 46px
até 28.7px (letreiro a 36px), artista/mapper de 25.7px até 16.7px, dados de 18.7px até 12.9px.

## Prévia

Só o overlay, em loop:

![Overlay em loop](preview/overlay.gif)

Jogando:

![Jogando](preview/playing.png)

Nome longo virando letreiro:

![Título longo](preview/long-title.png)

Fora da gameplay, só o pp máximo:

![Seleção](preview/select.png)

Resultados:

![Resultados](preview/results.png)

## Barra de progresso

Cor dominante do wallpaper, calculada num canvas 24x24 e normalizada no brilho. Sem acesso à
imagem, usa uma cor fixa por id de mapa.

## Estados

- **jogando**: mods, barra, 100/50/miss, SB e pp ao vivo.
- **resultados**: mesmos campos com os números finais.
- **seleção**: pp máximo; sem coluna de acertos.
- **parado**: só `osu!`, sem barra, acertos ou pílula.

## Prévia sem o osu!

Abra `index.html?demo` (ou defina `window.__DEMO__ = true`).

## Fonte e ícones

Poppins 500/600/700 em `webfonts/`.

