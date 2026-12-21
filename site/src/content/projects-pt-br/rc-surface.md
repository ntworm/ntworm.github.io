---
role: "Autor"
country: "Palmas, Tocantins, Brasil"
type: "Extensão para Ableton Live"
production: "Live 2.1 · Código-fonte disponível · PolyForm Noncommercial 1.0.0 · LUNA 1.0 · US$ 19,90"
links:
  - url: "https://ntworm.github.io/rc-surface/"
    label: "Página do projeto"
  - url: "https://github.com/ntworm/rc-surface/releases/latest"
    label: "Versão mais recente"
  - url: "https://gabworm.gumroad.com/l/rc-surface-luna"
    label: "RC Surface para LUNA (US$ 19,90)"
  - url: "https://gabworm.gumroad.com/l/rc-surface-luna-trial"
    label: "Teste grátis de 30 dias no LUNA"
---

## RC Surface

Uma extensão para o <a class="entity-link" href="https://www.ableton.com" target="_blank" rel="noopener noreferrer">Ableton Live</a> 12, com código-fonte disponível sob a licença PolyForm Noncommercial 1.0.0. Ela roda dentro do Live, no SDK oficial de Extensions, e serve uma superfície de controle para o navegador de um celular ou tablet na rede local. O celular lê um QR code e abre a superfície; não há aplicativo para instalar. Cada controle pode mover um parâmetro do Live (**Bind**), tocar notas MIDI quantizadas (**Trigger Note**), disparar clips da Session (**Launch Clip**) ou levar o cursor a um locator (**Jump to Cue**), e todo o mapeamento é feito pelo celular, com o Live no palco.

As páginas de performance cobrem o que se espera de um controlador. A **PERF** tem 12 pads com velocity e pressão em quatro modos (momentâneo, hold, toggle e burst), dois pads XY, um deles com física (atrito, quique e rastro), e oito moduladores de LFO e pulso quadrado sincronizados com o andamento do Live. A **MIX** tem oito knobs e oito faders de altura inteira, a **SNP** guarda 16 snapshots da superfície e faz morph entre eles, e a **SNS** transforma o acelerômetro, o giroscópio e a orientação 3D do celular em controles, com calibração de postura para que a posição de repouso da mão vire o centro. Acima das páginas, o **AUT** grava um gesto num pad XY e o repete em loop, sincronizado com o Live ou livre, e o **CFG** configura cada pad, modulador e pad XY um a um. O que diferencia o RC Surface são as três páginas abaixo.

## Câmera (VID)

<figure><img src="/work/rc-surface/inline/vid.jpg" alt="A página VID: a imagem da câmera à esquerda, os cartões de poses aprendidas e as leituras do sinal à direita" width="1600" height="739" loading="lazy" /></figure>

A página VID transforma uma mão diante da câmera do celular em sinais de controle. Ela roda o MediaPipe Hands, do Google, no navegador, com o modelo embutido na extensão, então funciona numa rede local sem internet, e nenhuma imagem sai do celular. No celular, o rastreamento roda num worker em segundo plano, e o resto da superfície continua respondendo com a câmera ligada.

A página entrega sinais contínuos: a posição X e Y da palma, uma profundidade que sobe quando a mão chega perto, uma rotação do pulso e uma pinça com três eixos que ficam parados quando a pinça é solta, então a próxima pinça continua de onde a mão deixou. Além disso, ela aprende poses paradas: você mostra um formato de mão de três a seis vezes, testa, e a pose vira um gatilho para qualquer coisa no Live. Cabem até 15 poses. O rastreamento segue uma mão só, de propósito, para ser leve o bastante para rodar no celular durante um show.

## Microfone (AUD)

<figure><img src="/work/rc-surface/inline/aud.jpg" alt="A página AUD: a linha do tempo da análise à esquerda e os doze cartões de detectores à direita" width="1600" height="739" loading="lazy" /></figure>

A página AUD escuta o microfone do celular, ou, no computador, qualquer entrada que o navegador enxergue, como uma interface de áudio ou um loopback, e analisa o sinal em tempo real no navegador. A captura pede ao navegador para desligar o cancelamento de eco, a supressão de ruído e o ganho automático, para que o processamento de voz do celular não mude o sinal.

Da análise saem doze detectores, cada um um valor de 0 a 1 que pode ser mapeado como qualquer controle, em quatro famílias: **ataques** (transientes, um detector de bumbo em 35–100 Hz e um de caixa em 1,5–8 kHz), **timbre** (brilho, centroide espectral e rolloff), **textura** (fluxo espectral, planicidade e espalhamento) e **bandas** (loudness de graves, médios e agudos, com ponderação K). Um medidor de loudness com ponderação ITU-R BS.1770 mostra o loudness momentâneo, de curto prazo e integrado. Só números vão para o Live, nunca o áudio. Uma palma, uma voz ou um instrumento acústico na sala podem então mexer num filtro, abrir um send ou disparar um clip.

A extensão em si não consegue ouvir uma faixa do Live, porque o SDK de Extensions não dá acesso ao áudio. Para isso, o RC Surface vem com um dispositivo de Max for Live, o **RC Audio Sender**, que fica numa faixa de áudio, acompanha a altura do que ouve com o `fzero~` do Max e manda como notas MIDI para outra faixa.

## Gravação (REC)

<figure><img src="/work/rc-surface/inline/rec.jpg" alt="A página REC na vista Record: REC e STOP, pre-roll, passadas, início e fim, a régua de marcadores e uma linha por faixa do Live com ARM, SOLO, MUTE e volume" width="1280" height="592" loading="lazy" /></figure>

A página REC é uma estação de gravação para o músico que grava a si mesmo, longe do computador. Ela lista as faixas do Live na ordem do Set, cada uma com **ARM**, **SOLO**, **MUTE** e fader de volume próprios; os grupos abrem no celular sem mudar nada no Live. O **ARM ALL** arma todas as faixas de uma vez, e **ARM MULTI** ou **ARM EXCLUSIVE** decidem se armar uma faixa desarma as outras.

Uma barra de captura serve a três vistas. A **Record** prepara o take: pre-roll de 1, 2 ou 4 compassos, número de passadas (1, 2, 3 ou sem fim), início e fim tirados dos marcadores do Set, e o metrônomo. A **Arrangement** mostra os marcadores e os clips numa linha do tempo, com os takes de cada lane, e a **Clip** grava na Session. A segurança vem primeiro: a página nunca cria faixa nem marcador, abrir a página ou trocar de vista nunca arma nada nem dá play, e armar fica bloqueado com o transporte rodando, porque no Live isso começaria a gravar na hora. A REC lê o transporte pelo AbletonOSC.

A parte de rede foi feita para o palco. A aba Network escolhe o endereço que o celular alcança, reconhece o hotspot de um celular (iPhone ou Android) e lista cada endereço com o seu QR code, então um show pode rodar no hotspot do próprio celular. O computador cria o próprio certificado local, que o celular instala uma vez por um QR code. A versão 2.1.1 roda no Live 12.4.5 Suite ou mais novo com Extensions; REC, sync, Launch Clip e Jump to Cue precisam do AbletonOSC. A licença é de código-fonte disponível, PolyForm Noncommercial 1.0.0.

## RC Surface para LUNA

Desde dezembro de 2026 a superfície também roda dentro do LUNA, a DAW da Universal Audio, como Add On: o RC Surface for LUNA 1.0. Ele controla a sessão do LUNA pelo celular, sem aplicativo à parte, e o celular se conecta por WebRTC na mesma rede. Precisa do LUNA 3.1.3 ou mais novo, e do 3.1.4 ou mais novo para o acesso aos fones. Custa US$ 19,90 no Gumroad, uma chave por computador, e o teste grátis dura 30 dias. O envio de relatórios de falha é opcional e vem desligado.
