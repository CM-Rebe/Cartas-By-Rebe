import { auth, db, usuarioACorreo, usuarioValido } from "./configuracion.js";
import { signInWithEmailAndPassword, signOut, onAuthStateChanged }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { collection, query, where, getDocs, doc, getDoc }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// ELEMENTOS DE LA PAGINA
const vistaLogin = document.getElementById("vistaLogin");
const vistaCartas = document.getElementById("vistaCartas");
const formLogin = document.getElementById("formLogin");
const mensajeLogin = document.getElementById("mensajeLogin");
const saludo = document.getElementById("saludo");
const filtros = document.getElementById("filtros");
const filtroAnio = document.getElementById("filtroAnio");
const filtroTipo = document.getElementById("filtroTipo");
const listaCartas = document.getElementById("listaCartas");
const mensajeVacio = document.getElementById("mensajeVacio");
const mensajeFiltro = document.getElementById("mensajeFiltro");
const cartaAbierta = document.getElementById("cartaAbierta");

// TODAS LAS CARTAS DEL USUARIO (EN MEMORIA)
let todasLasCartas = [];

// INICIAR SESION
formLogin.addEventListener("submit", async (e) => {
  e.preventDefault();
  mensajeLogin.textContent = "";
  mensajeLogin.className = "mensaje";
  const usuario = document.getElementById("usuario").value;
  const clave = document.getElementById("clave").value;

  if (!usuarioValido(usuario)) {
    mensajeLogin.textContent = "Usuario no válido.";
    mensajeLogin.classList.add("error");
    return;
  }
  try {
    await signInWithEmailAndPassword(auth, usuarioACorreo(usuario), clave);
  } catch (error) {
    mensajeLogin.textContent = "Usuario o contraseña incorrectos.";
    mensajeLogin.classList.add("error");
  }
});

// CERRAR SESION
document.getElementById("btnSalir").addEventListener("click", () => signOut(auth));

// CAMBIO DE SESION: MOSTRAR UNA VISTA U OTRA
onAuthStateChanged(auth, async (usuario) => {
  if (usuario) {
    vistaLogin.classList.add("oculto");
    vistaCartas.classList.remove("oculto");
    await cargarCartas(usuario);
  } else {
    vistaCartas.classList.add("oculto");
    vistaLogin.classList.remove("oculto");
    formLogin.reset();
    todasLasCartas = [];
    listaCartas.innerHTML = "";
    filtros.classList.add("oculto");
    cartaAbierta.classList.add("oculto");
  }
});

// CARGAR LAS CARTAS DEL USUARIO (SOLO LAS SUYAS)
async function cargarCartas(usuario) {
  listaCartas.innerHTML = "";
  filtros.classList.add("oculto");
  cartaAbierta.classList.add("oculto");
  mensajeVacio.classList.add("oculto");
  mensajeFiltro.classList.add("oculto");

  // NOMBRE PARA EL SALUDO
  try {
    const perfil = await getDoc(doc(db, "usuarios", usuario.uid));
    saludo.textContent = perfil.exists() ? "Hola, " + perfil.data().nombre : "Hola";
  } catch (error) {
    saludo.textContent = "Hola";
  }

  // CONSULTA FILTRADA POR UID
  const consulta = query(collection(db, "cartas"), where("uid", "==", usuario.uid));
  const resultado = await getDocs(consulta);
  todasLasCartas = resultado.docs.map((d) => d.data());

  // ORDENAR: LA MAS NUEVA PRIMERO
  todasLasCartas.sort((a, b) => b.fecha.localeCompare(a.fecha));

  if (todasLasCartas.length === 0) {
    mensajeVacio.classList.remove("oculto");
    return;
  }

  prepararFiltros();
  mostrarLista();

  // SI HAY UNA SOLA, SE ABRE SOLA
  if (todasLasCartas.length === 1) abrirCarta(todasLasCartas[0]);
}

// ARMAR LOS FILTROS CON LOS AÑOS Y TIPOS QUE EXISTEN
function prepararFiltros() {
  // LOS AÑOS YA QUEDAN ORDENADOS (EL MAS NUEVO PRIMERO)
  const anios = [...new Set(todasLasCartas.map((c) => c.fecha.slice(0, 4)))];
  const tipos = [...new Set(todasLasCartas.map((c) => c.tipo || "Otro"))].sort();
  llenarSelect(filtroAnio, anios);
  llenarSelect(filtroTipo, tipos);
  // SOLO SE MUESTRAN SI HAY 2 CARTAS O MAS
  filtros.classList.toggle("oculto", todasLasCartas.length < 2);
}

// LLENAR UN SELECT CON LA OPCION "TODOS"
function llenarSelect(select, valores) {
  select.innerHTML = "";
  const todos = document.createElement("option");
  todos.value = "";
  todos.textContent = "Todos";
  select.appendChild(todos);
  valores.forEach((valor) => {
    const opcion = document.createElement("option");
    opcion.value = valor;
    opcion.textContent = valor;
    select.appendChild(opcion);
  });
}

// MOSTRAR LA LISTA (APLICA LOS FILTROS)
function mostrarLista() {
  listaCartas.innerHTML = "";
  const cartas = todasLasCartas.filter((carta) =>
    (filtroAnio.value === "" || carta.fecha.startsWith(filtroAnio.value)) &&
    (filtroTipo.value === "" || (carta.tipo || "Otro") === filtroTipo.value)
  );
  mensajeFiltro.classList.toggle("oculto", cartas.length > 0);

  // UN BOTON POR CARTA
  cartas.forEach((carta) => {
    const li = document.createElement("li");
    const boton = document.createElement("button");
    const titulo = document.createElement("span");
    const detalle = document.createElement("small");
    titulo.textContent = carta.titulo;
    detalle.textContent = (carta.tipo || "Otro") + " · " + formatearFecha(carta.fecha);
    boton.append(titulo, detalle);
    boton.addEventListener("click", () => abrirCarta(carta));
    li.appendChild(boton);
    listaCartas.appendChild(li);
  });
}

// CAMBIAR FILTROS
filtroAnio.addEventListener("change", mostrarLista);
filtroTipo.addEventListener("change", mostrarLista);

// MOSTRAR UNA CARTA
function abrirCarta(carta) {
  document.getElementById("cartaTitulo").textContent = carta.titulo;
  document.getElementById("cartaFecha").textContent = (carta.tipo || "Otro") + " · " + formatearFecha(carta.fecha);
  document.getElementById("cartaTexto").textContent = carta.texto;
  // REINICIAR ANIMACION
  cartaAbierta.classList.add("oculto");
  void cartaAbierta.offsetWidth;
  cartaAbierta.classList.remove("oculto");
  cartaAbierta.scrollIntoView({ behavior: "smooth", block: "start" });
}

// FECHA "2026-12-03" -> "3 de diciembre de 2026"
function formatearFecha(texto) {
  const [anio, mes, dia] = texto.split("-").map(Number);
  return new Date(anio, mes - 1, dia).toLocaleDateString("es-AR", {
    day: "numeric", month: "long", year: "numeric"
  });
}