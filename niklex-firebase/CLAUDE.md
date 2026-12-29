# NikleX

Jogo de obby 3D em português, feito com Three.js r128. Não tem etapa de build: é HTML, CSS e JavaScript puro.
Responda sempre em português. Quem manda no jogo é uma criança: explique de um jeito simples.

## Como rodar

```
python3 -m http.server 8000
```

Abra http://localhost:8000. Precisa de internet, porque o Three.js e as fontes vêm de CDN.

## Arquivos

- `index.html`: o jogo inteiro (telas, estilos, fases, física, chefões, loja, som)
- `tex.js`: texturas dos mundos (`TEX`) e folha do herói (`HEROI`)
- `tex2.js`: mais texturas (`TEX`) e o céu (`CEU`)
- `tex3.js`: placas (`PLACA`), logo (`LOGO2`) e o moço do lugar secreto (`MOCO`)
- `tex4.js`: folha dos bichinhos (`BICHO`)
- `tex5.js`: Mundo dos Doces (`DOCE`)
- `tex6.js`: Parque Maluco (`PARQUE`)
- `tex7.js`: Aventura e chefões (`AVENT`)
- `tex8.js`: Mundo Terror (`TERROR`)

As imagens estão em base64 dentro dos arquivos `tex*.js`. Não leia esses arquivos inteiros: são enormes.

## Como as fases funcionam

- Todos os mundos ficam no mesmo mapa, um depois do outro, no eixo Z negativo. A lista é `W`.
- Índices de `W`: 0 Nuvens, 1 Doces, 2 obby sem nome 16273, 3 Parque, 4 Aventura, 5 Sala do criador, 6 Sala de teste, 7 Terror.
- `check(vão, y, dica)` cria um checkpoint, que é o começo de uma fase.
- `add(vão, comprimento, {x, y, w, t, ...})` cria um bloco logo depois do anterior.
- Opções do bloco: `mv` (anda), `fall` (cai), `tramp` (trampolim), `ice` (gelo), `belt` (esteira), `climb` (escalar), `glass` (vidro), `orb` (gira), `secret` (não conta no caminho).
- `t` é o nome da textura em `TX`. `lava(...)` cria lava ou laser. `star(x, y, z)` cria estrela.
- `arena(nome, tipo, bloco, [portão])` cria um chefão. Tipos: `robo`, `rei`, `nuvem`, `abobora`.
- A variável `wb` diz qual mundo está sendo construído.

## Física

- `step(dt)` roda 120 vezes por segundo. `P` é o jogador.
- Velocidade 7, pulo 12, gravidade 30. Pulo simples: até uns 5,5 de distância e 2,4 de altura. Pulo duplo: até uns 9 de distância e 4,4 de altura.
- No modo 2 jogadores, `swap()` troca o estado do jogador 1 com o do jogador 2.

## Cuidados

- O código roda de cima para baixo. Usar um `const` ou `let` antes da linha dele trava o jogo em "Carregando".
- Depois de mudar uma fase, teste se dá para chegar ao troféu.
- O progresso fica no `localStorage`. Não mude os nomes das chaves (`obby-*`, `pf-*`, `niklex-*`), senão os jogadores perdem moedas e roupas.
- `window.claude` (multiplayer em aparelhos diferentes e perfil na nuvem) existe quando o jogo está publicado como artefato no Claude. Fora dele, `firebase-ponte.js` cria um `window.claude` falso que usa o Firebase, se `firebase-config.js` estiver preenchido. Sem config, o jogo funciona sem essas duas coisas.

## Firebase

- `firebase-config.js`: os valores do projeto Firebase (começa vazio).
- `firebase-ponte.js`: entrega `use('user')` (login anônimo), `use('db')` (Firestore, caminho `data/users/<uid>/<perfil>`) e `use('room')` (Realtime Database, caminho `sala/<uid>_<aba>`).
- `firestore.rules` e `database.rules.json`: cada jogador só mexe nos próprios dados. Se mudar o formato do perfil ou da presença, mude as regras também.
- `firebase.json`: hospedagem e regras. Subir tudo: `firebase deploy`.
- Para testar sem projeto de verdade, use os emuladores (`firebase emulators:start --project demo-niklex`). O banco do emulador se chama `demo-niklex-default-rtdb`.
- O guia para o adulto está em `COMO-COLOCAR-NO-AR.md`.
- Perfis usam só apelido inventado. Não peça nome, idade, e-mail, senha ou foto.
