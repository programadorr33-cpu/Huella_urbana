(() => {
  const API = window.location.protocol === "file:" ? "http://127.0.0.1:8000" : window.location.origin;
  const header = document.querySelector(".site-header");
  const menuToggle = document.querySelector(".menu-toggle");
  const menu = document.querySelector(".main-menu");
  const closeMenu = () => {
    if (!menuToggle || !menu) return;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir men\u00fa");
    menu.classList.remove("is-open"); document.body.classList.remove("menu-open");
  };
  menuToggle?.addEventListener("click", () => {
    const open = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!open));
    menuToggle.setAttribute("aria-label", open ? "Abrir men\u00fa" : "Cerrar men\u00fa");
    menu.classList.toggle("is-open", !open); document.body.classList.toggle("menu-open", !open);
  });
  menu?.querySelectorAll("a").forEach(a => a.addEventListener("click", closeMenu));
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeMenu(); });
  const updateHeader = () => header?.classList.toggle("header-compact", window.scrollY > 24);
  updateHeader(); window.addEventListener("scroll", updateHeader, { passive:true });

  const slides = [...document.querySelectorAll(".hero-slide")], dots = [...document.querySelectorAll(".slider-dot")], slider = document.querySelector(".hero");
  let active = 0, timer;
  const show = index => {
    if (!slides.length) return;
    active = (index + slides.length) % slides.length;
    slides.forEach((slide,i) => { const on=i===active; slide.classList.toggle("is-active",on); slide.setAttribute("aria-hidden",String(!on)); });
    dots.forEach((dot,i) => { const on=i===active; dot.classList.toggle("is-active",on); if(on) dot.setAttribute("aria-current","true"); else dot.removeAttribute("aria-current"); });
  };
  const start = () => { clearInterval(timer); if(!matchMedia("(prefers-reduced-motion: reduce)").matches) timer=setInterval(()=>show(active+1),6000); };
  document.querySelectorAll(".slider-arrow").forEach(b=>b.addEventListener("click",()=>{show(active+(b.dataset.direction==="next"?1:-1));start();}));
  dots.forEach((d,i)=>d.addEventListener("click",()=>{show(i);start();}));
  let touchX=0;
  slider?.addEventListener("touchstart",e=>{touchX=e.changedTouches[0].clientX;},{passive:true});
  slider?.addEventListener("touchend",e=>{const dx=e.changedTouches[0].clientX-touchX;if(Math.abs(dx)>45){show(active+(dx<0?1:-1));start();}},{passive:true});
  slider?.addEventListener("mouseenter",()=>clearInterval(timer)); slider?.addEventListener("mouseleave",start);
  slider?.addEventListener("focusin",()=>clearInterval(timer)); slider?.addEventListener("focusout",start); start();

  document.querySelectorAll(".faq-question").forEach(button=>button.addEventListener("click",()=>{
    const item=button.closest(".faq-item"), open=!item.classList.contains("is-open");
    document.querySelectorAll(".faq-item").forEach(other=>{other.classList.remove("is-open");other.querySelector(".faq-question")?.setAttribute("aria-expanded","false");});
    if(open){item.classList.add("is-open");button.setAttribute("aria-expanded","true");}
  }));
  if(matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches){
    document.querySelectorAll(".tilt-card").forEach(card=>{
      card.addEventListener("pointermove",e=>{const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;card.style.transform=`perspective(900px) rotateX(${(0.5-y)*5}deg) rotateY(${(x-0.5)*6}deg) translateY(-3px)`;});
      card.addEventListener("pointerleave",()=>{card.style.transform="perspective(900px) rotateX(0) rotateY(0) translateY(0)";});
    });
  }

  async function api(path, options={}){
    let response;
    try{response=await fetch(API+path,options);}catch{throw new Error("No se pudo conectar con la API. Inicia el servidor de Paseando tu mascota.");}
    if(!response.ok){const problem=await response.json().catch(()=>({}));throw new Error(problem.detail||"No se pudo completar la solicitud.");}
    return response.status===204?null:response.json();
  }
  const jsonOptions=(method,data)=>({method,headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
  const list=document.querySelector("#walker-list"), listStatus=document.querySelector("#walker-status"), walkerSelect=document.querySelector("#booking-walker");
  const setText=(node,text)=>{if(node)node.textContent=text;};
  async function loadWalkers(){
    if(!list||!walkerSelect)return;
    try{
      const walkers=await api("/paseadores"); list.replaceChildren();
      walkerSelect.replaceChildren(new Option("Selecciona un paseador",""));
      if(!walkers.length){const empty=document.createElement("p");empty.className="walker-empty";empty.textContent="A\u00fan no hay paseadores inscritos. Puedes dejar tus datos en el formulario de inscripci\u00f3n.";list.append(empty);setText(listStatus,"");return;}
      walkers.forEach(w=>{
        walkerSelect.add(new Option(`${w.nombre} · ${w.zona}`,String(w.id)));
        const card=document.createElement("article");card.className="walker-card tilt-card";
        const icon=document.createElement("span");icon.className="walker-icon";icon.setAttribute("aria-hidden","true");icon.textContent=String.fromCodePoint(0x1f43e);
        const name=document.createElement("h3");name.textContent=w.nombre;
        const zone=document.createElement("p");zone.className="walker-zone";zone.textContent=`Zona: ${w.zona}`;
        const price=document.createElement("p");price.className="walker-price";price.textContent=`Desde ${Number(w.precio).toLocaleString("es-CO")} COP por paseo`;
        const choose=document.createElement("button");choose.type="button";choose.className="button button-outline";choose.textContent="Agendar con este paseador →";
        choose.addEventListener("click",()=>{walkerSelect.value=String(w.id);document.querySelector("#reservar")?.scrollIntoView({behavior:"smooth"});});
        card.append(icon,name,zone,price,choose);list.append(card);
      });
      setText(listStatus,`${walkers.length} paseador${walkers.length===1?"":"es"} disponible${walkers.length===1?"":"s"}.`);
    }catch(error){
      list.replaceChildren();const problem=document.createElement("p");problem.className="walker-empty";problem.textContent=error.message;list.append(problem);
      walkerSelect.replaceChildren(new Option("No se pudieron cargar paseadores",""));setText(listStatus,"Revisa que la API esté activa y vuelve a cargar la página.");
    }
  }

  const signup=document.querySelector("#walker-form"), signupFeedback=document.querySelector("#walker-feedback");
  signup?.addEventListener("submit",async e=>{
    e.preventDefault();if(!signup.reportValidity())return;
    const data=Object.fromEntries(new FormData(signup).entries());
    try{
      await api("/paseadores",jsonOptions("POST",{nombre:data.nombre.trim(),telefono:data.telefono.trim(),zona:data.zona.trim(),precio:Number(data.precio)}));
      signup.reset();signupFeedback.textContent="Inscripci\u00f3n guardada. El paseador ya aparece en la lista y se puede elegir al reservar.";signupFeedback.classList.add("is-visible");await loadWalkers();
    }catch(error){signupFeedback.textContent=error.message;signupFeedback.classList.add("is-visible");}
  });

  const date=document.querySelector('input[name="date"]');
  const localDate=()=>{const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);};
  if(date)date.min=localDate();
  const booking=document.querySelector("#booking-form"), bookingFeedback=document.querySelector("#form-feedback");
  booking?.addEventListener("submit",async e=>{
    e.preventDefault();if(!booking.reportValidity())return;
    const d=Object.fromEntries(new FormData(booking).entries());
    const request={dueno:d.owner.trim(),telefono:d.phone.trim(),correo:d.email.trim(),nombre_mascota:d.petName.trim(),tipo_mascota:d.petType,tamano:d.size||"",servicio:d.service,fecha:d.date,hora:d.time,comentarios:(d.comments||"").trim(),paseador_id:Number(d.walkerId)};
    try{
      const saved=await api("/reservas",jsonOptions("POST",request));
      bookingFeedback.textContent=`\u00a1Gracias, ${request.dueno}! Tu cita qued\u00f3 registrada con estado ${saved.estado}. El equipo confirmar\u00e1 los detalles.`;
      bookingFeedback.classList.add("is-visible");booking.reset();if(date)date.min=localDate();
      await loadWalkers();bookingFeedback.scrollIntoView({behavior:"smooth",block:"nearest"});
    }catch(error){bookingFeedback.textContent=error.message;bookingFeedback.classList.add("is-visible");}
  });
  const year=document.querySelector("#current-year");if(year)year.textContent=new Date().getFullYear();
  loadWalkers();
})();
