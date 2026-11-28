# TrafficLight

Overlay minimalista para tosu: capa do mapa de fundo, informações do beatmap, mods ativos,
acertos e pp — tudo dentro de um cartão 2.59:1.

![Gameplay](preview/playing.png)

## Tamanho

- Fonte no OBS (ou navegador): **534 x 225**. O texto já preenche o cartão, então para a
  transmissão basta escalar a fonte — nada mais precisa ser aumentado à mão.
- Cartão: **512 x 198** (2.59:1), cantos de 14px, borda branca de 1.5px.
- A pílula de pp fica sobre a borda superior do cartão, por isso os 27px extras de altura.

## Layout

O texto fica à esquerda e os números da play numa coluna à direita, sem divisória — a separação
é só o respiro entre as duas. Como o cartão é baixo, a divisão horizontal é o que mantém o título
grande e os acertos legíveis ao mesmo tempo.

## O que aparece

- **Capa do mapa** dentro do cartão, escurecida por um scrim em degradê + vinheta suave
  para o texto ficar legível sobre qualquer arte.
- **Mods** com uma cor própria cada (incluindo as siglas do osu!lazer); siglas desconhecidas
  recebem uma cor estável por hash. O multiplicador de rate fica neutro, em cinza.
- **Título e artista romanizados**: usa o `title`/`artist` normal do mapa (a versão em inglês
  que o osu! mostra); o campo `*Unicode` (japonês, coreano, cirílico…) só entra quando o mapa
  não tem a versão romanizada.
- **Título** que se ajusta ao nome: nomes curtos ganham letras grandes (até 39.3px) e vão
  diminuindo até 22.5px; se ainda não couber, o nome vira **letreiro** — duas cópias rolando em
  loop contínuo a 28.8px fixos, com máscara suave na borda direita. Nunca é cortado nem some.
- **Artista** em branco e **mapper** em lavanda, para separar de relance quem canta de quem fez
  o mapa. Dificuldade entre colchetes (`[Normal]`), estrelas em amarelo, BPM e `#id`
  (`#1016347`). As duas linhas diminuem sozinhas quando o texto é longo, então nada some.
- **100 / 50 / miss** na coluna da direita, com números grandes (30.8px) e rótulos (14.3px) nas
  cores padrão do osu! (verde, amarelo, vermelho).
- **PP** na pílula sem contorno e com sombra sólida: com pp atual, `470 / 612 PP` (atual sobre o
  máximo de 100% de acurácia); sem pp atual (seleção, menu) aparece só o pp total do mapa, em
  negrito e grande (`612 PP`), sem o `--`. Sem dado nenhum, a pílula some.

## Tipografia

Tudo usa Poppins. Os tamanhos são medidos em tempo real (canvas + largura da coluna): título
de 39.3px até 22.5px (abaixo disso entra o letreiro, a 28.8px), linha do artista/mapper de 22px
até 14.3px e a linha de dados de 16px até 11px. O ajuste roda a cada troca de mapa e nunca deixa texto
vazando do cartão — é o que mantém tudo legível mesmo quando a fonte do OBS é escalada para
a transmissão.

## Prévia

Nome longo virando letreiro em loop:

![Título longo](preview/long-title.png)

Fora da gameplay, só o pp total do mapa:

![Seleção](preview/select.png)

Resultados:

![Resultados](preview/results.png)

## Barra de progresso

A cor da barra é tirada do wallpaper do mapa: o overlay desenha a imagem num canvas 24x24,
calcula a cor dominante saturada e normaliza o brilho. Se a imagem não puder ser lida
(URL externa que suja o canvas), cai numa cor determinística por id de mapa — o mesmo mapa
sempre recebe a mesma cor.

## Estados

- **jogando**: mods, barra, 100/50/miss e pp ao vivo.
- **resultados**: mesmos campos com os números finais.
- **seleção**: prévia do mapa com o pp máximo; sem coluna de acertos.
- **parado**: `osu! / waiting for a beatmap`, sem barra, sem acertos e sem pílula.

## Prévia sem o osu!

Abra `index.html?demo` (ou defina `window.__DEMO__ = true`). A arte e os números são
gerados localmente, num intervalo de 120ms.

## Fonte e ícones

Poppins 500/600/700 auto-hospedada em `webfonts/`.

## Backup

A versão original (v1.002) está em `legacy/`.
