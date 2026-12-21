---
role: "Autor"
country: "Palmas, Tocantins, Brasil"
type: "Alinhamento de fase para gravações com vários microfones"
production: "1.0 · Testes grátis no Gumroad"
links:
  - url: "https://gabworm.gumroad.com/l/phaseslip-live-trial"
    label: "Teste para Ableton Live (10 dias)"
  - url: "https://gabworm.gumroad.com/l/phaseslip-standalone-trial"
    label: "Teste do standalone (10 dias)"
  - url: "https://gabworm.gumroad.com/l/phaseslip-luna-trial"
    label: "Teste para LUNA (20 dias)"
  - url: "https://github.com/ntworm/phaseslip-luna"
    label: "GitHub (Add On do LUNA)"
---

## PhaseSlip

Uma ferramenta que alinha a fase de clips gravados por mais de um microfone ao mesmo tempo, como o boom e a lapela na mesma fala, para que a voz continue cheia quando os dois tocam juntos. Ela trabalha nos próprios clips, dentro da sessão. Ela sai como extensão para o <a class="entity-link" href="https://www.ableton.com" target="_blank" rel="noopener noreferrer">Ableton Live</a> 12, como Add On para o LUNA e como aplicativo standalone, cada um com teste grátis; um plugin para programas com ARA 2 está a caminho.

## Por que construí

Em todo filme e série em que trabalhei, o diálogo chega em pelo menos dois microfones: o boom sobre o ator e a lapela no peito. Os dois nunca estão à mesma distância, e essa distância muda de um plano para o outro. Tocados juntos sem cuidado, eles se anulam em alguns pontos, e a voz fica fina e oca. A correção é deslizar cada clip alguns samples, no ouvido e no olho, um clip de cada vez. Isso come horas de uma edição, e o Live não tinha ferramenta para isso.

A PhaseSlip faz a medição e deixa a decisão para o ouvido. Ela compara cada clip com uma referência, acha o deslocamento e desliza só aquele clip; quando a distância muda no meio da tomada, corta o clip onde muda. Os arquivos de áudio originais nunca são tocados, e tudo roda no computador, sem conta e sem nuvem.

## Como funciona

No Live, selecione um trecho, clique com o botão direito nas faixas e escolha *PhaseSlip: Align phase*. Um painel abre com todas as faixas e começa a medir sozinho. Você ouve o original contra a versão alinhada, revisa um a um os clips em que ela tem dúvida, ajusta à mão onde discordar e aplica. Quando o motor tem dúvida, ele diz em palavras simples, por exemplo que duas leituras cabem e vale ouvir as duas. O mesmo painel abre em todas as versões.

Ela serve além do diálogo: dois microfones num amplificador de guitarra, uma bateria com dois microfones, um par estéreo que precisa se mover junto. Ela sempre confere o grave, para que nenhuma correção tire o grave da mixagem, e toda aplicação se desfaz com o desfazer do próprio programa.

## O motor

O motor de medição também foi escrito em C++, para o plugin. Nos 1.200 pares de gravações do corpus de teste ele dá o mesmo resultado do motor original, 2,4 vezes mais rápido.

## Situação

- **Disponível agora**: a extensão para Ableton Live 12 (Windows, teste de 10 dias), o aplicativo standalone (Windows, teste de 10 dias) e o Add On do LUNA (teste de 20 dias, também no UA Universe)
- **macOS**: as versões do Live e do standalone para Apple Silicon e Intel estão em teste
- **Em desenvolvimento**: um plugin ARA 2 em VST3 e AU
- **Licença**: cada versão tem a sua chave e o seu teste, um por computador; tudo roda no computador, e a única conexão é a verificação da licença
