// Configuração do Firebase do NikleX.
// Um adulto copia estes valores do console do Firebase:
// Configurações do projeto > Seus apps > App da Web > "Configuração do SDK" (opção "Config").
// Estes valores não são senha: o Firebase deixa eles aparecerem no site.
// Quem protege os dados são as regras (firestore.rules e database.rules.json).
// Enquanto apiKey estiver vazio, o jogo roda sem Firebase, só no aparelho.
window.NIKLEX_FIREBASE = {
  apiKey: "",
  authDomain: "",
  databaseURL: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: ""
};
