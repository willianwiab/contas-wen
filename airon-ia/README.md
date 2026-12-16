# Airon IA

Uma inteligência artificial de verdade que roda **dentro do aparelho** e funciona **sem internet**. Ela não tem respostas prontas: o cérebro (um modelo de linguagem) escreve cada resposta na hora.

**Abrir:** https://willianwiab.github.io/contas-wen/airon-ia/

O número da versão do app aparece embaixo do menu e em **Ajustes → Sobre**. Ele fica escrito em `index.html` (`#versaoApp`) e deve subir a cada atualização publicada.

## Como usar

1. Abra o site e responda o teste do começo (nome, idade, o que quer fazer).
2. Escolha a versão. A mais forte que o aparelho aguenta já vem marcada.
3. Aperte **Baixar e ligar**. É só desta vez: o cérebro fica guardado no aparelho.
4. Pronto. Dali em diante a Airon abre e responde sem internet.

O botão **Baixar Airon** instala a Airon como aplicativo, com ícone no aparelho e janela própria.

Precisa de um navegador com WebGPU: Chrome ou Edge atualizado (computador ou Android) ou Safari novo (iPhone e iPad).

## Versões

| Versão | Cérebro | Download | Para quem |
|---|---|---|---|
| Airon Pro | Qwen3 1.7B | 1 GB | celular e computador simples |
| Airon Pro+ | Qwen3 4B | 2,3 GB | computador |
| Airon Max | Qwen3 8B | 4,6 GB | placa de vídeo com 6 GB ou mais |
| Airon Vision | Phi-3.5 Vision | 2,8 GB | enxergar imagens (computador forte) |

Todas são de graça. Dá para trocar em **Ajustes → Versão**. A recomendada já vem marcada: Pro no celular, Pro+ no computador. O Max nunca vem marcado sozinho, porque o navegador não informa quanta memória de vídeo o aparelho tem.

## Módulos

- **Chat inteligente:** conversa, responde e explica. Modos Ajudar, Pensar, Criar, Estudar e Resumir. Aceita arquivo, foto e voz.
- **Programador IA:** cria código do zero ou corrige o código colado.
- **Airon Web:** cria um site e mostra ele funcionando. Dá para pedir mudanças e baixar.
- **Airon App:** monta o plano de um aplicativo (telas, funções, passos).
- **Airon Segurança:** lê um código suspeito sem executar e diz o que ele faz.
- **Airon Arquivos:** lê PDF, Word (.docx), texto, .csv e código, e resume ou responde perguntas.
- **Airon Vision:** analisa imagens (usa o cérebro Airon Vision).
- **Airon Live:** conversa por voz, ouvindo e respondendo em voz alta.
- **Airon Tradutor:** traduz entre 9 idiomas, com voz.
- **Airon Pesquisa:** com internet, procura na Wikipédia, lê os artigos e cita as fontes. Sem internet, pesquisa só com o que o cérebro sabe e avisa que não tem fontes.

## Memória

- **Memória sobre você, por tópicos:** a IA guarda sozinha o que for contado e escolhe o tópico (Bichos, Jogos, Família…). A tela mostra a lista de tópicos, com um resumo e a data; tocando em um, aparecem as lembranças dele. A pessoa vê, adiciona e apaga. Cabem 120 lembranças; em cada resposta vão para o cérebro as que combinam com a pergunta e as mais novas.
- **Memória privada da IA:** anotações que a IA escreve só para ela, para conversar melhor. A tela não mostra o conteúdo, mas mostra quantas são e deixa apagar tudo. Não é um cofre: fica no aparelho sem senha, e quem souber usar as ferramentas do navegador consegue achar.
- **Conversas antigas:** ao começar uma conversa nova, a anterior fica guardada (até 30) e dá para abrir de novo.
- **Reações:** a IA reage a cada mensagem com um emoji. No modo trabalho ela não reage e não usa emojis.

Tudo fica guardado **só no aparelho** (localStorage). Nada é enviado para fora. A única exceção é a Airon Pesquisa, que com internet manda a pergunta para a Wikipédia.

## O que precisa de internet

- Baixar o cérebro, na primeira vez de cada versão.
- A Airon Pesquisa com fontes.
- Ouvir a voz da pessoa, na maioria dos navegadores (os mais novos já ouvem sem internet). Falar em voz alta funciona sem internet quando o aparelho tem voz instalada.

## Velocidade

- A versão é o que mais pesa: o Airon Pro responde mais rápido que o Pro+, e o Pro+ mais rápido que o Max.
- Toda vez que a página abre, o cérebro é carregado na placa de vídeo. Isso leva de alguns segundos a mais de meio minuto. Dá para escrever enquanto isso: a mensagem vai quando ela estiver pronta.
- Dá para conversar com a versão atual enquanto outra versão baixa. Se a nova não conseguir ligar, a Airon volta sozinha para a anterior.
- Em **Ajustes → Versão** aparece a velocidade da última resposta.
- Se a placa de vídeo ficar sem memória e soltar o cérebro (erro "Object has already been disposed"), a Airon religa sozinha e tenta responder de novo. Se travar outra vez numa versão pesada, ela oferece trocar para o Airon Pro.

## Limites

- Os cérebros são pequenos perto das IAs da internet: erram contas e inventam fatos às vezes. O Pro erra mais que o Pro+ e o Max.
- A Airon Segurança ajuda a entender um código, mas não substitui antivírus nem especialista.
- A cabeça do cérebro é curta (4 mil pedacinhos de texto): conversas e arquivos muito longos são lidos em partes. O Airon Arquivos lê no máximo 60 páginas de PDF e 32 mil letras por documento, e avisa quando corta.

## Por dentro

- `index.html`: a tela. `app.js`: os botões e os módulos. `instrucoes.js`: o que é dito ao cérebro e como a resposta é arrumada.
- O cérebro roda na placa de vídeo pelo [WebLLM](https://github.com/mlc-ai/web-llm) 0.2.84 (`web-llm-0.2.84.js`, licença Apache 2.0). Os modelos vêm do Hugging Face (`mlc-ai`).
- PDFs são lidos pelo [PDF.js](https://mozilla.github.io/pdf.js/) 4.10 (`pdf.min.mjs`, licença Apache 2.0).
- O cérebro e os arquivos do app ficam no **IndexedDB**, não no cache comum. Motivo: os outros apps deste site limpam o cache comum inteiro quando atualizam, e isso apagaria a Airon.
