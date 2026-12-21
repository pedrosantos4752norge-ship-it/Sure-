import { firebaseConfig, siteConfig } from "./firebase-config.js";

const form = document.querySelector("#lead-form");
const steps = [...document.querySelectorAll(".form-step")];
const nextBtn = document.querySelector("#next-btn");
const backBtn = document.querySelector("#back-btn");
const submitBtn = document.querySelector("#submit-btn");
const errorBox = document.querySelector("#form-error");
const progress = document.querySelector("#progress-fill");
const stepCount = document.querySelector("#step-count");
const success = document.querySelector("#success-state");
const card = document.querySelector(".form-card");
let currentStep = 0;
let firestore = null;

const configured = firebaseConfig.projectId && firebaseConfig.projectId !== "SEU_PROJETO" && firebaseConfig.apiKey !== "SUA_API_KEY";

if (siteConfig.metaPixelId) {
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,"script","https://connect.facebook.net/en_US/fbevents.js");
  fbq("init", siteConfig.metaPixelId); fbq("track", "PageView");
}

function getAttribution() {
  const params = new URLSearchParams(location.search);
  const keys = ["utm_source","utm_medium","utm_campaign","utm_content","utm_term"];
  const data = Object.fromEntries(keys.map(k => [k, params.get(k) || ""]));
  data.landingPage = location.href;
  data.referrer = document.referrer || "";
  return data;
}

async function initFirebase() {
  if (!configured) return;
  try {
    const [{ initializeApp }, { getFirestore }] = await Promise.all([
      import("https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js")
    ]);
    const app = initializeApp(firebaseConfig);
    firestore = getFirestore(app);
  } catch (err) {
    console.error("Firebase não inicializado:", err);
  }
}
await initFirebase();

function showStep(index) {
  currentStep = index;
  steps.forEach((step, i) => step.classList.toggle("active", i === index));
  backBtn.hidden = index === 0;
  nextBtn.hidden = index === steps.length - 1;
  submitBtn.hidden = index !== steps.length - 1;
  progress.style.width = ((index + 1) / steps.length * 100) + "%";
  stepCount.textContent = String(index + 1).padStart(2,"0") + " / " + String(steps.length).padStart(2,"0");
  errorBox.textContent = "";
}

function validateStep() {
  const fields = [...steps[currentStep].querySelectorAll("input,select,textarea")];
  for (const field of fields) {
    if (field.type === "checkbox" && !field.checked) {
      errorBox.textContent = "Precisamos da sua autorização para continuar.";
      field.focus(); return false;
    }
    if (field.required && !field.checkValidity()) {
      errorBox.textContent = field.validity.typeMismatch ? "Confira o formato do e-mail." : "Preencha os campos obrigatórios para continuar.";
      field.focus(); field.reportValidity(); return false;
    }
  }
  if (currentStep === 0) {
    const digits = document.querySelector("#phone").value.replace(/\D/g,"");
    if (digits.length < 10 || digits.length > 13) {
      errorBox.textContent = "Informe um telefone com DDD válido.";
      document.querySelector("#phone").focus(); return false;
    }
  }
  return true;
}

nextBtn.addEventListener("click", () => { if (validateStep()) showStep(currentStep + 1); });
backBtn.addEventListener("click", () => showStep(Math.max(0,currentStep - 1)));

document.querySelector("#phone").addEventListener("input", e => {
  let v = e.target.value.replace(/\D/g,"").slice(0,11);
  if (v.length > 6) v = v.replace(/^(\d{2})(\d{5})(\d{0,4}).*/, "($1) $2-$3");
  else if (v.length > 2) v = v.replace(/^(\d{2})(\d{0,4})/, "($1) $2");
  else if (v.length) v = "(" + v;
  e.target.value = v;
});

async function saveLead(lead) {
  if (firestore) {
    const { collection, addDoc, serverTimestamp } = await import("https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js");
    await addDoc(collection(firestore, "leads"), { ...lead, createdAt: serverTimestamp(), status: "novo" });
    return "firebase";
  }
  const leads = JSON.parse(localStorage.getItem("autoflow_leads") || "[]");
  leads.push({ ...lead, id: crypto.randomUUID(), createdAt: new Date().toISOString(), status: "novo" });
  localStorage.setItem("autoflow_leads", JSON.stringify(leads));
  return "local";
}

form.addEventListener("submit", async e => {
  e.preventDefault();
  if (!validateStep()) return;
  submitBtn.disabled = true; submitBtn.textContent = "Enviando...";
  errorBox.textContent = "";
  const values = Object.fromEntries(new FormData(form).entries());
  const lead = { ...values, consent: document.querySelector("#consent").checked, attribution: getAttribution(), userAgent: navigator.userAgent };
  try {
    const destination = await saveLead(lead);
    const eventId = crypto.randomUUID();
    if (typeof window.fbq === "function") {
      fbq("track", "Lead", {}, { eventID: eventId });
    }
    if (siteConfig.conversionApiUrl) {
      fetch(siteConfig.conversionApiUrl, { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({eventName:"Lead",eventId,sourceUrl:location.href,lead:{name:lead.name,phone:lead.phone,email:lead.email}}), keepalive:true }).catch(console.warn);
    }
    card.querySelector("#lead-form").hidden = true;
    success.hidden = false;
    const phone = (siteConfig.whatsappNumber || "").replace(/\D/g,"");
    const msg = encodeURIComponent("Olá! Acabei de enviar uma solicitação pelo site. Meu nome é " + lead.name + ".");
    const wa = document.querySelector("#whatsapp-link");
    if (phone.length >= 12) wa.href = "https://wa.me/" + phone + "?text=" + msg;
    else { wa.hidden = true; }
    success.querySelector("p").textContent = destination === "firebase"
      ? "Sua solicitação foi enviada com sucesso. Nossa equipe poderá entrar em contato pelos dados informados."
      : "Sua solicitação foi salva neste navegador. Para receber leads de todos os visitantes, configure o Firebase antes de publicar.";
  } catch (err) {
    console.error(err);
    errorBox.textContent = "Não foi possível enviar agora. Confira sua conexão e tente novamente.";
    submitBtn.disabled = false; submitBtn.innerHTML = 'Enviar solicitação <span>→</span>';
  }
});

document.querySelector("#year").textContent = new Date().getFullYear();
