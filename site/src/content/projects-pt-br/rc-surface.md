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

Uma extensão para o <a class="entity-link" href="https://www.ableton.com" target="_blank" rel="noopener noreferrer">Ableton Live</a>, com código-fonte disponível sob a licença PolyForm Noncommercial 1.0.0. Ela transforma o navegador de qualquer celular em um controlador MIDI e de sensores sem fio: 12 pads de performance, dois pads XY (um deles com física), knobs e faders, mapeamento de sensores (movimento, orientação, áudio, rastreamento de uma mão pela câmera), uma estação de gravação e um editor de mapeamento no navegador. Nada é instalado no celular.

## Mapeamento

Cada controle é mapeado pelo celular, com o Live no palco. Um controle pode mover um parâmetro do Live (**Bind**), tocar notas MIDI quantizadas (**Trigger Note**), disparar clips da Session (**Launch Clip**) ou levar o cursor a um dos locators do Set (**Jump to Cue**), de modo que uma fileira de pads funciona como uma fileira de marcadores de música.

## Rede

O celular abre o controlador lendo um QR code na rede local. A aba Rede reconhece o hotspot de um celular (iPhone ou Android), então um show pode rodar no hotspot do próprio celular, e no Windows ela instala pelo painel a regra do firewall quando falta. O computador cria o próprio certificado local; o celular o instala uma vez por um QR code e depois abre o controlador sem aviso.

## Situação

- **Versão**: 2.1.1, para Live 12.4.5+ Suite com Extensions; REC, SYNC, Launch Clip e Jump to Cue precisam do AbletonOSC
- **Licença**: código-fonte disponível, PolyForm Noncommercial 1.0.0
