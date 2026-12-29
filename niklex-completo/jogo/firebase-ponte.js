// Ponte do NikleX para o Firebase.
// O jogo foi feito para o Claude e pede três coisas com window.claude.use(nome):
//   'user' -> quem está jogando (um id)
//   'db'   -> perfis guardados na nuvem (Firestore)
//   'room' -> quem está jogando agora, para o multiplayer (Realtime Database)
// Fora do Claude, esta ponte cria um window.claude que entrega essas três coisas pelo Firebase.
// Dentro do Claude (artefato) ela não faz nada, porque window.claude já existe.
(() => {
  if (window.claude) return;
  const cfg = window.NIKLEX_FIREBASE;
  if (!cfg || !cfg.apiKey || typeof firebase === 'undefined') return;

  let entrar = null;
  const pronto = () => entrar || (entrar = (async () => {
    if (!firebase.apps.length) firebase.initializeApp(cfg);
    const auth = firebase.auth();
    // Login anônimo: não pede nome, e-mail nem senha.
    if (!auth.currentUser) await auth.signInAnonymously();
    return auth.currentUser.uid;
  })());

  // ---------- user ----------
  const user = () => ({ id: () => pronto() });

  // ---------- db (Firestore) ----------
  // O jogo usa db.collection(caminho).onSnapshot(...) e db.doc(caminho).set/delete,
  // que é igual ao Firestore "compat". Então entregamos o próprio Firestore.
  const db = async () => { await pronto(); return firebase.firestore(); };

  // ---------- room (Realtime Database) ----------
  // Cada aba vira um "jogador" em sala/<uid>_<aba>. Ao fechar a aba, o Firebase apaga sozinho.
  const room = async () => {
    const uid = await pronto();
    if (!cfg.databaseURL) return null;
    const rtdb = firebase.database();
    const aba = Math.random().toString(36).slice(2, 8);
    const meu = uid + '_' + aba;
    const sala = rtdb.ref('sala');
    const eu = sala.child(meu);
    eu.onDisconnect().remove();

    // Manda no máximo 10 vezes por segundo, sempre a posição mais nova.
    // O convite de corrida (campo r) fica junto por 3 segundos, para não se perder.
    let fila = null, ultimo = 0, timer = 0, corrida = null;
    const manda = () => {
      timer = 0; if (!fila) return;
      const d = fila; fila = null; ultimo = Date.now();
      eu.set({ d: JSON.stringify(d), t: firebase.database.ServerValue.TIMESTAMP }).catch(() => {});
    };
    const presence = async (d) => {
      if (d && d.r) corrida = { r: d.r, ate: Date.now() + 3000 };
      if (corrida && Date.now() < corrida.ate && d && !d.r) d = { ...d, r: corrida.r };
      fila = d;
      const espera = 100 - (Date.now() - ultimo);
      if (espera <= 0) manda(); else if (!timer) timer = setTimeout(manda, espera);
    };

    const ler = (snap) => {
      try { const v = snap.val(); return v && typeof v.d === 'string' && v.d.length < 2000 ? JSON.parse(v.d) : null; } catch { return null; }
    };
    const peer = (snap) => ({ peer: snap.key, presence: ler(snap), sameTab: false, kind: 'viewer' });
    const vazio = () => ({ joined: [], left: [], updated: [] });
    const onPeers = (cb, erro) => {
      const ok = (s) => s.key !== meu;
      const falha = () => erro && erro();
      sala.on('child_added', s => { if (ok(s)) cb({ ...vazio(), joined: [peer(s)] }); }, falha);
      sala.on('child_changed', s => { if (ok(s)) cb({ ...vazio(), updated: [peer(s)] }); }, falha);
      sala.on('child_removed', s => { if (ok(s)) cb({ ...vazio(), left: [{ peer: s.key }] }); }, falha);
    };
    return { presence, onPeers };
  };

  const feito = { user, db, room };
  window.claude = {
    use: (nome) => feito[nome] ? Promise.resolve().then(feito[nome]).catch(() => null) : Promise.resolve(null)
  };
})();
