// IMPORTAMOS FIREBASE DESDE LA CDN
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// ============================================================
// PEGA AQUI TU OBJETO firebaseConfig (CONSOLA FIREBASE > AJUSTES DEL PROYECTO)
// ============================================================
export const firebaseConfig = {
  apiKey: "AIzaSyCaokboX6LA20YsQn7G3hodcR-tMNXTNcw",
  authDomain: "cartasamigos.firebaseapp.com",
  projectId: "cartasamigos",
  storageBucket: "cartasamigos.firebasestorage.app",
  messagingSenderId: "156869197506",
  appId: "1:156869197506:web:9d8bc3d21a0e705a21c55b",
  measurementId: "G-FWNWYJZ36T"
};
// ============================================================

// INICIAMOS LOS SERVICIOS
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// DOMINIO FICTICIO PARA CONVERTIR USUARIO EN CORREO
export const DOMINIO = "@cartas.local";

// USUARIO -> CORREO (EJ: "ana" -> "ana@cartas.local")
export function usuarioACorreo(usuario) {
  return usuario.trim().toLowerCase() + DOMINIO;
}

// SOLO LETRAS, NUMEROS, PUNTO, GUION Y GUION BAJO
export function usuarioValido(usuario) {
  return /^[a-z0-9._-]{3,30}$/.test(usuario.trim().toLowerCase());
}
