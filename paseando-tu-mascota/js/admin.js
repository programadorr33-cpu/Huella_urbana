(() => {
  const API=window.location.protocol==="file:"?"http://127.0.0.1:8000":window.location.origin;
  const status=document.querySelector("#admin-api-status");
  const loginSection=document.querySelector("#admin-login-section");
  const loginForm=document.querySelector("#admin-login-form");
  const loginFeedback=document.querySelector("#admin-login-feedback");
  const adminContent=document.querySelector("#admin-content");
  const walkerForm=document.querySelector("#admin-walker-form");
  const petForm=document.querySelector("#admin-pet-form");
  const appointmentForm=document.querySelector("#admin-appointment-form");
  let walkers=[],pets=[],appointments=[];

  async function api(path,options={}){
    let response;
    const headers=new Headers(options.headers||{});
    const key=sessionStorage.getItem("paseandoAdminKey");
    if(key)headers.set("X-Admin-Key",key);
    try{response=await fetch(API+path,{...options,headers});}catch{throw new Error("No conecta con la API. Inicia el servidor con: py -m uvicorn main:app --reload");}
    if(!response.ok){const error=await response.json().catch(()=>({}));throw new Error(error.detail||"No se pudo completar la operaci\u00f3n.");}
    return response.status===204?null:response.json();
  }
  const jsonOptions=(method,data)=>({method,headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
  const setFeedback=(form,message,isError=false)=>{const box=form.querySelector(".admin-feedback");box.textContent=message;box.classList.toggle("error",isError);box.classList.add("visible");};
  const resetForm=form=>{form.reset();delete form.dataset.editId;form.querySelector('[type="submit"]').textContent=form.id.includes("walker")?"Guardar paseador":form.id.includes("pet")?"Guardar mascota":"Guardar cita";form.querySelector(".cancel-edit").hidden=true;form.querySelector(".admin-feedback").classList.remove("visible","error");};
  const card=(title,details,onEdit,onDelete)=>{
    const article=document.createElement("article");article.className="admin-record";
    const copy=document.createElement("div"),heading=document.createElement("h3"),body=document.createElement("p");heading.textContent=title;body.textContent=details;copy.append(heading,body);
    const actions=document.createElement("div");actions.className="admin-record-actions";
    const edit=document.createElement("button");edit.type="button";edit.className="button button-outline";edit.textContent="Editar";edit.addEventListener("click",onEdit);
    const remove=document.createElement("button");remove.type="button";remove.className="button button-danger";remove.textContent="Eliminar";remove.addEventListener("click",onDelete);
    actions.append(edit,remove);article.append(copy,actions);return article;
  };
  const render=(target,records,makeCard,emptyText)=>{target.replaceChildren();if(!records.length){const p=document.createElement("p");p.className="admin-empty";p.textContent=emptyText;target.append(p);return;}records.forEach(record=>target.append(makeCard(record)));};

  async function refresh(){
    try{
      [walkers,pets,appointments]=await Promise.all([api("/admin/paseadores"),api("/mascotas"),api("/citas")]);
      const petSelect=appointmentForm.elements.mascota_id,walkerSelect=appointmentForm.elements.paseador_id;
      const selectedPet=petSelect.value,selectedWalker=walkerSelect.value;
      petSelect.replaceChildren(new Option("Selecciona una mascota",""),...pets.map(p=>new Option(`${p.nombre} · ${p.dueno}`,String(p.id))));
      walkerSelect.replaceChildren(new Option("Selecciona un paseador",""),...walkers.map(w=>new Option(`${w.nombre} · ${w.zona}`,String(w.id))));
      if(selectedPet)petSelect.value=selectedPet;if(selectedWalker)walkerSelect.value=selectedWalker;
      render(document.querySelector("#admin-walker-list"),walkers,w=>card(w.nombre,`${w.zona} · ${w.telefono} · ${Number(w.precio).toLocaleString("es-CO")} COP`,()=>editWalker(w.id),()=>deleteWalker(w.id)),"No hay paseadores inscritos.");
      render(document.querySelector("#admin-pet-list"),pets,p=>card(p.nombre,`${p.raza} · ${p.edad} a\u00f1os · Due\u00f1o: ${p.dueno}`,()=>editPet(p.id),()=>deletePet(p.id)),"No hay mascotas registradas.");
      render(document.querySelector("#admin-appointment-list"),appointments,c=>card(`${c.mascota} con ${c.paseador}`,`${c.fecha}${c.hora?` · ${c.hora}`:""} · ${c.servicio||"Paseo"} · ${c.estado}`,()=>editAppointment(c.id),()=>deleteAppointment(c.id)),"No hay citas registradas.");
      status.textContent="API conectada. Los datos se guardan en paseadores.db.";status.classList.add("connected");status.classList.remove("error");
    }catch(error){status.textContent=error.message;status.classList.add("error");status.classList.remove("connected");}
  }
  function startEdit(form,record){
    Object.entries(record).forEach(([key,value])=>{if(form.elements[key])form.elements[key].value=value??"";});
    form.dataset.editId=record.id;form.querySelector('[type="submit"]').textContent="Guardar cambios";form.querySelector(".cancel-edit").hidden=false;form.scrollIntoView({behavior:"smooth",block:"center"});
  }
  async function editWalker(id){try{startEdit(walkerForm,await api(`/paseadores/${id}`));}catch(error){setFeedback(walkerForm,error.message,true);}}
  async function editPet(id){try{startEdit(petForm,await api(`/mascotas/${id}`));}catch(error){setFeedback(petForm,error.message,true);}}
  async function editAppointment(id){try{startEdit(appointmentForm,await api(`/citas/${id}`));}catch(error){setFeedback(appointmentForm,error.message,true);}}
  async function remove(path,label,form){if(!confirm(`\u00bfEliminar ${label}? Esta acci\u00f3n no se puede deshacer.`))return;try{await api(path,{method:"DELETE"});if(form?.dataset.editId)resetForm(form);await refresh();}catch(error){setFeedback(form||walkerForm,error.message,true);}}
  const deleteWalker=id=>remove(`/paseadores/${id}`,"el paseador y sus citas",walkerForm);
  const deletePet=id=>remove(`/mascotas/${id}`,"la mascota y sus citas",petForm);
  const deleteAppointment=id=>remove(`/citas/${id}`,"la cita",appointmentForm);

  async function save(form,path,makePayload){
    if(!form.reportValidity())return;
    const id=form.dataset.editId,method=id?"PUT":"POST";
    try{await api(path+(id?`/${id}`:""),jsonOptions(method,makePayload()));setFeedback(form,id?"Cambios guardados.":"Registro guardado.");resetFormAfterSave(form);await refresh();}
    catch(error){setFeedback(form,error.message,true);}
  }
  function resetFormAfterSave(form){const feedback=form.querySelector(".admin-feedback");const message=feedback.textContent;const isError=feedback.classList.contains("error");form.reset();delete form.dataset.editId;form.querySelector('[type="submit"]').textContent=form.id.includes("walker")?"Guardar paseador":form.id.includes("pet")?"Guardar mascota":"Guardar cita";form.querySelector(".cancel-edit").hidden=true;feedback.textContent=message;feedback.classList.add("visible");feedback.classList.toggle("error",isError);}
  walkerForm.addEventListener("submit",e=>{e.preventDefault();save(walkerForm,"/paseadores",()=>({nombre:walkerForm.elements.nombre.value.trim(),telefono:walkerForm.elements.telefono.value.trim(),zona:walkerForm.elements.zona.value.trim(),precio:Number(walkerForm.elements.precio.value)}));});
  petForm.addEventListener("submit",e=>{e.preventDefault();save(petForm,"/mascotas",()=>({nombre:petForm.elements.nombre.value.trim(),raza:petForm.elements.raza.value.trim(),edad:Number(petForm.elements.edad.value),dueno:petForm.elements.dueno.value.trim()}));});
  appointmentForm.addEventListener("submit",e=>{e.preventDefault();save(appointmentForm,"/citas",()=>({mascota_id:Number(appointmentForm.elements.mascota_id.value),paseador_id:Number(appointmentForm.elements.paseador_id.value),fecha:appointmentForm.elements.fecha.value,hora:appointmentForm.elements.hora.value,servicio:appointmentForm.elements.servicio.value.trim(),estado:appointmentForm.elements.estado.value}));});
  document.querySelectorAll(".cancel-edit").forEach(button=>button.addEventListener("click",()=>resetForm(button.closest("form"))));
  const today=new Date();appointmentForm.elements.fecha.min=new Date(today.getTime()-today.getTimezoneOffset()*60000).toISOString().slice(0,10);
  adminContent.hidden=true;
  loginForm.addEventListener("submit",async event=>{
    event.preventDefault();
    const key=loginForm.elements.admin_key.value;
    sessionStorage.setItem("paseandoAdminKey",key);
    try{
      await api("/admin/auth");
      loginSection.hidden=true;adminContent.hidden=false;loginFeedback.textContent="";loginForm.reset();await refresh();
    }catch(error){sessionStorage.removeItem("paseandoAdminKey");loginFeedback.textContent=error.message;loginFeedback.classList.add("visible","error");}
  });
  async function iniciarPanel(){
    const key=sessionStorage.getItem("paseandoAdminKey");
    if(!key){loginSection.hidden=false;return;}
    try{await api("/admin/auth");loginSection.hidden=true;adminContent.hidden=false;await refresh();}
    catch{sessionStorage.removeItem("paseandoAdminKey");loginSection.hidden=false;adminContent.hidden=true;}
  }
  iniciarPanel();
})();
