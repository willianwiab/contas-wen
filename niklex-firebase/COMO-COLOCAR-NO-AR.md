# Como colocar o NikleX no ar com o Firebase

Este guia é para **um adulto** fazer junto com o Jojo. O Firebase precisa de uma conta Google de maior de idade.
Leva uns 20 minutos. O plano grátis do Firebase (Spark) basta.

## O que o Firebase faz no NikleX

- **Site**: o jogo fica num endereço como `https://nome-do-projeto.web.app`.
- **Multiplayer**: quem abre o jogo ao mesmo tempo vê os outros jogadores e pode apostar corrida.
- **Perfil na nuvem**: o progresso do perfil (moedas, roupas, recordes) fica guardado também no Firebase.

O jogo entra com **login anônimo**: não pede nome, e-mail, senha nem foto. Só o apelido inventado aparece para os outros.

## 1. Criar o projeto

1. Entre em https://console.firebase.google.com com a conta Google do adulto.
2. Clique em **Criar um projeto**, escolha um nome (por exemplo `niklex`). O Google Analytics pode ficar desligado.

## 2. Ligar as três peças no console

1. **Authentication** > **Vamos começar** > aba **Método de login** > **Anônimo** > ativar > Salvar.
2. **Firestore Database** > **Criar banco de dados** > modo **produção** > local `southamerica-east1 (São Paulo)`.
3. **Realtime Database** > **Criar banco de dados** > local mais perto > modo **bloqueado**.

As regras de segurança de verdade vão subir no passo 4, junto com o site.

## 3. Copiar a configuração para o jogo

1. No console, clique na engrenagem > **Configurações do projeto**.
2. Em **Seus apps**, clique no ícone **</>** (Web), dê um apelido ao app e registre. Não precisa marcar Hosting aqui.
3. Copie os valores de `firebaseConfig` para o arquivo `firebase-config.js`, um por um.
4. Confira se `databaseURL` está preenchido. Se não estiver, copie o endereço que aparece no topo da página do **Realtime Database**.

Esses valores não são senha: todo site com Firebase mostra eles. Quem protege os dados são as regras.

## 4. Mandar o site para o ar

Precisa do Node.js instalado (https://nodejs.org). No terminal, dentro da pasta do jogo:

```bash
npm install -g firebase-tools
```

```bash
firebase login
```

```bash
firebase use --add
```

(escolha o projeto que você criou)

```bash
firebase deploy
```

No fim aparece o endereço do jogo (`Hosting URL`). Pronto!

Para atualizar o jogo depois de uma mudança, rode `firebase deploy` de novo.

## Bom saber

- **Limites do plano grátis**: até 100 pessoas conectadas no multiplayer ao mesmo tempo e 10 GB de dados por mês no Realtime Database. Para um jogo entre amigos sobra. Dá para ver o uso na aba **Uso e faturamento**.
- **Perfil na nuvem fica preso ao aparelho**: o login anônimo é do navegador. Se limpar os dados do navegador, o progresso volta da nuvem, mas em **outro aparelho** o perfil não aparece. Para levar o perfil para outro aparelho seria preciso criar um "código do perfil" (ainda não existe).
- **Todo mundo cai na mesma sala**: quem abrir o jogo vê os outros que estiverem jogando (o jogo mostra até 15).
- **No Claude o jogo continua funcionando igual**: a ponte do Firebase só liga quando o jogo está fora do Claude.
