---
role: "Autor"
country: "Palmas, Tocantins, Brasil"
type: "Extensão para Ableton Live"
production: "2.1 · Código-fonte disponível · PolyForm Noncommercial 1.0.0"
links:
  - url: "https://ntworm.github.io/rc-surface/"
    label: "Página do projeto"
  - url: "https://github.com/ntworm/rc-surface/releases/latest"
    label: "Versão mais recente"
---

## RC Surface

Uma extensão para o <a class="entity-link" href="https://www.ableton.com" target="_blank" rel="noopener noreferrer">Ableton Live</a> 12, com código-fonte disponível sob a licença PolyForm Noncommercial 1.0.0. Ela transforma o navegador de um celular ou tablet em uma superfície de controle: pads, knobs, faders, pads XY, mixer, transporte e gravação de faixas. Cada controle pode mover um parâmetro do Live, tocar uma nota MIDI, disparar um clip da Session ou pular para um locator, e os sensores de movimento, o microfone e a câmera do celular podem ser mapeados do mesmo jeito. Nada é instalado no celular: ele abre a superfície lendo um QR code na rede local.

## As abas

- **PERF**: 12 pads com velocity e pressão em quatro modos (momentâneo, hold, toggle, burst), dois pads XY (um estático, um com física), oito toggles de LFO e pulso quadrado sincronizados com o Live e slots de snapshot.
- **MIX**: oito knobs e oito faders de altura inteira, cada um mapeado para qualquer coisa do Set.
- **SNP**: 16 snapshots da superfície, chamados com tempo de morph.
- **SNS**: acelerômetro, giroscópio e orientação 3D do celular, com calibração de postura.
- **AUD**: análise ao vivo do microfone do celular, ou de uma entrada de interface no computador: doze descritores, como transientes e ataques de bumbo e caixa, e loudness com ponderação BS.1770. Só números saem do celular, nunca o áudio.
- **VID**: rastreamento de uma mão pela câmera do celular (MediaPipe Hands), com entradas contínuas de X, Y, Z, palma e rosto e até 15 poses aprendidas que disparam qualquer coisa no Live.
- **REC**: uma estação de gravação no celular. Cada faixa do Live tem ARM, SOLO, MUTE e volume próprios, e os grupos abrem no celular. Três vistas (Record, Arrangement, Clip) dividem uma barra de captura com pre-roll, número de passadas, marcadores de início e fim e click, para o músico armar, gravar e refazer takes sem ir até o computador.

Acima das abas ficam o **MAP**, para mapear qualquer controle ou sensor pelo celular com o Live no palco, o **TRN** para transporte e locators, o **AUT** para gravar e repetir gestos nos pads XY, sincronizados com o Live ou livres, e o **CFG** para configurar cada pad, toggle e pad XY.

## Mapeamento

Um controle pode mover um parâmetro do Live (**Bind**), tocar notas MIDI quantizadas (**Trigger Note**), disparar clips da Session (**Launch Clip**) ou levar o cursor a um dos locators do Set (**Jump to Cue**), de modo que uma fileira de pads funciona como uma fileira de marcadores de música.

## Rede

A aba Network escolhe o endereço que o celular alcança, reconhece o hotspot de um celular (iPhone ou Android) e lista cada endereço com o seu QR code, então um show pode rodar no hotspot do próprio celular. No Windows, ela instala a regra do firewall pelo painel quando falta. O computador cria o próprio certificado local; o celular instala uma vez por um QR code e depois abre a superfície sem aviso.

## Situação

- **Versão**: 2.1.1, para Live 12.4.5+ Suite com Extensions; REC, SYNC, Launch Clip e Jump to Cue precisam do AbletonOSC
- **Licença**: código-fonte disponível, PolyForm Noncommercial 1.0.0
