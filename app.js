{
const $=i=>document.getElementById(i),M=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=String(x).replace(/(\d) (?=[%€])/g,"$1\u00a0");return e};
const lk=(x,u,c)=>{const a=el("a",c,x);if(/^https:\/\//.test(u))a.href=u;a.target="_blank";a.rel="noopener";return a};
const norm=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const dia=f=>{const[a,m,d]=f.split("-");return +d+" de "+M[m-1]+(a==String(new Date().getFullYear())?"":" de "+a)};
let N=[],vis=[],D={},H=null,LIM=60;
/* Línea temporal: cada fecha enlaza con sus normas por id del BOE o, si no hay, por título */
const clave=x=>x.id||x.t,prox={},fichas=new Map(),corta=f=>+f.slice(8)+" "+M[+f.slice(5,7)-1].slice(0,3)+" "+f.slice(0,4);
const marca=e=>{const suave=!matchMedia("(prefers-reduced-motion:reduce)").matches;e.scrollIntoView({behavior:suave?"smooth":"auto",block:"center",inline:"center"});e.tabIndex=-1;e.focus({preventScroll:true});e.classList.remove("aqui");void e.offsetWidth;e.classList.add("aqui")};
function irA(k){const x=N.find(z=>clave(z)==k);if(!x)return;if(!fichas.has(k)){ids.forEach(i=>$(i).value="");$("top").checked=false;$("ano").value=x.f.slice(0,4);filtra();LIM=Math.max(60,vis.indexOf(x)+10);dibujaLista()}const a=fichas.get(k);if(a)marca(a)}
const flechas=()=>{const f=$("fechas"),m=f.scrollWidth-f.clientWidth;$("cant").disabled=f.scrollLeft<4;$("csig").disabled=f.scrollLeft>m-4;document.querySelector(".flechas").hidden=m<4};
const ids=["q","tema","org","est","ano","mias"];
const GOB="Gobierno y ministerios",notas=new Map(),hace=new Map(),recibe=new Map(),est0={marcada:false,estado:null,nota:"",pdfs:[]};let notasOk=true,textos=()=>{};
const nk=x=>x.id||x.pid||x.t,mia=x=>notas.get(nk(x))||est0;
const docs=x=>[...(x.id?[[x.id,""]]:[]),...(x.docs||[]),...(mia(x).pdfs||[])];
const rotulo=(id,n)=>n?(n+(subr.has(id)?" (con tus subrayados)":"")):subr.has(id)?"Abrir PDF con tus subrayados":"Abrir PDF y subrayar";
const boton=(c,t,f)=>{const b=el("button",c,t);b.type="button";b.onclick=()=>f(b);return b};
function cuentaCambios(L){for(const c of L){hace.set(c.norma,(hace.get(c.norma)||0)+c.n);recibe.set(c.afectada,(recibe.get(c.afectada)||0)+c.n)}}
function opciones(){for(const[i,v]of[["tema",N.flatMap(x=>x.tema)],["org",N.map(x=>x.org)],["est",N.map(x=>x.e)]]){const s=$(i),a=s.value;s.length=1;[...new Set(v)].sort((a,b)=>a.localeCompare(b,"es")).forEach(x=>s.append(new Option(x,x)));s.value=a}
 const s=$("ano"),a=s.value,c={};for(const x of N)c[x.f.slice(0,4)]=1+(c[x.f.slice(0,4)]||0);s.replaceChildren(new Option("Todos",""),...Object.keys(c).sort().reverse().map(y=>new Option(y,y)));s.value=a}
function filtra(){
 const w=norm($("q").value).split(/\s+/).filter(Boolean),t=$("tema").value,o=$("org").value,e=$("est").value,k=$("top").checked,y=$("ano").value,m=$("mias").value;
 const pasa=x=>{if(t&&!x.tema.includes(t)||o&&x.org!=o||e&&x.e!=e||k&&x.k!=1||!w.every(p=>x._.includes(p)))return false;if(!m)return true;const z=mia(x);return m=="afecta"?z.marcada:m=="nota"?!!z.nota||docs(x).some(d=>subr.has(d[0])):z.estado==m};
 const T=N.filter(pasa);vis=y?T.filter(x=>x.f.startsWith(y)):T;return T.length-vis.length}
function pinta(){LIM=60;const mas=filtra();dibujaLista(mas)}
function dibujaLista(mas=0){
 $("cuenta").textContent=(vis.length==1?"1 resultado":vis.length.toLocaleString("es-ES")+" resultados")+(H===null&&$("ano").value==""?" (cargando años anteriores…)":"");
 const L=$("lista");L.replaceChildren();fichas.clear();let mes="",P;
 if(!vis.length)L.append(el("p","nada vidrio",$("mias").value?"Aún no tienes normas aquí. Usa los botones «Me afecta», «Estado» o «Añadir nota» de cada norma.":"Ninguna norma coincide. Prueba con otra palabra o quita algún filtro."));
 if(mas&&($("q").value.trim()||!vis.length))L.append(boton("vidrio otros","Hay "+(mas==1?"1 resultado":mas.toLocaleString("es-ES")+" resultados")+" en otros años. Ver todos",()=>{$("ano").value="";pinta()}));
 for(const x of vis.slice(0,LIM)){const m=x.f.slice(0,7);if(m!=mes){mes=m;const h=M[+m.slice(5)-1];P=el("section","panel vidrio");P.append(el("h2","mes",h[0].toUpperCase()+h.slice(1)+" "+m.slice(0,4)));L.append(P)}
  P.append(ficha(x))}
 $("mas").hidden=vis.length<=LIM;$("mas").textContent="Ver más normas (quedan "+(vis.length-LIM).toLocaleString("es-ES")+")"}
function ficha(x){
 const a=el("article",x.k==1?"capa":x.h&&!x.r?"lista":"");fichas.set(clave(x),a);const s=el("div","lado"),c=el("div");
 s.append(el("b","",dia(x.f)),el("span","",x.org),el("br"),el("span","est"+(x.e=="Aprobada"?"":x.e=="No consta derogada"?" g":" x"),x.e));
 c.append(el("h3","",x.t));if(x.n)c.append(el("p","n",x.n));if(x.r)c.append(el("p","r",x.r));
 if(x.clave){const p=el("p");p.append(el("strong","","Plazo o vigencia: "),x.clave+".");c.append(p)}
 if(x.q){const p=el("p");p.append(el("strong","","Afecta a: "),x.q+".");c.append(p)}
 for(const[b,u]of x.voz||[]){const v=el("p","v");v.append("Otras fuentes: ",lk(b,u));c.append(v)}
 const z=el("div","acc");for(const f of prox[clave(x)]||[])s.append(boton("fecha","Próxima fecha: "+corta(f),()=>marca($("f"+f))));
 for(const[id,n]of docs(x))z.append(boton("pdf",rotulo(id,n),b=>abre({id,nombre:n,t:n?x.t+": "+n:x.t},b)));
 if(x.id){const h=hace.get(x.id),r=recibe.get(x.id);z.append(boton("",h?"Ver antes y después ("+h+")":r?"Ver cómo ha cambiado ("+r+")":"Normas relacionadas",()=>detalle(x)))}
 z.append(lk(x.id?"Leer en el BOE ("+x.id+")":"Ver en la web oficial",x.u,"of"));c.append(z,panelMio(x,a));a.append(s,c);return a}
/* Mis normas: marca, estado y nota se guardan en la cuenta de cada persona */
const colaN=new Map();
function apunta(x,cambio,av){const k=nk(x),v={...mia(x),...cambio,clave:k},previo=notas.get(k);notas.set(k,v);av.textContent="Guardando…";
 const p=(colaN.get(k)||Promise.resolve()).then(async()=>{let ok=false;try{ok=(await priv("/rest/v1/buscador_notas?on_conflict=user_id,clave",{method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify([{clave:k,marcada:v.marcada,estado:v.estado,nota:v.nota,pdfs:v.pdfs||[],actualizado:new Date().toISOString()}])})).ok}catch{}
  if(!ok&&notas.get(k)==v)previo?notas.set(k,previo):notas.delete(k);av.textContent=ok?"Guardado":"No se ha podido guardar. Inténtalo de nuevo.";if(ok)setTimeout(()=>{if(av.textContent=="Guardado")av.textContent=""},2500);return ok});
 colaN.set(k,p);return p}
function panelMio(x,art){
 const d=el("div","mia"),av=el("span","avm");av.setAttribute("role","status");
 const pon=()=>{const z=mia(x);af.setAttribute("aria-pressed",z.marcada);af.textContent=z.marcada?"★ Me afecta":"☆ Me afecta";se.value=z.estado||"";nb.textContent=z.nota?"Editar nota":"Añadir nota";nt.textContent=z.nota;nt.hidden=!z.nota||!ta.hidden;art.classList.toggle("marcada",z.marcada)};
 const af=boton("afecta","",async()=>{const p=apunta(x,{marcada:!mia(x).marcada},av);pon();if(!await p)pon()});
 const se=el("select");se.setAttribute("aria-label","Estado de lectura");for(const[v,t]of[["","Sin estado"],["pendiente","Pendiente"],["leida","Leída"]])se.append(new Option(t,v));
 se.onchange=async()=>{const p=apunta(x,{estado:se.value||null},av);pon();if(!await p)pon()};
 const ta=el("textarea");ta.hidden=true;ta.rows=4;ta.maxLength=20000;ta.setAttribute("aria-label","Nota sobre "+x.t);ta.placeholder="Escribe tu nota…";
 const nt=el("p","nota"),ok=boton("pri","Guardar nota",async()=>{const v=ta.value.trim();if(await apunta(x,{nota:v},av)){ta.hidden=ok.hidden=true;pon();nb.focus()}});ok.hidden=true;
 const nb=boton("","",()=>{const ab=ta.hidden;ta.hidden=ok.hidden=!ab;if(ab){ta.value=mia(x).nota;pon();ta.focus()}else pon()});
 d.append(af,se,nb);
 if(!x.id){const f=el("input");f.type="file";f.accept="application/pdf";f.hidden=true;f.onchange=()=>sube(x,f,av,art);d.append(boton("","Subir un PDF",()=>f.click()),f)}
 d.append(av,nt,ta,ok);pon();return d}
async function sube(x,f,av,art){const a=f.files[0];f.value="";if(!a)return;
 if(a.size>40e6){av.textContent="El PDF supera los 40 MB.";return}
 if(await a.slice(0,5).text()!="%PDF-"){av.textContent="Ese archivo no es un PDF.";return}
 av.textContent="Subiendo…";const id="U-"+crypto.randomUUID();
 try{const r=await priv("/storage/v1/object/normativa-pdf/"+id+".pdf",{method:"POST",headers:{"Content-Type":"application/pdf"},body:a});if(!r.ok)throw 0;
  if(await apunta(x,{pdfs:[...(mia(x).pdfs||[]),[id,a.name.replace(/\.pdf$/i,"").slice(0,80)]]},av)){const n=ficha(x);art.replaceWith(n);marca(n)}}
 catch{av.textContent="No se ha podido subir. Inténtalo de nuevo."}}
/* Histórico 2000-2025 */
const estado=r=>r.anulada=="S"?"Anulada":r.derogada=="S"?"Derogada":r.agotada=="S"?"Vigencia agotada":"No consta derogada";
async function historico(){
 try{const T=[];for(let d=0;;d+=1000){const r=await priv("/rest/v1/historico_normas?select=id,f,titulo,nombre,resumen,rango,org,temas,materias,clave,derogada,anulada,agotada,f_derogacion&elec=is.true&order=f.desc,id.desc&limit=1000&offset="+d);if(!r.ok)throw 0;const j=await r.json();T.push(...j);if(j.length<1000)break}
  const ya=new Set(N.map(x=>x.id));
  H=T.filter(r=>!ya.has(r.id)).map(r=>{const e=estado(r),x={h:1,id:r.id,f:r.f,t:r.nombre||r.titulo,n:r.nombre?r.titulo:"",r:r.resumen||"",q:"",clave:r.f_derogacion?"derogada con efectos de "+dia(r.f_derogacion).replace(/^(.*?)( de \d{4})?$/,(m,a)=>a+" de "+r.f_derogacion.slice(0,4)):"",tema:r.temas,org:r.org,e,k:r.clave?1:0,mat:r.materias,voz:[],u:"https://www.boe.es/buscar/doc.php?id="+r.id};x._=norm([x.t,x.n,x.r,x.org,x.id,x.e,x.tema.join(" "),(r.materias||[]).join(" ")].join(" "));return x});
  N=[...N,...H].sort((a,b)=>a.f<b.f?1:a.f>b.f?-1:0);opciones();textos();if($("ano").value!=D.revisado.slice(0,4)||$("q").value)pinta()}
 catch{H=[];if($("ano").value=="")pinta();$("avisoexp").textContent="No se han podido cargar las normas anteriores a "+D.revisado.slice(0,4)+". Vuelve a cargar la página."}}
const C=window.CONFIG,KEY="acceso-normativa";
const api=(p,o={},t)=>fetch(C.url+p,{...o,cache:"no-store",headers:{apikey:C.clave,"Content-Type":"application/json",...(o.headers||{}),...(t?{Authorization:"Bearer "+t}:{})}});
let ses=null;const subr=new Set();
const guarda=j=>{ses={t:j.access_token,r:j.refresh_token};sessionStorage.setItem(KEY,JSON.stringify(ses))};
let renovando=null;
const renueva=()=>renovando||(renovando=(async()=>{const r=await api("/auth/v1/token?grant_type=refresh_token",{method:"POST",body:JSON.stringify({refresh_token:ses.r})});if(!r.ok)return false;guarda(await r.json());return true})().finally(()=>renovando=null));
const priv=async(p,o)=>{let r=await api(p,o,ses.t);if((r.status==401||r.status==400||r.status==403)&&caducada()&&await renueva())r=await api(p,o,ses.t);return r};
const caducada=()=>{try{return JSON.parse(atob(ses.t.split(".")[1].replace(/-/g,"+").replace(/_/g,"/"))).exp*1000<Date.now()+5000}catch{return true}};
const fuera=m=>{sessionStorage.removeItem(KEY);$("app").hidden=true;$("acceso").hidden=false;$("aviso").textContent=m||""};
async function carga(){
 try{const[r,m,o,c]=await Promise.all([priv("/rest/v1/buscador_datos?select=contenido&id=eq.1"),priv("/rest/v1/buscador_subrayados?select=doc&marcas=neq.[]"),priv("/rest/v1/buscador_notas?select=clave,marcada,estado,nota,pdfs"),priv("/rest/v1/buscador_cambios_n?select=norma,afectada,n")]);
  if(r.status==401)return fuera("La sesión ha caducado. Vuelve a entrar.");
  if(!r.ok)throw 0;const f=await r.json();
  if(!f.length)return fuera("Este usuario no tiene permiso para ver el buscador.");
  D=f[0].contenido;if(m.ok)for(const x of await m.json())subr.add(x.doc);notasOk=o.ok;if(o.ok)for(const x of await o.json())notas.set(x.clave,x);if(c.ok)cuentaCambios(await c.json());$("acceso").hidden=true;$("app").hidden=false;inicia();historico()}
 catch{fuera("No se ha podido cargar. Inténtalo de nuevo.")}}
$("entrar").onsubmit=async e=>{e.preventDefault();$("aviso").textContent="Entrando…";
 try{const r=await api("/auth/v1/token?grant_type=password",{method:"POST",body:JSON.stringify({email:$("correo").value.trim(),password:$("clave").value})});
  if(r.status==429)return fuera("Demasiados intentos. Espera unos minutos.");
  if(r.status>=500)throw 0;if(!r.ok)return fuera("Usuario o contraseña incorrectos.");
  $("clave").value="";guarda(await r.json());await carga()}
 catch{fuera("No hay conexión con el servidor. Inténtalo de nuevo.")}};
$("salir").onclick=async()=>{try{await api("/auth/v1/logout?scope=local",{method:"POST"},ses.t)}catch{}sessionStorage.removeItem(KEY);location.reload()};
function inicia(){
 N=D.normas;for(const x of N){if(x.org=="Gobierno y MITECO")x.org=GOB;x._=norm([x.t,x.n,x.r,x.q,x.clave,x.org,x.id,x.tema.join(" ")].join(" "))}
 const n=e=>N.filter(x=>x.e==e).length;
 textos=()=>{const h=N.filter(x=>x.h).length,a=D.revisado.slice(0,4);
  $("intro").textContent=(h?N.length.toLocaleString("es-ES")+" normas y propuestas del sector eléctrico. ":"")+"De "+a+": "+n("Aprobada")+" normas aprobadas y "+n("En trámite")+" propuestas en trámite, resumidas. Revisado el "+dia(D.revisado).replace(/ de \d{4}$/,"")+" de "+a+".";
  $("pie").textContent="Selección hecha a partir de los sumarios del BOE desde el año 2000 y, en "+a+", también de las consultas públicas de la CNMC, el MITECO y Red Eléctrica."};textos();
 const h=new Date(),hoy=[h.getFullYear(),String(h.getMonth()+1).padStart(2,0),String(h.getDate()).padStart(2,0)].join("-");
 const lejos=f=>{const n=Math.round((new Date(f+"T12:00")-new Date(hoy+"T12:00"))/864e5);return n==0?"Hoy":n==1?"Mañana":n<60?"En "+n+" días":"En "+Math.round(n/30.4)+" meses"};
 for(const[f,x,ks=[],tipo=""]of D.fechas.filter(z=>z[0]>=hoy).sort((a,b)=>a[0]<b[0]?-1:1)){const l=el("li",tipo=="Alegaciones"?"aleg":"");l.id="f"+f;
  l.append(el("p","cuando",lejos(f)+(tipo?" · "+tipo:"")),el("h3","",corta(f)),el("p","que",x));
  for(const k of ks){const m=N.find(z=>clave(z)==k);if(!m)continue;(prox[k]||=[]).push(f);const b=el("button","ir",m.t);b.type="button";b.onclick=()=>irA(k);l.append(b)}
  $("fechas").append(l)}
 $("crono").hidden=!$("fechas").children.length;flechas();
 opciones();$("ano").value=D.revisado.slice(0,4);
 pinta()}
$("filtros").onsubmit=e=>e.preventDefault();$("filtros").oninput=e=>{if(e.target.id=="mias"&&e.target.value)$("ano").value="";pinta()};$("top").onchange=pinta;$("mas").onclick=()=>{const n=LIM;LIM+=60;dibujaLista();const a=vis[n]&&fichas.get(clave(vis[n]));if(a){a.tabIndex=-1;a.focus({preventScroll:true})}};
$("fechas").addEventListener("scroll",flechas,{passive:true});addEventListener("resize",flechas);
for(const[i,d]of[["cant",-1],["csig",1]])$(i).onclick=()=>$("fechas").scrollBy({left:d*$("fechas").clientWidth*.75,behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});
$("limpiar").onclick=()=>{ids.forEach(i=>$(i).value="");$("ano").value=D.revisado.slice(0,4);$("top").checked=false;pinta()};
$("copiar").onclick=async()=>{const b=$("copiar"),t=vis.map(x=>"• "+x.t+" ("+x.e.toLowerCase()+", "+dia(x.f)+")\n"+[x.n,x.r].filter(Boolean).join("\n")+(x.clave?"\nPlazo o vigencia: "+x.clave+".":"")+"\n"+x.u).join("\n\n");
 try{await navigator.clipboard.writeText(t);b.textContent="Copiado"}catch{b.textContent="No se pudo copiar"}setTimeout(()=>b.textContent="Copiar",2000)};
addEventListener("pointermove",e=>{if(e.pointerType=="mouse"){const f=$("fondo").style;f.setProperty("--x",e.clientX+"px");f.setProperty("--y",e.clientY+"px")}},{passive:true});
/* Visor de PDF: las marcas se guardan en puntos del PDF */
let V=null;
const aviso=t=>$("vmsg").textContent=t||"";
const AYUDA="Selecciona un texto y elige un color. Para quitar un subrayado, púlsalo y elige «Quitar subrayado».";
async function abre(x,boton){
 const v=V={id:x.id,nombre:x.nombre,boton,marcas:[],esc:0,sel:-1,cola:Promise.resolve()};$("vtit").textContent=x.t;$("hojas").replaceChildren();$("vquita").disabled=true;aviso("Cargando el documento…");$("visor").showModal();
 try{
  const baja=()=>priv("/storage/v1/object/authenticated/normativa-pdf/"+x.id+".pdf");
  let[p,m]=await Promise.all([baja(),priv("/rest/v1/buscador_subrayados?select=marcas&doc=eq."+x.id)]);
  if(V!=v)return;
  if(!p.ok&&x.id.startsWith("BOE-")){aviso("Es la primera vez que abres esta norma. Se está guardando su PDF…");await priv("/functions/v1/pide-pdf",{method:"POST",body:JSON.stringify({id:x.id})});p=await baja();if(V!=v)return}
  if(!p.ok){aviso("Este PDF aún no está guardado. Puedes leerlo en el BOE mientras tanto.");return}
  if(!m.ok)throw 0;
  v.marcas=(await m.json())[0]?.marcas||[];v.bytes=await p.arrayBuffer();
  const L=v.L=await import("./lib/pdf.min.mjs");L.GlobalWorkerOptions.workerSrc=new URL("lib/pdf.worker.min.mjs",location.href).href;
  const d=await L.getDocument({data:v.bytes.slice(0),isEvalSupported:false}).promise;if(V!=v){d.destroy();return}v.doc=d;
  const a=(await d.getPage(1)).getViewport({scale:1});v.base=a;v.esc=Math.min(1.6,($("hojas").clientWidth-28)/a.width);
  monta(v);aviso(AYUDA)
 }catch(e){if(V==v)aviso("No se ha podido abrir el documento. Cierra y vuelve a intentarlo.")}}
function monta(v){
 const H=$("hojas"),pos=H.scrollHeight?H.scrollTop/H.scrollHeight:0;v.obs?.disconnect();H.replaceChildren();v.hojas=[];
 v.obs=new IntersectionObserver(es=>es.forEach(e=>{const h=v.hojas[e.target.dataset.n];e.isIntersecting?dibuja(v,h):h.lista&&!h.ocupada&&(h.lista=false,h.div.replaceChildren())}),{root:H,rootMargin:"900px"});
 for(let n=0;n<v.doc.numPages;n++){const div=el("div","hoja");div.dataset.n=n;div.style.width=v.base.width*v.esc+"px";div.style.height=v.base.height*v.esc+"px";H.append(div);v.hojas.push({div,n});v.obs.observe(div)}
 H.scrollTop=pos*H.scrollHeight}
async function dibuja(v,h){
 if(h.lista)return;h.lista=h.ocupada=true;
 try{const p=await v.doc.getPage(h.n+1),vp=h.vp=p.getViewport({scale:v.esc}),k=Math.min(2,devicePixelRatio||1),c=el("canvas"),t=el("div","textLayer");
 if(V!=v||!h.div.isConnected)return;
 h.div.style.width=vp.width+"px";h.div.style.height=vp.height+"px";h.div.style.setProperty("--scale-factor",v.esc);
 c.width=vp.width*k;c.height=vp.height*k;h.div.replaceChildren(c,t);marcas(v,h);
 await p.render({canvasContext:c.getContext("2d"),viewport:vp,transform:[k,0,0,k,0,0]}).promise;
 await new v.L.TextLayer({textContentSource:await p.getTextContent(),container:t,viewport:vp}).render()}
 catch(e){h.lista=false}finally{h.ocupada=false}}
function marcas(v,h){
 if(!h.vp)return;h.div.querySelectorAll(".marca").forEach(m=>m.remove());
 v.marcas.forEach((m,i)=>{if(m.p==h.n)for(const q of m.r){const[a,b,c,d]=h.vp.convertToViewportRectangle(q),e=el("div","marca"+(i==v.sel?" sel":""));e.style.cssText=`left:${Math.min(a,c)}px;top:${Math.min(b,d)}px;width:${Math.abs(c-a)}px;height:${Math.abs(d-b)}px;background:${m.c}`;h.div.insertBefore(e,h.div.querySelector(".textLayer"))}})}
const repinta=v=>{v.hojas.forEach(h=>h.lista&&marcas(v,h));$("vquita").disabled=v.sel<0};
function salva(v){aviso("Guardando…");const copia=JSON.stringify([{doc:v.id,marcas:v.marcas,actualizado:new Date().toISOString()}]),vacio=!v.marcas.length;
 v.cola=v.cola.then(async()=>{let ok=false;try{ok=(await priv("/rest/v1/buscador_subrayados?on_conflict=user_id,doc",{method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=minimal"},body:copia})).ok}catch{}
  if(ok){vacio?subr.delete(v.id):subr.add(v.id);v.boton.textContent=rotulo(v.id,v.nombre)}
  v.mal=!ok;if(V==v)aviso(ok?"Subrayados guardados.":"No se ha podido guardar. Comprueba la conexión y subraya de nuevo.")})}
function subraya(color){
 const v=V,s=getSelection();if(!v?.doc)return;if(!s.rangeCount||s.isCollapsed){aviso("Primero selecciona un texto del documento.");return}
 const g=s.getRangeAt(0),nuevas=[];
 for(const h of v.hojas){if(!h.lista||!h.vp||!g.intersectsNode(h.div))continue;const o=h.div.getBoundingClientRect(),R=[],T=[];
  for(const e of h.div.querySelectorAll(".textLayer span")){if(!e.firstChild||e.firstChild.nodeType!=3||!g.intersectsNode(e))continue;
   const z=document.createRange();z.selectNodeContents(e);if(e.contains(g.startContainer))z.setStart(g.startContainer,g.startOffset);if(e.contains(g.endContainer))z.setEnd(g.endContainer,g.endOffset);T.push(z.toString());
   for(const q of z.getClientRects())if(q.width>1&&q.height>1){const[a,b]=h.vp.convertToPdfPoint(q.left-o.left,q.top-o.top),[c,d]=h.vp.convertToPdfPoint(q.right-o.left,q.bottom-o.top);R.push([a,b,c,d].map(n=>Math.round(n*10)/10))}}
  if(R.length)nuevas.push({p:h.n,c:color,r:R,t:T.join(" ").replace(/\s+/g," ").trim()})}
 if(!nuevas.length){aviso("Primero selecciona un texto del documento.");return}
 v.marcas.push(...nuevas);v.sel=-1;s.removeAllRanges();repinta(v);salva(v)}
document.querySelectorAll(".col").forEach(b=>{b.onpointerdown=e=>e.preventDefault();b.onclick=()=>subraya(b.dataset.c)});
$("hojas").onclick=e=>{const v=V,d=e.target.closest(".hoja");if(!v?.doc||!d||!getSelection().isCollapsed)return;const h=v.hojas[d.dataset.n];if(!h.vp)return;const o=d.getBoundingClientRect(),[x,y]=h.vp.convertToPdfPoint(e.clientX-o.left,e.clientY-o.top);
 v.sel=v.marcas.findLastIndex(m=>m.p==h.n&&m.r.some(q=>x>=Math.min(q[0],q[2])&&x<=Math.max(q[0],q[2])&&y>=Math.min(q[1],q[3])&&y<=Math.max(q[1],q[3])));repinta(v)};
$("vquita").onclick=()=>{const v=V;if(v.sel<0)return;v.marcas.splice(v.sel,1);v.sel=-1;repinta(v);salva(v)};
const zoom=f=>{const v=V;if(!v?.doc)return;v.esc=Math.max(.4,Math.min(3,v.esc*f));monta(v)};
$("vmas").onclick=()=>zoom(1.2);$("vmenos").onclick=()=>zoom(1/1.2);
$("vcierra").onclick=()=>$("visor").close();
$("visor").onclose=()=>{const v=V;V=null;v?.obs?.disconnect();v?.doc?.destroy();$("hojas").replaceChildren()};
$("vbaja").onclick=async()=>{const v=V;if(!v?.bytes)return;aviso("Preparando la descarga…");
 try{let b=v.bytes;if(v.marcas.length){if(!window.PDFLib)await new Promise((s,n)=>{const e=el("script");e.src="lib/pdf-lib.min.js";e.onload=s;e.onerror=n;document.head.append(e)});
  const d=await PDFLib.PDFDocument.load(v.bytes,{ignoreEncryption:true}),P=d.getPages();
  for(const m of v.marcas){const n=parseInt(m.c.slice(1),16);for(const q of m.r)P[m.p].drawRectangle({x:Math.min(q[0],q[2]),y:Math.min(q[1],q[3]),width:Math.abs(q[2]-q[0]),height:Math.abs(q[3]-q[1]),color:PDFLib.rgb((n>>16)/255,(n>>8&255)/255,(n&255)/255),blendMode:PDFLib.BlendMode.Multiply})}
  b=await d.save()}
  const u=URL.createObjectURL(new Blob([b],{type:"application/pdf"})),a=el("a");a.href=u;a.download=v.id+(v.marcas.length?"-subrayado":"")+".pdf";a.click();setTimeout(()=>URL.revokeObjectURL(u),60000);aviso(v.marcas.length?"Descargado con tus subrayados.":"Descargado.")}
 catch(e){aviso("No se ha podido preparar la descarga.")}};
/* Antes y después: comparación por párrafos y, dentro de cada uno, por palabras */
function lcs(a,b){const n=a.length,m=b.length;if(n*m>3e6)return null;const W=m+1,T=new Uint16Array((n+1)*W);for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)T[i*W+j]=a[i]===b[j]?T[(i+1)*W+j+1]+1:Math.max(T[(i+1)*W+j],T[i*W+j+1]);
 const o=[];let i=0,j=0;while(i<n&&j<m)a[i]===b[j]?o.push([0,i++,j++]):T[(i+1)*W+j]>=T[i*W+j+1]?o.push([-1,i++]):o.push([1,,j++]);while(i<n)o.push([-1,i++]);while(j<m)o.push([1,,j++]);return o}
const palabras=s=>s.match(/[\p{L}\p{N}]+|\s+|[^\p{L}\p{N}\s]/gu)||[];
const parecido=(a,b)=>{const A=new Set(a.toLowerCase().match(/[\p{L}\p{N}]+/gu)),B=new Set(b.toLowerCase().match(/[\p{L}\p{N}]+/gu));let c=0;for(const x of A)if(B.has(x))c++;return 2*c/(A.size+B.size||1)};
function compara(a,b){
 const P=a?a.split("\n"):[],Q=b?b.split("\n"):[],ops=lcs(P,Q)||[...P.map((_,i)=>[-1,i]),...Q.map((_,j)=>[1,,j])],F=[];
 for(let k=0;k<ops.length;){if(!ops[k][0]){F.push([P[ops[k][1]],P[ops[k][1]],0]);k++;continue}
  const d=[],s=[];while(k<ops.length&&ops[k][0]){ops[k][0]<0?d.push(P[ops[k][1]]):s.push(Q[ops[k][2]]);k++}
  let i=0,j=0;while(i<d.length&&j<s.length){if(parecido(d[i],s[j])>.45){F.push([d[i++],s[j++],2]);continue}
   if(s.slice(j+1).some(z=>parecido(d[i],z)>.45))F.push([null,s[j++],1]);else F.push([d[i++],null,-1])}
  while(i<d.length)F.push([d[i++],null,-1]);while(j<s.length)F.push([null,s[j++],1])}
 return F}
function resalta(a,b){const A=palabras(a),B=palabras(b),o=lcs(A,B),p=el("p"),q=el("p");if(!o){p.append(el("del","",a));q.append(el("ins","",b));return[p,q]}
 const echa=(n,t,x)=>{const u=n.lastChild;if(u&&(u.tagName||"")==(t||""))u.textContent+=x;else if(t){const e=document.createElement(t);e.textContent=x;n.append(e)}else n.append(document.createTextNode(x))};
 for(const[t,i,j]of o){if(!t){echa(p,"",A[i]);echa(q,"",A[i])}else t<0?echa(p,"DEL",A[i]):echa(q,"INS",B[j])}return[p,q]}
function tabla(c){
 const F=compara(c.antes||"",c.despues||""),t=el("div","dif");t.append(el("h5","","Antes"),el("h5","","Después"));
 for(let i=0;i<F.length;){if(!F[i][2]){let j=i;while(j<F.length&&!F[j][2])j++;if(j-i>2){const d=el("details","igual");d.append(el("summary","",(j-i)+" párrafos sin cambios"));for(let k=i;k<j;k++)d.append(el("p","",F[k][0]));t.append(d)}else for(let k=i;k<j;k++)t.append(el("p","",F[k][0]),el("p","",F[k][1]));i=j;continue}
  const[a,b,m]=F[i++];if(m==2)t.append(...resalta(a,b));else{const p=el("p"),q=el("p");a!=null?p.append(el("del","",a)):p.append(el("span","vacio",c.antes==null?"No existía":"—"));b!=null?q.append(el("ins","",b)):q.append(el("span","vacio","Se suprime"));t.append(p,q)}}
 return t}
const refN=(id,t)=>{const x=N.find(z=>z.id==id);if(x)return boton("enlace",t||x.t,()=>{$("detalle").close();irA(id)});return /^BOE-A-/.test(id)?lk(t||id,"https://www.boe.es/buscar/doc.php?id="+id):el("span","",t||id)};
let abierto=0;
async function detalle(x){
 const yo=++abierto,B=$("dcuerpo");$("dtit").textContent=x.t;B.replaceChildren(el("p","","Cargando…"));$("detalle").showModal();
 try{const col="norma,afectada,bloque,titulo,orden,vigor",[a,b,h]=await Promise.all([priv("/rest/v1/buscador_cambios?select="+col+"&norma=eq."+x.id+"&order=afectada.desc,orden"),priv("/rest/v1/buscador_cambios?select="+col+"&afectada=eq."+x.id+"&order=vigor.desc.nullslast,norma,orden"),priv("/rest/v1/historico_normas?select=antes,despues&id=eq."+x.id)]);
  if(!a.ok||!b.ok||!h.ok)throw 0;const A=await a.json(),R=await b.json(),r=(await h.json())[0]||{antes:[],despues:[]};if(yo!=abierto)return;
  const nom=await titulos([...new Set([...A.map(c=>c.afectada),...R.map(c=>c.norma)])]);if(yo!=abierto)return;
  B.replaceChildren();
  const grupo=(tit,sub,L,k)=>{if(!L.length)return;const s=el("section","vidrio");s.append(el("h3","",tit),el("p","n",sub));const G=new Map();for(const c of L)G.has(c[k])?G.get(c[k]).push(c):G.set(c[k],[c]);
   for(const[id,cs]of G){const g=el("div","gnorma"),h=el("h4");h.append(refN(id,nom.get(id)));g.append(h);if(cs[0].vigor&&k=="norma")g.append(el("p","n","En vigor desde el "+corta(cs[0].vigor)));
    for(const c of cs){const d=el("details","cambio");d.append(el("summary","",c.titulo||c.bloque));d.ontoggle=async()=>{if(!d.open||d.dataset.ok)return;d.dataset.ok=1;const m=el("p","","Cargando…");d.append(m);
      try{const z=await priv("/rest/v1/buscador_cambios?select=antes,despues&norma=eq."+c.norma+"&afectada=eq."+c.afectada+"&bloque=eq."+encodeURIComponent(c.bloque));if(!z.ok)throw 0;const y=(await z.json())[0];m.replaceWith(tabla(y))}catch{m.textContent="No se ha podido cargar. Cierra y vuelve a abrir este artículo.";delete d.dataset.ok}};g.append(d)}
    s.append(g)}
   B.append(s)};
  grupo("Qué cambia esta norma","Pulsa un artículo para comparar el texto anterior con el nuevo. Sale del texto consolidado del BOE.",A,"afectada");
  grupo("Cambios que ha recibido","Modificaciones hechas por otras normas del buscador.",R,"norma");
  const lista=(tit,L)=>{if(!L?.length)return;const s=el("section","vidrio"),u=el("ul","refs");s.append(el("h3","",tit));for(const q of L){const l=el("li");const p=(q.p||"").toLowerCase();l.append(el("strong","",p.charAt(0).toUpperCase()+p.slice(1)+" "),refN(q.id,q.t||q.id));u.append(l)}s.append(u);B.append(s)};
  lista("Normas anteriores a las que afecta o que cita",r.antes);lista("Normas posteriores que la afectan",r.despues);
  if(x.mat?.length){const s=el("section","vidrio");s.append(el("h3","","Materias del BOE"),el("p","",x.mat.join(", ")+"."));B.append(s)}
  if(!B.children.length)B.append(el("p","","El BOE no recoge relaciones con otras normas."))}
 catch{if(yo==abierto)B.replaceChildren(el("p","","No se ha podido cargar. Cierra y vuelve a intentarlo."))}}
async function titulos(L){const m=new Map(),f=[];for(const id of L){const x=N.find(z=>z.id==id);x?m.set(id,x.t):f.push(id)}
 for(let i=0;i<f.length;i+=80){const r=await priv("/rest/v1/historico_consolidadas?select=id,titulo&id=in.("+f.slice(i,i+80).join(",")+")");if(r.ok)for(const z of await r.json())if(z.titulo)m.set(z.id,z.titulo)}return m}
$("dcierra").onclick=()=>$("detalle").close();$("detalle").onclose=()=>{abierto++;$("dcuerpo").replaceChildren()};
/* Exportar lo que se ve en pantalla, con notas y subrayados */
const COL={"#ffe45c":"Amarillo","#a6eb8a":"Verde","#ffb3cf":"Rosa"};
async function exporta(tipo){
 const a=$("avisoexp"),L=vis;if(!L.length){a.textContent="No hay normas que exportar.";return}a.textContent="Preparando el archivo…";
 try{const r=await priv("/rest/v1/buscador_subrayados?select=doc,marcas&marcas=neq.[]");if(!r.ok)throw 0;const S=new Map((await r.json()).map(z=>[z.doc,z.marcas]));
  if(!window.fflate)await new Promise((s,n)=>{const e=el("script");e.src="lib/fflate.js";e.onload=s;e.onerror=n;document.head.append(e)});
  const m=await import("./exporta.js?v=1");
  const filas=L.map(x=>{const z=mia(x);return{f:x.f,t:x.t,n:x.n,r:x.r,org:x.org,e:x.e,tema:x.tema.join(", "),clave:x.clave||"",q:x.q||"",id:x.id||"",u:x.u,afecta:z.marcada,estado:z.estado=="leida"?"Leída":z.estado=="pendiente"?"Pendiente":"",nota:z.nota||"",
   sub:docs(x).flatMap(([d,n])=>(S.get(d)||[]).map(q=>({p:q.p+1,c:q.c.slice(1),cn:COL[q.c]||"",t:q.t||"(sin texto)",d:n})))}});
  const b=m[tipo](filas),u=URL.createObjectURL(b),h=el("a");h.href=u;const o=new Date();h.download="normativa-electrica-"+[o.getFullYear(),String(o.getMonth()+1).padStart(2,0),String(o.getDate()).padStart(2,0)].join("-")+(tipo=="excel"?".xlsx":".docx");h.click();setTimeout(()=>URL.revokeObjectURL(u),60000);
  a.textContent=(L.length==1?"Exportada 1 norma":"Exportadas "+L.length.toLocaleString("es-ES")+" normas")+" con tus notas y subrayados."}
 catch(e){a.textContent="No se ha podido preparar el archivo. Inténtalo de nuevo."}}
$("xls").onclick=()=>exporta("excel");$("doc").onclick=()=>exporta("word");
try{ses=JSON.parse(sessionStorage.getItem(KEY))}catch{}if(ses?.t)carga();
}
