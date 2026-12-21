// Copie este arquivo para firebase-config.js e preencha com os dados do seu projeto Firebase.
// Não coloque chaves privadas ou segredos de servidor neste arquivo.
// As chaves web do Firebase identificam o projeto; a segurança real fica nas Security Rules.
export const firebaseConfig = {
  apiKey: "SUA_API_KEY",
  authDomain: "SEU_PROJETO.firebaseapp.com",
  projectId: "SEU_PROJETO",
  storageBucket: "SEU_PROJETO.appspot.com",
  messagingSenderId: "SEU_SENDER_ID",
  appId: "SEU_APP_ID"
};

// Personalize antes de publicar:
export const siteConfig = {
  whatsappNumber: "55DDDNUMERO", // Ex.: 5511999999999, somente números
  metaPixelId: "",               // ID do Meta Pixel, opcional
  conversionApiUrl: ""           // URL HTTPS da Cloud Function, opcional
};
