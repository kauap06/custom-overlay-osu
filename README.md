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

![](preview/mods.png)


## Licenças

- IBM Plex Sans (`fonts/plex-var.woff2`): SIL Open Font License
- `deps/reconnecting-websocket.min.js`: MIT
