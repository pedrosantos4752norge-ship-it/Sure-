import { firebaseConfig } from "./firebase-config.js";
const loginPanel = document.querySelector("#login-panel");
const dashboard = document.querySelector("#dashboard");
const loginForm = document.querySelector("#login-form");
const loginError = document.querySelector("#login-error");
let auth, db, authApi, firestoreApi;

const configured = firebaseConfig.projectId && firebaseConfig.projectId !== "SEU_PROJETO" && firebaseConfig.apiKey !== "SUA_API_KEY";
if (!configured) {
  loginError.textContent = "Configure o Firebase em firebase-config.js para habilitar o painel.";
} else {
  try {
    const [{initializeApp},{getAuth,onAuthStateChanged,signInWithEmailAndPassword,signOut},{getFirestore,collection,getDocs,orderBy,query}] = await Promise.all([
      import("https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js"),
      import("https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js")
    ]);
    const app=initializeApp(firebaseConfig); auth=getAuth(app); db=getFirestore(app);
    authApi={onAuthStateChanged,signInWithEmailAndPassword,signOut};
    firestoreApi={collection,getDocs,orderBy,query};
    onAuthStateChanged(auth, async user => {
      loginPanel.hidden=!!user; dashboard.hidden=!user;
      if(user){document.querySelector("#admin-user").textContent=user.email;await loadLeads();}
    });
  } catch(err){console.error(err);loginError.textContent="Falha ao iniciar o Firebase. Confira a configuração.";}
}

loginForm.addEventListener("submit",async e=>{
  e.preventDefault();if(!auth){loginError.textContent="Firebase ainda não está configurado.";return;}
  loginError.textContent="";
  try{await authApi.signInWithEmailAndPassword(auth,document.querySelector("#admin-email").value,document.querySelector("#admin-password").value);}
  catch(err){loginError.textContent="Não foi possível entrar. Confira o e-mail e a senha da conta autorizada.";}
});
document.querySelector("#logout-btn").addEventListener("click",()=>authApi?.signOut(auth));

async function loadLeads(){
  const body=document.querySelector("#leads-body");
  try{
    const q=firestoreApi.query(firestoreApi.collection(db,"leads"),firestoreApi.orderBy("createdAt","desc"));
    const snap=await firestoreApi.getDocs(q);const rows=snap.docs.map(d=>d.data());
    document.querySelector("#lead-total").textContent=rows.length;
    document.querySelector("#lead-new").textContent=rows.filter(x=>x.status==="novo").length;
    body.replaceChildren();
    if(!rows.length){body.innerHTML='<tr><td colspan="4">Nenhuma solicitação recebida ainda.</td></tr>';return;}
    rows.forEach(item=>{
      const tr=document.createElement("tr");
      const date=item.createdAt?.toDate?item.createdAt.toDate().toLocaleString("pt-BR"):"-";
      [item.name||"-",item.phone||"-",item.interest||"-",date].forEach(value=>{const td=document.createElement("td");td.textContent=value;tr.append(td);});
      body.append(tr);
    });
  }catch(err){console.error(err);body.innerHTML='<tr><td colspan="4">Sem acesso aos leads. Confira as regras e a permissão de administrador.</td></tr>';}
}
