const urlApi = "http://127.0.0.1:8000";
let paseadorEditar = null;
let mascotaEditar = null;
let citaEditar = null;

async function api(path, options = {}) {
  const respuesta = await fetch(urlApi + path, options);
  if (!respuesta.ok) {
    const error = await respuesta.json().catch(() => ({}));
    throw new Error(error.detail || "No se pudo completar la operaci?n");
  }
  return respuesta.status === 204 ? null : respuesta.json();
}

const jsonOptions = (method, datos) => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(datos)
});

async function consultarPaseadores() {
  const paseadores = await api("/paseadores");
  document.getElementById("paseadores").innerHTML = paseadores.map(p => `
    <article class="tarjeta"><p>${p.nombre}</p><p>${p.zona}</p><p>${p.telefono}</p><p>${p.precio}</p>
    <button type="button" data-accion="editar-paseador" data-id="${p.id}">Editar</button>
    <button type="button" data-accion="borrar-paseador" data-id="${p.id}">Borrar</button></article>`).join("");
  document.getElementById("citaPaseador").innerHTML = '<option value="">Paseador</option>' + paseadores.map(p => `<option value="${p.id}">${p.nombre}</option>`).join("");
}

async function consultarMascotas() {
  const mascotas = await api("/mascotas");
  document.getElementById("mascotas").innerHTML = mascotas.map(m => `
    <article class="tarjeta"><p>${m.nombre}</p><p>${m.raza}</p><p>${m.edad}</p><p>${m.dueno}</p>
    <button type="button" data-accion="editar-mascota" data-id="${m.id}">Editar</button>
    <button type="button" data-accion="borrar-mascota" data-id="${m.id}">Borrar</button></article>`).join("");
  document.getElementById("citaMascota").innerHTML = '<option value="">Mascota</option>' + mascotas.map(m => `<option value="${m.id}">${m.nombre}</option>`).join("");
}

async function consultarCitas() {
  const citas = await api("/citas");
  document.getElementById("citas").innerHTML = citas.map(c => `
    <article class="tarjeta"><p>Mascota: ${c.mascota}</p><p>Paseador: ${c.paseador}</p><p>Due?o: ${c.dueno}</p><p>Fecha: ${c.fecha}</p><p>Estado: ${c.estado}</p>
    <button type="button" data-accion="editar-cita" data-id="${c.id}">Editar</button>
    <button type="button" data-accion="borrar-cita" data-id="${c.id}">Borrar</button></article>`).join("");
}

async function consultarTodo() {
  try { await Promise.all([consultarPaseadores(), consultarMascotas(), consultarCitas()]); }
  catch (error) { alert(error.message || "No se pudo conectar a la API"); }
}

function datosPaseador() { return { nombre: document.getElementById("paseadorNombre").value, telefono: document.getElementById("paseadorTelefono").value, zona: document.getElementById("paseadorZona").value, precio: Number(document.getElementById("paseadorPrecio").value) }; }
function datosMascota() { return { nombre: document.getElementById("mascotaNombre").value, raza: document.getElementById("mascotaRaza").value, edad: Number(document.getElementById("mascotaEdad").value), dueno: document.getElementById("mascotaDueno").value }; }
function datosCita() { return { mascota_id: Number(document.getElementById("citaMascota").value), paseador_id: Number(document.getElementById("citaPaseador").value), fecha: document.getElementById("citaFecha").value }; }

async function guardarFormulario(evento, tipo) {
  evento.preventDefault();
  const config = {
    paseador: { form: "formPaseador", boton: "btnPaseador", ruta: "/paseadores", editar: () => paseadorEditar, limpiar: () => { paseadorEditar = null; }, datos: datosPaseador },
    mascota: { form: "formMascota", boton: "btnMascota", ruta: "/mascotas", editar: () => mascotaEditar, limpiar: () => { mascotaEditar = null; }, datos: datosMascota },
    cita: { form: "formCita", boton: "btnCita", ruta: "/citas", editar: () => citaEditar, limpiar: () => { citaEditar = null; }, datos: datosCita }
  }[tipo];
  try {
    const id = config.editar();
    await api(config.ruta + (id ? `/${id}` : ""), jsonOptions(id ? "PUT" : "POST", config.datos()));
    document.getElementById(config.form).reset();
    document.getElementById(config.boton).textContent = tipo === "cita" ? "Agendar" : "Guardar";
    config.limpiar();
    await consultarTodo();
  } catch (error) { alert(error.message); }
}

document.getElementById("formPaseador").addEventListener("submit", e => guardarFormulario(e, "paseador"));
document.getElementById("formMascota").addEventListener("submit", e => guardarFormulario(e, "mascota"));
document.getElementById("formCita").addEventListener("submit", e => guardarFormulario(e, "cita"));

document.addEventListener("click", async evento => {
  const boton = evento.target.closest("button[data-accion]");
  if (!boton) return;
  const id = boton.dataset.id;
  const accion = boton.dataset.accion;
  try {
    if (accion === "borrar-paseador") await api(`/paseadores/${id}`, { method: "DELETE" });
    if (accion === "borrar-mascota") await api(`/mascotas/${id}`, { method: "DELETE" });
    if (accion === "borrar-cita") await api(`/citas/${id}`, { method: "DELETE" });
    if (accion === "editar-paseador") {
      const p = await api(`/paseadores/${id}`); paseadorEditar = Number(id);
      document.getElementById("paseadorNombre").value = p.nombre; document.getElementById("paseadorTelefono").value = p.telefono;
      document.getElementById("paseadorZona").value = p.zona; document.getElementById("paseadorPrecio").value = p.precio;
      document.getElementById("btnPaseador").textContent = "Actualizar";
    }
    if (accion === "editar-mascota") {
      const m = await api(`/mascotas/${id}`); mascotaEditar = Number(id);
      document.getElementById("mascotaNombre").value = m.nombre; document.getElementById("mascotaRaza").value = m.raza;
      document.getElementById("mascotaEdad").value = m.edad; document.getElementById("mascotaDueno").value = m.dueno;
      document.getElementById("btnMascota").textContent = "Actualizar";
    }
    if (accion === "editar-cita") {
      const c = await api(`/citas/${id}`); citaEditar = Number(id);
      document.getElementById("citaMascota").value = c.mascota_id; document.getElementById("citaPaseador").value = c.paseador_id;
      document.getElementById("citaFecha").value = c.fecha; document.getElementById("btnCita").textContent = "Actualizar";
    }
    if (accion.startsWith("borrar-")) await consultarTodo();
  } catch (error) { alert(error.message); }
});

consultarTodo();
