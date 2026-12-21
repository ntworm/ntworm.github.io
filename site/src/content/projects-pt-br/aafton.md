---
role: "Autor"
country: "Palmas, Tocantins, Brasil"
type: "Conversor de sessões (aplicativo para Windows e macOS)"
production: "1.0 · US$ 19,90 no Gumroad"
links:
  - url: "https://gabworm.gumroad.com/l/imubtk"
    label: "Comprar no Gumroad"
  - url: "https://gabworm.gumroad.com/l/mzpwjg"
    label: "Teste grátis de 10 dias"
---

## AAFton

Um conversor para sessões de pós-produção de som. Ele abre no <a class="entity-link" href="https://www.ableton.com" target="_blank" rel="noopener noreferrer">Ableton Live</a> 12 sessões AAF vindas do DaVinci Resolve, do Premiere Pro, do Media Composer e do Pro Tools, para que a montagem seja trabalhada no Live e devolvida em AAF para a mixagem.

## Por que construí

Passei anos no som de cinema e de séries: editando as camadas de ambiente de uma série de TV em Lisboa, dirigindo o som de curtas, finalizando longas aqui no Tocantins. O Ableton Live é onde eu componho, desenho sons e penso uma cena. A imagem, porém, sempre chega como um AAF feito para o Pro Tools. Em todo trabalho eu tinha a mesma escolha: remontar a sessão do montador à mão no Live, clip por clip, ou deixar o Live fora do filme.

O AAFton é a ponte que me faltava. A sessão do montador abre no Live do jeito que foi cortada, com os pares estéreo juntos, os fades no lugar, a mídia encontrada e o vídeo de referência alinhado ao timecode da sessão. Quando o trabalho termina, o set volta para a sala de mixagem como um AAF que ninguém precisa consertar. O som direto do gravador de campo também entra, organizado por diária.

## O que ele faz

- **AAF para o Live**: transforma um AAF num set do Live 12, com cada clip no sample certo
- **Live para AAF**: devolve o set do Live em AAF para o montador e para a mixagem
- **Collect**: copia para uma pasta só a mídia que a sessão usa
- **Som direto**: coloca os arquivos do gravador da filmagem sob os clips do montador
- **Reconform**: leva um set do Live para um novo corte da imagem
- **Verify**: compara o início e o fim de cada clip de áudio na origem e no set do Live e escreve um relatório

## Feito para dar confiança

Um conversor que desloca uma sessão em poucos samples é pior que nenhum: a fala escorrega da boca e ninguém percebe até a mixagem. Por isso o AAFton confere o próprio trabalho com o Verify, e quando algo da sessão não pode ser levado com exatidão, ele para e diz o quê, em vez de entregar um set que parece certo e não está.

Quatro sessões reais do Pro Tools e uma do Premiere Pro foram ao Live e voltaram, conferidas arquivo por arquivo: cada clip comparado caiu com zero sample de desvio. O drop-frame de 29,97 é contado com exatidão, sem os 3,6 segundos por hora que um atalho comum desliza.

## Situação

- **Versão**: 1.0
- **Roda em**: Windows 10 ou 11 (64 bits) e macOS em Apple Silicon ou Intel, com Ableton Live 12
- **Licença**: US$ 19,90 por computador, pagamento único, no Gumroad; o teste grátis é o produto completo por 10 dias
