---
role: "Autor"
country: "Palmas, Tocantins, Brasil"
type: "Extensão para Ableton Live"
production: "1.4 · Código-fonte disponível · PolyForm Noncommercial 1.0.0"
links:
  - url: "https://ntworm.github.io/rc-setlist/"
    label: "Página do projeto"
  - url: "https://github.com/ntworm/rc-setlist/releases/latest"
    label: "Versão mais recente"
---

## RC Setlist

Uma extensão para o <a class="entity-link" href="https://www.ableton.com" target="_blank" rel="noopener noreferrer">Ableton Live</a>, com código-fonte disponível, que transforma os locators do Arrangement no setlist do show. Ela lê os marcadores nomeados do projeto, monta um setlist ordenado e o publica na rede local em duas telas web: <code>/setlist</code> para o operador (próxima música, letra atual, andamento, click, trava do transporte) e <code>/performance</code> para o palco (os próximos versos em fonte grande e um QR code para os celulares na mesma rede). As letras vêm de arquivos <code>.lrc</code> sincronizados.

Sem nuvem, sem conta, sem telemetria: tudo fica na rede local, então um show pode rodar no roteador da casa de show ou no hotspot de um celular.

## Dois computadores

Um segundo computador pode seguir o primeiro. Cada computador escolhe o próprio papel, Master ou Slave, e o master pareia um slave com um clique. O celular de controle fala com o master e com cada slave diretamente, então, se o master cair no meio do show, o Stop e o Play continuam chegando aos slaves.

## Aplicativo standalone

Já saiu, com [página própria](/pt-br/work/rc-setlist-app) e teste grátis de 10 dias: um aplicativo standalone que roda o show fora do host de extensões do Live, com o show, os setlists, os ajustes e a rede numa só janela, e a tela de palco nos celulares pelo QR code. Ele começa pelo Live; outras DAWs vêm depois.

## Situação

- **Versão**: 1.4, para Live 12.4.5+ Suite com Extensions
- **Plataformas**: Windows validado; macOS experimental
- **Licença**: código-fonte disponível, PolyForm Noncommercial 1.0.0
