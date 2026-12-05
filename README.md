# aether-minimal

Overlay de performance para **tosu**. Canvas de 340 x 70, fundo transparente.

## Instalação

```
http://127.0.0.1:24050/aether-minimal/
```

Browser Source de 340 x 70, *Shutdown source when not visible* desligado. Para aumentar,
escale a fonte na cena: o overlay é desenhado em 340 e só é ampliado.

## Estados

| jogando | seleção / menu |
| --- | --- |
| ![gameplay: pp atual, pílula do pp máximo e mods](preview/gameplay.png) | ![sem play: só o pp máximo e o rank SS](preview/idle.png) |
| **resultados** | **fileira de 8 mods** |
| ![resultados: pp final, barra cheia](preview/results.png) | ![fileira com oito discos de mod](preview/gameplay-many-mods.png) |

## Elementos

- **pp atual** — na área da esquerda, sem unidade; nos resultados, o pp final.
- **pp máximo** — o pp do mapa a 100% de acurácia (`performance.accuracy.100`). Fora da
  gameplay ocupa o lugar do pp atual; na gameplay vira a pílula roxa abaixo dele.
- **100 / 50 / miss / SB** — número e ponto colorido: verde, amarelo, vermelho, cinza.
- **rank** — cor por nota, e a linha de progresso no topo usa a mesma cor.
- **mods** — um disco por mod, sigla em branco; o excedente vira `+N`.

![4x: o pp atual e a pílula do pp máximo no mesmo eixo](preview/detail.png)

## Cores

| nota | cor |
| --- | --- |
| SS / S | `#eac15b` — `#cfd5de` com HD ou FL |
| A | `#6fd3a0` |
| B | `#6fa8f5` |
| C | `#ec86be` |
| D | `#ec7169` |

Mods seguem as quatro categorias do osu!:

| categoria | mods | cor |
| --- | --- | --- |
| redução | EZ NF HT DC | `#38b86b` |
| aumento | HR DT NC HD FL | `#e05252` |
| automação | AT CN RX AP SO | `#35c5d5` |
| conversão | TP DA CL RD MR | `#6861cf` |

Mod fora dessas quatro categorias — teclas, mods de brincadeira — usa `#7d7d88`.

![4x: um disco de cada categoria](preview/mods.png)

## Rank

`XH`/`X` viram **SS** e `SH`/`S` viram **S**. Com HD ou FL a nota sai prateada, letra e barra
juntas. Se o tosu não mandar o rank (alguns replays), a nota é calculada pela acurácia e pelos
misses.

## Prévia sem o osu!

`index.html?demo`, `?demo=ss`, `?demo=s`, `?demo=a`, `?demo=b`, `?demo=c`, `?demo=d`,
`?demo=idle`. Aberto direto do disco, fora do servidor do tosu, o overlay já entra em demo.

## Dados

Websocket avançado do tosu em `/websocket/v2`, com `applyFilters` para os campos usados:
estado, tempo do mapa, hits, mods, pp, rank e `performance.accuracy.100`.

## Tipografia e licenças

IBM Plex Sans variable em `fonts/plex-var.woff2`, SIL Open Font License.
`deps/reconnecting-websocket.min.js` é MIT.

---

Prévias em 2x sobre um fundo simulado.