// Acesso demonstrativo: não é autenticação segura e não armazena senhas.
const key="valenza-frontend-v1:session";
const listeners=new Set();
function session(){const value=localStorage.getItem(key);return value?JSON.parse(value):null;}
function notify(event){for(const listener of listeners)listener(event,session());}
function enter(email,password){
 if(!email || password.length<6) return {error:new Error("Informe um email e uma senha de pelo menos 6 caracteres.")};
 localStorage.setItem(key,JSON.stringify({user:{email}})); notify("SIGNED_IN"); return {error:null};
}
export const localAuth={
 async getSession(){return {data:{session:session()}};},
 onAuthStateChange(listener){listeners.add(listener);return {data:{subscription:{unsubscribe(){listeners.delete(listener);}}}};},
 async signInWithPassword({email,password}){return enter(email,password);},
 async signUp({email,password}){return enter(email,password);},
 async signOut(){localStorage.removeItem(key);notify("SIGNED_OUT");return {error:null};},
 async resetPasswordForEmail(){return {error:new Error("Recuperação por email indisponível nesta versão local.")};}
};
