# 📅 Calendário do Jojo

Um calendário com **tudo mesmo**: feriados nacionais e de estados, pontos facultativos, férias da escola, datas comemorativas, dias nerds e gamer (Pokémon, Mario, Star Wars, Minecraft, Roblox…), lançamentos de filmes, séries e jogos, Copa do Mundo, Olimpíadas, eleições, história (Dia do Fico, Copas do Brasil, 7 a 1, pandemia de COVID-19 em todos os dias de 2020 até 2023), dias de comida, bichos e profissões, lua cheia e nova, Ano Novo Chinês, estações do ano, sexta-feira 13 e seus próprios eventos. São mais de 350 eventos por ano, com feriados de todos os estados, dias de ponte e uma lista de feriadões (botão 🎉 Feriados).

## Como usar

- **Setas ◀ ▶** (ou as setas do teclado) mudam o mês. "Ver ano" mostra os 12 meses de uma vez.
- **Clique num dia** pra ver todos os eventos daquele dia (um dia pode ter vários, tipo 12 de outubro: Nossa Senhora Aparecida + Dia das Crianças).
- **Clique num evento** pra abrir a ficha dele: contagem regressiva, explicação, botão 🎊 Festa (confete!), favoritar, mandar pro Google Agenda e compartilhar.
- **Filtros coloridos** ligam e desligam cada tipo de evento.
- **Busca** procura qualquer evento pelo nome.
- **➕ Criar meu evento**: aniversários e o que quiser, com emoji, repetindo todo ano ou não. Fica salvo no navegador.
- **🔗 Link de evento**: um link `.../calendario-do-jojo/#evento=<código>` pergunta se pode colocar o evento no seu calendário e salva (não repete se já tiver).
- **⚙️ Datas da minha escola**: ajusta volta às aulas, férias de julho e último dia de aula.
- **📲 Instalar**: vira um app na tela inicial (Android, iPhone e computador) e funciona sem internet.
- **🌦️ Tempo**: mostra a temperatura agora em graus Celsius, máxima e mínima, chance de chuva e se vai chover, no topo, nos próximos 16 dias do calendário e no painel do dia. Clique pra ver a previsão completa e trocar a cidade (procura pelo nome ou usa a localização do aparelho). A previsão vem do [Open-Meteo](https://open-meteo.com), grátis e sem cadastro; a cidade padrão é São Paulo.
- **🎮 Diversão**: quiz "em que mês é?" com recorde, sorteio de brincadeiras (só de dentro de casa quando vai chover), dia surpresa e confete. No painel dá pra marcar como foi o dia com uma carinha, que aparece no calendário. Em dias especiais (Natal, aniversário do Jojo, Halloween, Páscoa…) caem emojis no topo, e clicar no ícone dá um oi.
- **🏅 Conquistas e mais diversão**: 28 medalhas pra desbloquear, 🔥 sequência de dias seguidos abrindo o calendário, 🥚 um ovo secreto escondido num dia de cada mês (clique nos dias pra achar), 🃏 jogo da memória com os emojis do mês e 📊 o ano e o Jojo em números (dias vividos, idade, quanto falta pro aniversário e pro fim do ano).
- **🎯 Missões do dia**: checklist de rotina (escovar os dentes, arrumar a cama, lição, leitura, água e brincar). Completou tudo, ganha uma ⭐ no dia do calendário.
- **💡 Curiosidade do dia**: um fato divertido diferente a cada dia, no painel.
- **🐣 Bichinho virtual**: dê comida, brinque e dê banho; ele evolui de ovo até dragão 🐉. Dá pra mudar o nome.
- **⭕ Jogo da velha, 🔤 forca e ✊ pedra, papel, tesoura** contra o computador, com sons (dá pra desligar no 🎮 Diversão).
- **🔔 Avisos**: pede permissão e avisa quando chega o dia de um evento (feriados, férias, filmes, esporte, seus eventos e favoritos, ou tudo). No Chrome do Android o app checa sozinho de vez em quando, mesmo fechado; no iPhone e no computador o aviso aparece quando você abre o app.

## Como funciona

É um `index.html` com `sw.js` (service worker pra funcionar offline e mandar os avisos), `manifest.webmanifest` e os ícones, sem dependências. A página manda pro service worker uma agenda com os próximos 120 dias que têm evento; ele guarda no cache e, quando o dia chega, mostra a notificação. Páscoa, Carnaval, Corpus Christi, Dia das Mães, Dia dos Pais, Black Friday e Dia do Programador são calculados pra qualquer ano. Lua cheia e estações do ano são aproximadas. As datas fixas ficam na lista `FIXOS`, os eventos de um ano só (Copa, Olimpíadas, eleições, marcos da COVID) na lista `ESPECIAIS` e os lançamentos de filmes, séries e jogos na lista `FILMES`, no começo do script.
