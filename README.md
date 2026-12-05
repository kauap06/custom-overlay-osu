# aether-minimal

Overlay de performance para tosu, 340 x 70, fundo transparente.

## Instalação

```
http://127.0.0.1:24050/aether-minimal/
```

Adicione como Browser Source de 340 x 70 com *Shutdown source when not visible* desligado. Para aumentar, escale a fonte na cena.

## Estados

![](preview/gameplay.png) ![](preview/idle.png)

![](preview/results.png) ![](preview/gameplay-many-mods.png)

## Elementos

- **pp atual:** à esquerda. Nos resultados, mostra o pp final.
- **pp máximo:** pp do mapa com 100% de acurácia (`performance.accuracy.100`). Na gameplay fica na pílula roxa abaixo do pp atual; fora dela, ocupa o lugar do pp atual.
- **100 / 50 / miss / SB:** verde, amarelo, vermelho e cinza.
- **rank:** a linha de progresso usa a mesma cor da nota.
- **mods:** um disco por mod. O excedente vira `+N`.

![](preview/detail.png)

## Cores

| nota | cor |
| --- | --- |
| SS / S | `#eac15b` (`#cfd5de` com HD ou FL) |
| A | `#6fd3a0` |
| B | `#6fa8f5` |
| C | `#ec86be` |
| D | `#ec7169` |

| categoria | mods | cor |
| --- | --- | --- |
| redução | EZ NF HT DC | `#38b86b` |
| aumento | HR DT NC HD FL | `#e05252` |
| automação | AT CN RX AP SO | `#35c5d5` |
| conversão | TP DA CL RD MR | `#6861cf` |
| outros | | `#7d7d88` |

![](preview/mods.png)

## Rank

`XH`/`X` aparecem como SS e `SH`/`S` como S. Se o tosu não enviar o rank (acontece em alguns replays), a nota é calculada pela acurácia e pelos misses.

## Demo

Para ver sem o osu!, use `index.html?demo`. Também aceita `?demo=ss`, `s`, `a`, `b`, `c`, `d` e `idle`. Abrindo o arquivo direto do disco, o demo é ativado automaticamente.

## Dados

Usa o websocket `/websocket/v2` do tosu, com `applyFilters` nos campos necessários: estado, tempo do mapa, hits, mods, pp, rank e `performance.accuracy.100`.

## Licenças

- IBM Plex Sans (`fonts/plex-var.woff2`): SIL Open Font License
- `deps/reconnecting-websocket.min.js`: MIT
