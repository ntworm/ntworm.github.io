---
role: "Autor"
country: "Palmas, Tocantins, Brasil"
type: "Visuais em tempo real para Gaussian splats"
production: "Em desenvolvimento · repositório privado"
---

## INTER:AKT

Um painel de controle no navegador para capturas em Gaussian splat, feito para tocá-las ao vivo com a música. Ele carrega até dois splats de lugares reais, desenha com o <a class="entity-link" href="https://sparkjs.dev" target="_blank" rel="noopener noreferrer">Spark</a> sobre o three.js e põe luz, névoa, glitch e câmera em cima da captura. O <a class="entity-link" href="https://www.ableton.com" target="_blank" rel="noopener noreferrer">Ableton Live</a> comanda tudo: cada controle responde a um CC de MIDI que chega por uma porta virtual, então o mesmo clipe que automatiza as luzes pode mexer na imagem. Roda local, no Edge ou no Chrome, e nada é buscado na rede durante um show.

As imagens desta página são capturas de tela do app rodando na captura de *Luz & Breno*, feitas na minha máquina.

## Zonas

Uma captura é uma nuvem de milhões de pontos sem objeto nenhum dentro, então eu a corto por profundidade: FRENTE, MEIO e FUNDO. Cada efeito diz em quais das três ele age, e um tempo ao lado delas define quanto o efeito leva para aparecer ou sumir. Assim a névoa pode ficar no fundo da imagem e as linhas cruzar só a frente.

<figure><img src="/work/interakt/inline/zonas.jpg" alt="A aba Visual do INTER:AKT com as guias de zona desenhadas sobre a captura e a lista de efeitos de zona à direita" width="1600" height="900" loading="lazy" /></figure>

## Luzes

A luz também é feita de pontos: o efeito muda a cor e o brilho dos próprios splats da captura, então nada é desenhado por cima da imagem.

**Focos direcionais.** São quatro, e eu coloco cada um com um clique na imagem e aponto com outro clique. Cada foco tem altura, alcance, força, abertura e borda, e um conjunto de movimentos tirados da biblioteca de shows do LumiKit (vai e vem, oito, sobe e desce, onda, estrela, cruz, aleatório, livre). O movimento corre em batidas do andamento do Live, pode pulsar no tempo, e os quatro podem se perseguir. Dá para editar um por vez, em pares ou todos juntos.

<figure><img src="/work/interakt/inline/focos.jpg" alt="O painel dos quatro focos direcionais: movimentos, batidas por volta, perseguição e cor, com a luz caindo sobre a captura" width="1600" height="900" loading="lazy" /></figure>

**Sombras.** As pessoas da captura param a luz. O app assa uma sombra para cada posição de lâmpada a partir de uma grade da captura, então uma pessoa na frente de uma lâmpada faz sombra no que está atrás dela.

**Rig do show.** Para o show do Soprü, o painel desenha os onze equipamentos do rig real, lidos do DMX que o software de luz manda, com os moving heads pendurados nos seus motores. Os equipamentos seguem o mesmo DMX que vai para as luzes de verdade.

**G-LUZ.** Uma luz só, com três formas, ponto, feixe e anel, posta numa zona.

<figure><img src="/work/interakt/inline/g-luz.jpg" alt="Uma G-LUZ quente iluminando as duas pessoas da captura enquanto o resto fica no escuro" width="1220" height="852" loading="lazy" /></figure>

## Névoa

A névoa é uma nuvem de pontos própria, não uma camada sobre a tela, então um feixe de luz pode atravessá-la e aparecer como feixe. Ela tem três modos: ponto fixo, cobrindo a zona toda ou andando dentro dela. Pega a cor das lâmpadas que chegam nela e, quando o alvo muda, desliza até o lugar novo em vez de pular. Os pontos a menos de trinta centímetros da câmera se dissolvem, então a câmera nunca acaba dentro de um bolo de névoa.

<figure><img src="/work/interakt/inline/nevoa.jpg" alt="Uma nuvem de névoa azul pairando na mata da captura" width="1220" height="852" loading="lazy" /></figure>

## Glitch

Três tipos, escolhidos por um botão: DESLOCAR leva um pedaço da captura para o lugar errado e deixa lá, TELEPORTE o põe lá de uma vez, e CORROMPER mantém o pedaço no lugar e desliza os blocos dele para o lado, como um vídeo quebrado. Uma rajada é uma série de ações, e cada ação sorteia um grupo novo de pedaços. Um botão de caos define o intervalo entre as ações, a parte dos pedaços e o tamanho do salto. Dá para marcar objetos na captura, como uma pessoa, o tronco ou o carro, e então o glitch quebra o objeto inteiro em vez de cortar cubos.

Eu julguei o glitch numa página só dele, `?lab=glitch`, que mostra só o glitch num enquadramento fixo e dispara rajadas pelos mesmos CCs do show. O quadro desta seção vem dela.

<figure><img src="/work/interakt/inline/glitch.jpg" alt="O glitch DESLOCAR na captura: faixas da imagem deslocadas e esticadas para o lado, com as duas pessoas ainda legíveis" width="1220" height="782" loading="lazy" /></figure>

## Outros efeitos

- **Grid**: uma grade no chão na escala do próprio mundo, que entra e sai com fade em vez de ligar de uma vez.
- **Linhas de transformação**: de uma a oito linhas cruzam a captura numa direção definida, com borda colorida, ondulação, grão e poeira, e um botão de caos que entorta a ordem delas.
- **Expansão do mundo**: uma frente que se espalha pela captura com a borda macia, fica parada por um tempo definido e solta poeira.
- **Filtro de câmera**: um lens flare feito da difração de uma íris de sete lâminas, com núcleo queimado e fantasmas fracos da íris, mais aberração cromática. Três CCs controlam a força dele.

<figure><img src="/work/interakt/inline/grid.jpg" alt="A grade sobre o chão da captura" width="1220" height="852" loading="lazy" /></figure>

## Câmera

A câmera tem oito estilos ao vivo, com um olhar que vagueia, e não para quando chega um enquadramento novo. Por cima disso eu gravo movimentos: enquadro a captura na tela, salvo o ponto, e o app viaja entre os pontos em compassos do andamento do Live. O set do Soprü leva dezessete enquadramentos da captura. Um movimento pode ser testado sem o Ableton, com um botão que o roda em oito segundos.

<figure><img src="/work/interakt/inline/camera-1.jpg" alt="Um enquadramento do movimento de câmera, fechado nas duas pessoas" width="1220" height="852" loading="lazy" /></figure>

## Por dentro

- **Entrada**: Web MIDI vindo do Ableton por uma porta virtual (loopMIDI no Windows, IAC no macOS), o teclado do computador e um modo de aprender controle para botões físicos, com pickup para o fader não fazer o valor saltar.
- **Controle do show**: um set guarda o estado inteiro, pode ser exportado e reaberto, e um modo de proteção bloqueia troca de cena enquanto o show está armado. Blackout e bypass da modulação são uma tecla cada.
- **Andamento**: uma ponte pequena manda o relógio do Live para o software de luz por OS2L.

## Estado

- **Fase**: em desenvolvimento; o repositório é privado e não há versão pública
- **Roda em**: Windows, Edge ou Chrome com WebGL 2
- **Stack**: TypeScript, three.js, Spark, Web MIDI
