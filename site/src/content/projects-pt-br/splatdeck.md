---
role: "Autor"
country: "Palmas, Tocantins, Brasil"
type: "App de navegador para Gaussian splats"
links:
  - url: "https://github.com/ntworm/splatdeck"
    label: "GitHub"
---

## SplatDeck

O SplatDeck abre capturas em Gaussian splatting no navegador, move uma câmera por dentro delas e põe luz, névoa, linhas, expansão e glitch nos pontos delas. Dá para tocar pelo painel, por um toque na imagem ou por MIDI, e a imagem sai como foto PNG ou vídeo WebM. Não precisa instalar nada nem criar conta: o <a class="entity-link" href="https://ntworm.github.io/splatdeck/app/?lang=pt" target="_blank" rel="noopener noreferrer">app</a> vem com três capturas e abre outras em `.ply`, `.spz`, `.splat`, `.ksplat` e `.sog`. O arquivo fica no computador, porque o app não tem servidor.

O desenho é feito com o <a class="entity-link" href="https://sparkjs.dev" target="_blank" rel="noopener noreferrer">Spark</a> sobre o three.js, e os efeitos mudam os próprios pontos da captura: a cor, o brilho e a posição. As imagens desta página são o app rodando em *Carro*, uma captura que fiz de um carro abandonado.

<figure><video poster="/work/splatdeck/splatdeck.jpg" controls playsinline preload="none" width="1920" height="1080" aria-label="Showreel do SplatDeck: um carro e duas pessoas capturados em 3D, com luz, névoa e glitch" style="display:block;width:100%;height:auto"><source src="https://ntworm.github.io/splatdeck/assets/showreel-4k.mp4" type='video/mp4; codecs="av01.0.13M.10"' media="(min-width: 900px)"><source src="/work/splatdeck/splatdeck.mp4" type="video/mp4"></video></figure>

## Zonas

Uma captura é uma nuvem de milhões de pontos sem objeto nenhum dentro. O app divide essa nuvem em três zonas em volta de um ponto: centro, entorno e fundo. Um toque na imagem muda o ponto e dois faders dão o tamanho das zonas, então os mesmos efeitos servem para qualquer captura. Cada efeito diz em quais zonas age, e um tempo define quanto ele leva para aparecer ou sumir.

<figure><img src="/work/splatdeck/inline/zones-pt.jpg" alt="A aba Efeitos do SplatDeck com as guias das zonas em volta de um carro abandonado e os faders que dão o tamanho delas" width="1600" height="900" loading="lazy" /></figure>

## Luz

A luz tem três formas, ponto, feixe e anel, e fica numa das zonas. Dá para somar quatro focos, cada um posto na imagem e se movendo na batida da música. A luz da própria captura tem um fader, então o lugar pode escurecer antes de as lâmpadas entrarem.

<figure><img src="/work/splatdeck/inline/light-pt.jpg" alt="A aba Luz: um feixe laranja ilumina o carro e as folhas em volta, com o resto da mata no escuro" width="1600" height="900" loading="lazy" /></figure>

## Névoa

A névoa é uma nuvem de pontos dentro da captura, então passa por trás e pela frente do que está lá. Ela fica num ponto fixo, cobre uma zona inteira ou anda dentro dela.

<figure><img src="/work/splatdeck/inline/fog-pt.jpg" alt="Uma nuvem de névoa azul atrás do carro, na mata escura da captura" width="1600" height="900" loading="lazy" /></figure>

## Linhas e expansão

As linhas de transformação cruzam a captura e a desfazem em poeira por onde passam, com direção, velocidade, ondulação, grão e caos em faders. A expansão do mundo se espalha do centro pela captura.

<figure><img src="/work/splatdeck/inline/lines-pt.jpg" alt="Linhas de transformação cruzando o chão na frente do carro, que vira poeira por onde elas passam" width="1600" height="900" loading="lazy" /></figure>

## Glitch

O glitch tem três tipos: um desloca pedaços da captura, outro faz os pedaços aparecerem em outro lugar, e o terceiro desliza os blocos dentro deles. Dá para marcar um objeto na imagem, e então o glitch quebra o objeto inteiro.

<figure><img src="/work/splatdeck/inline/glitch-pt.jpg" alt="O glitch puxando faixas da mata e do chão pela imagem" width="1600" height="900" loading="lazy" /></figure>

## Câmera, cenas e MIDI

A câmera segue movimentos montados por quem usa, uma órbita, uma linha ou um percurso por pontos, com duração em compassos ou segundos, ou um dos sete estilos que se movem sozinhos. Um Set guarda até 32 cenas, e uma timeline automatiza até 16 controles. Pela timeline, o app desenha e grava quadro a quadro, até 3840 × 2160 a 60 quadros por segundo, com um arquivo de áudio, se houver.

O <a class="entity-link" href="https://www.ableton.com" target="_blank" rel="noopener noreferrer">Ableton Live</a> toca o app por uma porta MIDI virtual, sem plugin, e com o MIDI clock ligado a câmera e os focos seguem os compassos e as batidas da música. Controladores físicos também funcionam: aperte `M`, clique num controle e mexa num botão.

Roda no Edge ou no Chrome, num computador com placa de vídeo, e a tela se ajusta ao celular. É grátis para uso não comercial, na licença PolyForm Noncommercial 1.0.0. O <a class="entity-link" href="https://github.com/ntworm/splatdeck" target="_blank" rel="noopener noreferrer">repositório público</a> tem a página e o app compilado; o código-fonte é fechado.
