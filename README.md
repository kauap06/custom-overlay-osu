# aether-minimal

Placa de performance minimalista para **tosu**. Fundo transparente, 340 x 70, placa de vidro
fosco, feita para ficar discreta no canto do stream.

```
http://127.0.0.1:24050/aether-minimal/
```

No OBS, adicione como **Browser Source** com 340 x 70 e marque *Shutdown source when not
visible* desligado. Se quiser maior, escale a fonte na cena: o overlay é desenhado em 340 e
só é ampliado, então o texto continua nítido.

## O que aparece

- **pp máximo** — fora da gameplay o cartão mostra, centralizado na área da esquerda e sem
  pílula, o pp do mapa a 100% de acurácia (`performance.accuracy.100`).
- **pp atual** — o número grande fica centralizado na área da esquerda, sozinho, sem
  unidade; nos resultados mostra o pp final.
- **mods** — um disco de 22px por mod, pintado com a cor da categoria do osu! (redução verde,
  aumento vermelho, automação ciano, conversão índigo) e a sigla dentro, em branco. Mod fora
  dessas quatro categorias — teclas, mods de brincadeira — fica no cinza neutro. A fileira
  fica pendurada na borda de baixo do cartão, meio para dentro e meio para fora. Quando não
  cabe, sobra um `+N`.
- **100 / 50 / miss / SB** — o número em 19px e o ponto colorido: verde, amarelo, vermelho
  e cinza. Os quatro ficam juntos, sem divisória: o SB se distingue só pelo cinza.
- **rank** — cor por nota: SS e S dourado (prateado quando a play tem HD ou FL), A verde,
  B azul, C rosa, D vermelho. Fora da gameplay, `SS` dourado.
- **pp máximo na gameplay** — a pílula roxa com o número, pendurada na borda de baixo do cartão e
  centrada no eixo do pp atual (o max fica como segunda linha do pp); os mods vêm depois dela.
- **linha de progresso** no topo do cartão, na cor do rank.
- **fundo** — vidro fosco: a placa é 85% carvão com brilho no topo, então o mapa aparece
  esmaecido através dela em vez de sumir atrás de um retângulo preto.

## Rank

`XH`/`X` aparecem como **SS** e `SH`/`S` como **S**. A nota sai prateada sempre que a play
tiver **HD** ou **FL** — a letra e a barra de progresso juntas. Se o tosu não mandar o rank
(acontece em alguns replays), o overlay calcula a nota pela acurácia e pelos misses.

## Estados

- **jogando** — tudo ao vivo, com barra de progresso.
- **resultados** — números finais, barra cheia.
- **seleção / menu** — só o pp máximo do mapa, centralizado na área da esquerda, o rank em
  `SS` e as contagens zeradas; sem mods e sem barra.

## Prévia sem o osu!

Abra `index.html?demo` (ou `?demo=ss`, `?demo=s`, `?demo=a`, `?demo=b`, `?demo=c`,
`?demo=d`, `?demo=idle`). Fora do servidor do tosu o arquivo aberto direto do disco já
entra em modo demo.

## Dados

Websocket avançado do tosu em `/websocket/v2`, com `applyFilters` para receber só os campos
usados: estado, tempo do mapa, hits, mods, pp, rank e `performance.accuracy.100`.

## Tipografia e licenças

IBM Plex Sans (variable, latim) em `fonts/plex-var.woff2`, licença SIL Open Font License.
`deps/reconnecting-websocket.min.js` é o pacote MIT usado pelos outros overlays.
