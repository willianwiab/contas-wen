/* Mais falas dos balões. "turmas" usa o nome da turma; "humor" segue a cara do balão;
   "duplas" são conversas entre duas turmas: [quem começa, quem responde, fala, resposta]. */
self.MAIS_FALAS = {
  turmas: {
    'Chefs': ['Quem deixou o balão no forno?', 'Hoje o prato é vento frito!', 'Provei a nuvem. Falta açúcar!', 'Mexe, mexe, mexe... queimou!', 'Receita secreta: um punhado de risada!', 'Quem lavou minha frigideira?', 'Macarrão voador saindo!', 'Meu bigode caiu na sopa!', 'Quebrei um ovo. Nasceu um pinto!', 'Tô fazendo bolo de pedra. Quer?'],
    'Vacas': ['Muuu, essa nuvem é minha prima!', 'Tenho quatro estômagos e zero pernas!', 'Muuu, quem apagou o pasto?', 'Hoje eu dou achocolatado!', 'Muuu, fui abduzida ontem!', 'Vaca de paraquedas chegando!', 'Muuu, fiz um queijo no susto!', 'Meu mugido tá rouco. Mééé! Ops!', 'Tô de dieta: só grama light!', 'Muuu, alguém viu o fazendeiro?'],
    'Tubarões': ['Nham! Perdi um dente. Tenho mais 299!', 'Cadê a música de suspense?', 'Eu só queria um abraço, todo mundo foge!', 'Nham! Mordi uma nuvem. Tem gosto de nada!', 'Troco um peixe por um picolé!', 'Eu nado, eu voo, eu sou demais!', 'Meu dentista fugiu!', 'Nham! Isso no céu é água?', 'Tubarão bebê é meu sobrinho!', 'Alguém tem fio dental de dois metros?'],
    'Cachorros': ['Au au! Quem falou PASSEAR?', 'Comi seu dever de casa. Tava bom!', 'Au! Meu rabo tá me seguindo!', 'Achei um pauzinho! Achei um pauzinho!', 'Eu não fiz xixi no tapete. Foi o gato!', 'Au au! O aspirador voltou!', 'Me chamaram de fofo. Concordo!', 'Au! Lati pra lua e ela não respondeu!', 'Cheirei tudo. Tudo aprovado!', 'Au au! Eu te amo e te conheci agora!'],
    'Gatos': ['Miau! Sentei no seu teclado: asdfgh!', 'Me chama que eu finjo que não ouvi.', 'Miau! São três da manhã. Hora de correr!', 'Esse sofá é meu. Aquele também.', 'Miau! O pepino tá aí?!', 'Empurrei um balão. Caiu. Gostei!', 'Trouxe um presente. Era um rato!', 'Miau! Carinho só até eu cansar. Cansei!', 'Eu sou líquido. Olha eu na xícara!', 'Miau! Meu prato tá meio vazio. Socorro!'],
    'Robôs': ['Bip! Sou 99 por cento metal e 1 por cento fofo!', 'Bip bop! Reiniciando a piada!', 'Bop! Erro 404: corpo não encontrado!', 'Bip! Alguém tem uma tomada?', 'Não sou robô. Clique nos semáforos!', 'Bop! Processando abraço... 12 por cento!', 'Bip bop! Meu primo é uma geladeira!', 'Bip! Enferrujei de tanto rir!', 'Bop! Atualização instalada: agora eu danço!', 'Bip bop! Dois mais dois é peixe!'],
    'Dinossauros': ['Raaaur quer dizer eu te amo em dinossauro!', 'Tentei fazer flexão. Desisti!', 'Raaaur! Quem pisou no meu ovo?', 'Meu primo virou galinha. Verdade!', 'Não consigo amarrar o tênis!', 'Raaaur! Eu sou do tempo da sua avó!', 'Acharam meu osso no museu!', 'Raaaur! Tô com dor de dente. São 60!', 'Selfie? Meu braço não chega!', 'Raaaur! Alguém coça minhas costas?'],
    'Ursos': ['Grrr! Já é inverno? Posso dormir?', 'Fiz piquenique com a cesta dos outros!', 'Grrr! Meu pijama é o meu pelo!', 'Sou de pelúcia? Aperta pra ver!', 'Peguei um salmão no ar!', 'Grrr! Mel no pão, mel no arroz, mel em tudo!', 'Ronquei e acordei a floresta!', 'Quem sentou na minha cadeira?', 'Grrr! Isso foi minha barriga roncando!', 'Danço rebolando na árvore!'],
    'Caveiras': ['Clac clac! Tô magrinha, né?', 'Bebi água e molhei o chão!', 'Fiz raio X. Fiquei igual!', 'Clac! Meu sorriso não sai nunca!', 'Piada de osso: essa foi dura!', 'Clac clac! Tô com a cabeça vazia!', 'Quem pegou minha canela?', 'Dormi mil anos e tô com sono!', 'Clac! Não tenho nariz e senti um pum!', 'Sou pirata nas horas vagas!'],
    'Galinhas': ['Có có! Quem roubou meu ovo?', 'Ovo frito? Que horror!', 'Cocoricó! Errei a hora. São duas da tarde!', 'Có! Meu primo é um dinossauro!', 'Tô chocada! Literalmente!', 'Có có! Hoje botei um ovo quadrado!', 'Minha pena caiu. Alguém tem cola?', 'Cocoricó no modo soneca!', 'Có! Ciscar é meu esporte!', 'Dormi no poleiro errado!'],
    'Cocôs': ['Sai da frente que eu sou o cocô voador! Se estourar, vai ter risada pra todo lado!', 'Ploft! Alguém abre a janela?', 'Sou marrom e sou charmoso!', 'Fugi pela descarga!', 'Ploft! Pisou, dá sorte!', 'Meu perfume se chama Eca!', 'Não sou sorvete de chocolate! NÃO LAMBE!', 'Ploft! Tomei banho e sumi um pouquinho!', 'O penico era minha casa!', 'As moscas são minhas fãs!', 'Ploft! Hoje eu tô mole!'],
    'Alienígenas': ['Zup zup! Seu cachorro é o presidente?', 'Lá em Marte não tem brigadeiro. Triste!', 'Zup! Tomei multa por voar rápido!', 'Achei que balão fosse nave!', 'Tenho três avós e sete pés em casa!', 'Zup zup! Tradução: cadê o banheiro?', 'Levei uma meia terráquea de lembrança!', 'Zup! O sol de vocês tá ligado demais!', 'Minha mãe mandou voltar antes do meteoro!', 'Zup zup! Gostei da Terra. Tem pipoca!'],
    'Macacos': ['Uh uh ah ah! Achei! Era só uma batata!', 'Eu penteio, tu penteias, ele tem piolho!', 'Uh uh! Cipó com wi-fi, por favor!', 'Troquei meu primo por duas bananas!', 'Sei fazer careta de costas!', 'Uh uh ah ah! Quem riu primeiro?', 'Banana frita, banana split, banana banana!', 'Pulei do galho e virei balão!', 'Uh uh! Não fui eu, foi o outro macaco!', 'Meu bumbum ficou em casa!'],
    'Polvos': ['Blub! Coço oito coisas ao mesmo tempo!', 'Pinto a unha e levo o dia todo!', 'Blub blub! Escrevi um livro. Tinta não falta!', 'Joguei par ou ímpar sozinho e perdi!', 'Tenho três corações e todos te amam!', 'Blub! Meu pé dormiu. Qual deles?', 'Dirijo, buzino e tomo suco!', 'Blub blub! Comprei quatro pares de meia!', 'Dancei e me embolei todo!', 'Blub! Grudei no teto de novo!'],
    'Corujas': ['Uhuuu! Tô acordada desde ontem!', 'Vi uma formiga piscar lá embaixo!', 'Uhuuu! A resposta é 42. Qual é a pergunta?', 'Girei demais e fiquei tonta!', 'Dou aula de matemática às três da manhã!', 'Uhuuu! Quem ronca aí?', 'Meus óculos? Nunca precisei!', 'Shhh! Isso aqui é uma biblioteca!', 'Uhuuu! Bom dia. Vou dormir!', 'Eu sei o final do filme. Quer saber?']
  },
  meus: ['Você que me fez! Que lindo!', 'Sou único no mundo todo!', 'Alguém me desenhou voando!', 'Cheguei na festa! Cadê o bolo?', 'Sou convidado especial!', 'Tira uma foto minha!', 'Que família maluca!', 'Fui enviado com carinho!', 'Me chamaram e eu vim!', 'Eu era uma imagem. Agora eu voo!'],
  humor: [
    [/brav/, ['Conta até dez... um, dois, DEZ!', 'Tô soltando fumaça pelo balão!', 'Quem pegou o último biscoito?!', 'Hoje eu não quero abraço! Tá, só um.', 'Grrr, meu wi-fi caiu!']],
    [/feliz|sorri/, ['Hoje tem festa!', 'Alguém me dá um high five!', 'Que dia mais gostoso de voar!', 'Tô rindo à toa!', 'Vamos todos cantar!']],
    [/trist|chor/, ['Perdi meu balão... ah, sou eu.', 'Acabou o recreio...', 'Meu sorvete derreteu todinho...', 'Deixa eu chorar só mais um pouquinho...', 'Vou ficar bem depois de um bolo...']],
    [/dorm/, ['Zzz... mais um capítulo...', 'Zzz... passa o travesseiro...', 'Zzz... carneirinho 38...', 'Zzz... não fui eu, mãe...', 'Zzz... sonhei com batata...']],
    [/rind/, ['Hahaha! De novo, de novo!', 'Tô rindo e nem sei por quê!', 'Hahaha, quase soltei um pum!', 'Para que eu vou murchar de rir!', 'Hihihi! Conta outra!']],
    [/explod/, ['Dever de matemática faz isso!', 'Descobri que formiga não dorme de touca!', 'Buuum! Tive uma ideia!', 'Minha cabeça tá arejada!', 'Quem tem uma vassoura?']],
    [/assust|nervos/, ['Tem uma agulha por aqui?!', 'Isso foi um trovão?', 'Tô suando e nem tenho corpo!', 'Alguém segura a minha mão! Ah, não tenho.', 'Eu ouvi um PLOC!']],
    [/pisc|língua/, ['Te peguei!', 'Lambi a nuvem!', 'Careta valendo!', 'Só entre nós dois, hein?', 'Psiu! Olha atrás de você!']],
    [/quiet|pens/, ['Se eu sou só cara, cadê meu umbigo?', 'Quantas bolinhas tem no céu?', 'Tive uma ideia. Esqueci!', 'Por que o abacaxi tem coroa?', 'Hummm... pizza ou bolo?']]
  ],
  conversa: [['Qual é o cúmulo do balão?', 'Ter medo de altura!'], ['Aposta corrida até a nuvem?', 'Já cheguei!'], ['Fala um segredo!', 'Não consigo, é segredo!'], ['Quanto é dois mais dois?', 'Depende. Vale cola?'], ['Você viu meu corpo por aí?', 'Vi! Tava na padaria!'], ['Me conta uma piada!', 'Você já se olhou no espelho?'], ['Para de me copiar!', 'Para de me copiar!'], ['O que você quer ser quando crescer?', 'Um balão maior!'], ['Tô com cócegas!', 'Mas ninguém encostou!'], ['Vamos tirar foto?', 'Diz xis! XIIIS!'], ['Você é de comer?', 'NÃO! Fica longe!'], ['Você tá murchando?', 'Não, eu tô relaxando!'], ['Qual sua cor favorita?', 'Quarta-feira!'], ['Cheguei primeiro!', 'Ninguém tava competindo!']],
  duplas: [
    ['Cachorros', 'Gatos', 'Quer ser meu amigo, gato?', 'Vou pensar. Pensei. Talvez.'],
    ['Gatos', 'Cachorros', 'Você baba demais!', 'É amor líquido!'],
    ['Galinhas', 'Dinossauros', 'Vovô?', 'Raaaur! Minha netinha!'],
    ['Dinossauros', 'Polvos', 'Me empresta dois braços?', 'Pega! Ainda sobram seis!'],
    ['Alienígenas', 'Vacas', 'Vaca, quer dar uma volta de nave?', 'Muuu, de novo não!'],
    ['Cachorros', 'Caveiras', 'Au! Que ossinho lindo!', 'Sai pra lá! Isso é minha cara!'],
    ['Chefs', 'Galinhas', 'Hoje vou fazer omelete!', 'Có có! ALGUÉM CHAMA A POLÍCIA!'],
    ['Cocôs', 'Chefs', 'Posso ajudar na cozinha?', 'NÃÃÃO!'],
    ['Tubarões', 'Polvos', 'Ei, eu te conheço do mar!', 'Blub! Você tá me devendo um peixe!'],
    ['Corujas', 'Ursos', 'Uhuuu! Vamos brincar de noite?', 'Zzz... me chama na primavera...'],
    ['Robôs', 'Alienígenas', 'Bip! Sua nave aceita pilha?', 'Zup! Só aceita pão de queijo!'],
    ['Macacos', 'Chefs', 'Uh uh! Tem banana no cardápio?', 'Banana com banana e molho de banana!'],
    ['Ursos', 'Tubarões', 'Quem morde mais forte?', 'Eu! Mas prefiro sopa!'],
    ['Caveiras', 'Cocôs', 'Eu não tenho nariz. Que sorte!', 'Ei! Magoei!'],
    ['Vacas', 'Robôs', 'Muuu, você dá leite?', 'Bip! Só óleo!'],
    ['Macacos', 'Corujas', 'Para de me encarar!', 'Meu olho é assim mesmo!'],
    ['Cocôs', 'Gatos', 'Oi! Você me conhece da areia?', 'Miau! Nunca vi esse sujeito!'],
    ['Polvos', 'Galinhas', 'Toca aqui! Toca, toca, toca, toca!', 'Có! Eu só tenho duas asas!']
  ]
};
