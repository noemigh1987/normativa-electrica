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
const flechas=()=>{const f=$("fechas"),m=f.scrollWidth-f.clientWidth;$("cant").disabled=f.scrollLeft<4;$("csig").disabled=f.scrollLeft>m-4;document.querySelector(".flechas").hidden=m<4};
const ids=["q","tema","org","ano","est","mias"];
const GOB="Gobierno y ministerios",notas=new Map(),hace=new Map(),recibe=new Map(),est0={marcada:false,estado:null,nota:"",pdfs:[]};let notasOk=true,textos=()=>{};
/* Todo es compartido: notas, marcas y subrayados de las demás personas con acceso, solo para leer */
let otros=[];const deOtros=new Map(),subO=new Map();
async function traeOtros(){const z=await rpc("compartido",{}),mete=(M,k,v)=>M.has(k)?M.get(k).push(v):M.set(k,[v]);otros=z.otros;deOtros.clear();subO.clear();for(const n of z.notas)mete(deOtros,n.clave,n);for(const q of z.sub||[])mete(subO,q.doc,q)}
const ajenos=x=>{const G=new Map(),de=n=>{G.has(n)||G.set(n,{de:n,sub:[]});return G.get(n)};for(const n of deOtros.get(nk(x))||[])Object.assign(de(n.de),n);for(const[d,t]of docs(x))for(const q of subO.get(d)||[])for(const m of q.marcas)de(q.de).sub.push({...m,d:t,doc:d});return[...G.values()]};
const ampl=new Set(),nk=x=>x.id||x.pid||x.t,mia=x=>notas.get(nk(x))||est0;
const docs=x=>[...(x.id?[[x.id,""]]:[]),...(x.docs||[]),...(mia(x).pdfs||[]),...(deOtros.get(nk(x))||[]).flatMap(o=>(o.pdfs||[]).map(([i,n])=>[i,n+" (de "+o.de+")"]))].filter((d,i,L)=>L.findIndex(e=>e[0]==d[0])==i);
const rotulo=(id,n)=>{const m=subr.get(id),c=m&&"con tus "+[m.some(z=>z.r.length)?"subrayados":"",m.some(z=>z.n)?"notas":""].filter(Boolean).join(" y ");return n?n+(c?" ("+c+")":""):c?"Abrir PDF "+c:"Abrir PDF, subrayar y anotar"};
const boton=(c,t,f)=>{const b=el("button",c,t);b.type="button";b.onclick=()=>f(b);return b};
function cuentaCambios(L){for(const c of L){hace.set(c.norma,(hace.get(c.norma)||0)+c.n);recibe.set(c.afectada,(recibe.get(c.afectada)||0)+c.n)}}
function opciones(){for(const[i,v]of[["tema",N.flatMap(x=>x.tema)],["org",N.map(x=>x.org)]]){const s=$(i),a=s.value;s.length=1;[...new Set(v)].sort((a,b)=>a.localeCompare(b,"es")).forEach(x=>s.append(new Option(x,x)));s.value=a}
 const s=$("ano"),a=s.value,c={};for(const x of N)c[x.f.slice(0,4)]=1+(c[x.f.slice(0,4)]||0);s.replaceChildren(new Option("Todos",""),...Object.keys(c).sort().reverse().map(y=>new Option(y,y)));s.value=a}
/* Orden: tres pestañas por situación; en las dos últimas, por tema y con cada norma junto a las que la modifican */
const PEST=[["ultimas","Últimas publicadas"],["tramite","En trámite"],["aprobadas","Aprobadas"],["fuera","Ya no vigentes"],["fecha","Todo por fecha"],["texto","Dentro del texto"]];
const TEMAS=["Autoconsumo y comunidades","Acceso y conexión","Territorios no peninsulares","Nuclear","Factura y consumidores","Renovables y almacenamiento","Fiscalidad","Industria y eficiencia","Redes","Mercado y operación","General"];
const ORDEN=["Factura y consumidores","Autoconsumo y comunidades","Acceso y conexión","Renovables y almacenamiento","Redes","Mercado y operación","Industria y eficiencia","Territorios no peninsulares","Fiscalidad","Nuclear","General"];
let pest="ultimas",hijos=new Map(),porId=new Map(),jefe=new Map(),ediciones=new Map(),pasan=new Set(),hayFiltro=false;const abiertos=new Set(),cuantas=new Map();
const temaDe=x=>x.h?TEMAS.find(t=>x.tema.includes(t))||x.tema[0]:x.tema[0];
const muerta=x=>/^(Derogada|Anulada|Vigencia agotada)$/.test(x.e)&&!(x.id=="BOE-A-2026-4667");
const despues=(a,b)=>a.f>b.f||a.f==b.f&&a.id>b.id;
function enlaza(){
 porId=new Map(N.filter(x=>x.id).map(x=>[x.id,x]));hijos=new Map();jefe=new Map();ediciones=new Map();const S=new Map();
 for(const x of N){for(const[id,v]of x.toca||[]){const b=porId.get(id);if(!b||!despues(x,b))continue;hijos.has(b)||hijos.set(b,[]);hijos.get(b).push([x,v]);if(x.solo&&x.k!=1){const j=jefe.get(x)||[];j.push(b);jefe.set(x,j)}}
  if(x.serie){S.has(x.serie)||S.set(x.serie,[]);S.get(x.serie).push(x)}}
 for(const L of hijos.values())L.sort((a,b)=>despues(a[0],b[0])?-1:1);
 /* Las que salen cada año: manda la última y las anteriores van debajo */
 for(const L of S.values()){const P=L.filter(x=>!jefe.has(x));if(P.length<3)continue;P.sort((a,b)=>despues(a,b)?-1:1);ediciones.set(P[0],P.slice(1));for(const x of P.slice(1))jefe.set(x,[P[0]])}}
const raices=(x,v=new Set())=>{if(v.has(x))return[];v.add(x);const j=jefe.get(x);return j?[...new Set(j.flatMap(b=>raices(b,v)))]:[x]};
const lugar=x=>{if(x.e=="En trámite")return"tramite";const R=raices(x);return(R.length?R:[x]).some(r=>!muerta(r))?"aprobadas":"fuera"};
const cumple=(x,t,o,k,y,m)=>{if(t&&!x.tema.includes(t)||o&&x.org!=o||k&&x.k!=1||y&&!x.f.startsWith(y))return false;if(!m)return true;const z=mia(x);return(!m.a||z.marcada)&&(!m.e||(m.e=="sin"?!z.estado:z.estado==m.e))&&(!m.n||(m.n=="ajena"?ajenos(x).length>0:!!z.nota||docs(x).some(d=>subr.has(d[0]))))};
/* Buscar dentro del texto oficial: la base devuelve las normas con coincidencias y aquí se ordenan */
let txt={q:"",r:null,mal:false},espera=0,pedido=0;
const consulta=()=>{const q=$("q").value.trim();return q.length>2?q:""};
const rpc=async(f,b)=>{const r=await priv("/rest/v1/rpc/"+f,{method:"POST",body:JSON.stringify(b)});if(!r.ok)throw 0;return r.json()};
function buscaTexto(q){if(txt.q==q)return;txt={q,r:null,mal:false};clearTimeout(espera);const yo=++pedido;
 espera=setTimeout(async()=>{let r=null;try{r=new Map((await rpc("busca_texto",{q})).map(([i,a,b])=>[i,[a,b]]))}catch{}if(yo!=pedido)return;txt={q,r,mal:!r};
  if(consulta()!=q)return;if(pest=="texto"){LIM=60;filtra();dibuja1()}else{const a=vis;filtra();vis=a}},450)}
function textoOrden(G,w,t,o,k,y,m){const L=[];for(const x of N){const h=x.id&&txt.r.get(x.id);if(h&&cumple(x,t,o,k,y,m))L.push([x,(w.every(p=>norm(x.t).includes(p))?6:0)+Math.min(h[1],5)*2+(muerta(x)?-6:0)+(x.k==1?4:0)+Math.log2(1+h[0])+(+x.f.slice(0,4)-2000)/15])}
 return L.sort((a,b)=>b[1]-a[1]).map(z=>z[0])}
const pon=(p,s)=>{s.split(/⟦|⟧/).forEach((z,i)=>z&&p.append(i%2?el("mark","",z):z));return p};
function porTexto(L){const q=txt.q,V=[...vis];let n=0;
 L.append(el("p","guia","Normas que dicen eso en sus artículos. Pulsa un artículo para leerlo entero. Para buscar una frase exacta, ponla entre comillas."));
 const P=el("section","panel vidrio"),b=boton("otros","",()=>sigue());P.append(b);L.append(P);
 async function sigue(){const X=V.slice(n,n+=15),C=X.map(x=>{const a=el("article","hallazgo"),s=el("div","lado"),c=el("div");s.append(el("b","",dia(x.f)),el("span","",x.org),el("br"),el("span","est"+(x.e=="Aprobada"?"":x.e=="No consta derogada"?" g":" x"),x.e));
   const h=txt.r.get(x.id)[0];c.append(el("h3","",x.t),el("p","n",h==1?"1 artículo o apartado":h+" artículos o apartados"));const z=el("div");z.append(el("p","n","Cargando…"));const k=el("div","acc");k.append(boton("","Ver la norma",()=>irA(clave(x))));if(ampl.has(nk(x)))k.append(boton("","Resumen ampliado",()=>ampliado(x)));c.append(z,k);a.append(s,c);return[x,a,z]});
  b.before(...C.map(z=>z[1]));b.hidden=n>=V.length;b.textContent="Ver más normas (quedan "+(V.length-n).toLocaleString("es-ES")+")";
  try{const T=await rpc("busca_trozos",{q,ids:X.map(x=>x.id),por:3});
   for(const[x,,z]of C){z.replaceChildren();for(const t of T.filter(t=>t.id==x.id)){const e=boton("trozo","",()=>articulo(x,t,q));e.append(el("b","",t.titulo||"Texto"),pon(el("span"),t.trozo));z.append(e)}
    const h=txt.r?.get(x.id)?.[0];if(h>3)z.append(el("p","n","Se muestran los 3 más parecidos de "+h+"."))}}
  catch{for(const[,,z]of C)z.replaceChildren(el("p","n","No se ha podido cargar este texto."))}}
 sigue()}
async function articulo(x,t,q){const yo=++abierto,B=$("dcuerpo");$("dtit").textContent=x.t;B.replaceChildren(el("p","","Cargando…"));if(!$("detalle").open)$("detalle").showModal();
 try{const a=(await rpc("lee_articulo",{q,p_id:x.id,p_n:t.n}))[0];if(yo!=abierto)return;if(!a)throw 0;const s=el("section","vidrio leer");s.append(el("h3","",a.titulo||"Texto"),el("p","n",a.fuente=="c"?"Texto consolidado del BOE, con las modificaciones ya incorporadas.":"Texto tal como se publicó. No incluye cambios posteriores."));
  for(const z of a.texto.split("\n"))if(z.trim())s.append(pon(el("p"),z));
  const k=el("div","acc");k.append(lk("Abrir en el BOE",a.fuente=="c"?"https://www.boe.es/buscar/act.php?id="+x.id+(a.bloque?"#"+a.bloque:""):"https://www.boe.es/buscar/doc.php?id="+x.id,"of"),boton("","Ver la norma",()=>{$("detalle").close();irA(clave(x))}));s.append(k);B.replaceChildren(s);B.scrollTop=0;B.querySelector("mark")?.scrollIntoView({block:"center"})}
 catch{if(yo==abierto)B.replaceChildren(el("p","","No se ha podido cargar. Cierra y vuelve a intentarlo."))}}
function filtra(){
 const w=norm($("q").value).split(/\s+/).filter(Boolean),t=$("tema").value,o=$("org").value,k=$("top").checked,y=$("ano").value,m=$("afe").checked||$("est").value||$("mias").value?{a:$("afe").checked,e:$("est").value,n:$("mias").value}:null;hayFiltro=!!(w.length||t||o||k||y||m);
 const T=N.filter(x=>w.every(p=>x._.includes(p))&&cumple(x,t,o,k,y,m));
 const lim=new Date(D.revisado+"T12:00");lim.setDate(lim.getDate()-30);const desde=lim.toISOString().slice(0,10);
 const G={ultimas:T.filter(x=>x.e!="En trámite"&&x.f>=desde),tramite:[],aprobadas:[],fuera:[],fecha:T};for(const x of T)G[lugar(x)].push(x);
 const Q=consulta(),bt=$("p-texto");bt.hidden=!Q;$("pest").classList.toggle("seis",!!Q);if(!Q&&pest=="texto")pest="ultimas";
 G.texto=Q&&txt.q==Q&&txt.r?textoOrden(G,w,t,o,k,y,m):[];if(Q)buscaTexto(Q);
 for(const[p,n]of PEST){const b=$("p-"+p);b.querySelector("span").textContent=p=="texto"&&Q&&!(txt.q==Q&&txt.r)?(txt.q==Q&&txt.mal?"Error":"Buscando…"):G[p].length.toLocaleString("es-ES");b.setAttribute("aria-pressed",p==pest)}
 vis=G[pest];pasan=new Set(T);return G}
function pinta(){LIM=60;cuantas.clear();const G=filtra();
 if(hayFiltro&&!vis.length){const p=PEST.find(([p])=>G[p].length);if(p){pest=p[0];filtra()}else if(consulta()&&!txt.r&&!txt.mal){pest="texto";filtra()}}
 dibuja1()}
function dibuja1(){
 $("cuenta").textContent=(vis.length==1?"1 resultado":vis.length.toLocaleString("es-ES")+" resultados")+(H===null?" (cargando años anteriores…)":"");$("mas").hidden=true;
 const L=$("lista");L.replaceChildren();fichas.clear();
 if(pest=="texto"&&!(txt.q==consulta()&&txt.r)){L.append(el("p","nada vidrio",txt.mal?"No se ha podido buscar dentro del texto. Inténtalo de nuevo o usa palabras más concretas.":"Buscando dentro del texto de las normas…"));return}
 if(!vis.length){L.append(el("p","nada vidrio",$("afe").checked||$("est").value||$("mias").value?"Ninguna norma cumple estos filtros. Se asignan en cada norma con los botones «Me afecta», «Estado» y «Añadir nota».":"Ninguna norma coincide. Prueba con otra palabra o quita algún filtro."));return}
 pest=="ultimas"?ultimas(L):pest=="tramite"?tramite(L):pest=="fecha"?porFecha(L):pest=="texto"?porTexto(L):porTemas(L)}
function ultimas(L){let d="",P;const S=["Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"];
 L.append(el("p","guia","Normas publicadas en los últimos 30 días, de la más reciente a la más antigua."));
 for(const x of[...vis].sort((a,b)=>a.f<b.f?1:a.f>b.f?-1:0)){if(x.f!=d){d=x.f;P=el("section","panel vidrio");P.append(el("h2","mes",S[new Date(d+"T12:00").getDay()]+", "+dia(d)));L.append(P)}P.append(ficha(x))}}
function tramite(L){
 const pl=x=>(prox[clave(x)]||[]).filter(f=>D.fechas.some(z=>z[0]==f&&z[3]=="Alegaciones"&&(z[2]||[]).includes(clave(x)))).sort()[0];
 const A=vis.filter(pl).sort((a,b)=>pl(a)<pl(b)?-1:1),B=vis.filter(x=>!pl(x));
 for(const[t,s,X]of[["Plazo abierto para alegaciones","Primero, las que antes se cierran.",A],["Pendientes de aprobar","Sin plazo de alegaciones abierto.",B]])if(X.length){const P=el("section","panel vidrio");P.append(el("h2","mes",t),el("p","sub",s),...X.map(x=>ficha(x)));L.append(P)}}
function porTemas(L){
 const G=new Map();for(const x of vis)for(const r of raices(x)){if((muerta(r)?"fuera":"aprobadas")!=pest)continue;const t=$("tema").value||temaDe(r);G.has(t)||G.set(t,new Set());G.get(t).add(r)}
 const ult=r=>{let f=r.f;for(const[h]of hijos.get(r)||[])if(h.f>f)f=h.f;return f};
 for(const t of[...G.keys()].sort((a,b)=>(ORDEN.indexOf(a)+99)%99-(ORDEN.indexOf(b)+99)%99)){
  const R=[...G.get(t)].map(r=>[r,ult(r)]).sort((a,b)=>a[1]<b[1]?1:-1).map(z=>z[0]),anual=R.filter(r=>ediciones.has(r)&&r.k!=1),juez=R.filter(r=>r.org=="Tribunales"&&!anual.includes(r)),res=R.filter(r=>!anual.includes(r)&&!juez.includes(r)),
   gordas=res.filter(r=>r.k==1||hijos.has(r)||/^(Ley|Ley Foral|Real Decreto|Real Decreto-ley|Decreto-ley|Circular)$/.test(r.rango||"")||!r.h),resto=res.filter(r=>!gordas.includes(r));
  const d=el("details","panel vidrio tema"),s=el("summary");const u=R.reduce((a,r)=>ult(r)>a?ult(r):a,"");
  s.append(el("h2","",t),el("p","sub",(R.length==1?"1 norma":R.length.toLocaleString("es-ES")+" normas")+". Último cambio: "+corta(u)));d.append(s);L.append(d);
  const llena=()=>{if(d.dataset.ok)return;d.dataset.ok=1;const c=el("div");d.append(c);trozo(c,gordas,t+"|g");
   for(const[n,X,k]of[["Se repiten cada año o cada trimestre",anual,"a"],["Otras órdenes y resoluciones",resto,"o"],["Sentencias y recursos",juez,"j"]])if(X.length){const g=el("details","grupoz"),h=el("summary","",n+" ("+X.length.toLocaleString("es-ES")+")");g.append(h);const z=el("div");g.append(z);const ll=()=>{if(!z.dataset.ok){z.dataset.ok=1;trozo(z,X,t+"|"+k)}};g.ontoggle=()=>g.open&&ll();g.dataset.k=k;g._llena=ll;d.append(g);if(hayFiltro&&vis.length<=40||!gordas.length&&X.length<10){g.open=true;ll()}}};
  d._llena=llena;d.dataset.t=t;d.ontoggle=()=>{if(d.open){llena();abiertos.add(t)}else abiertos.delete(t)};
  if(abiertos.has(t)||hayFiltro&&(vis.length<=60||G.size==1)){d.open=true;llena()}}}
/* Pinta una lista larga por tramos de 20 */
function trozo(c,X,k){let n=0;const b=boton("otros","",()=>sigue()),sigue=(m=20)=>{const v=X.slice(n,n+m).map(x=>ficha(x));n+=v.length;b.before(...v);b.hidden=n>=X.length;b.textContent="Ver más (quedan "+(X.length-n)+")"};c.append(b);c._hasta=x=>{const i=X.indexOf(x);if(i>=n)sigue(i-n+1);return i>=0};sigue()}
/* Debajo de cada norma: las que la modifican y sus ediciones anteriores */
function familia(x){
 const O=[];const fila=(y,v)=>{const d=el("details","hija"),s=el("summary");s.append(el("b","",corta(y.f)),el("span","verbo",v),el("span","",y.t));d.append(s);d._x=y;d._llena=()=>{if(!d.dataset.ok){d.dataset.ok=1;d.append(ficha(y))}};d.ontoggle=()=>d.open&&d._llena();return d};
 const bloque=(t,L)=>{if(!L.length)return;const F=hayFiltro?L.filter(z=>pasan.has(z[0])):[],ver=hayFiltro&&!pasan.has(x)?F:L;if(!ver.length)return;const g=el("details","familia"),s=el("summary","",t+" ("+ver.length+")");g.append(s);const ll=()=>{if(!g.dataset.ok){g.dataset.ok=1;g.append(...ver.map(z=>fila(...z)))}};g._llena=ll;g.ontoggle=()=>g.open&&ll();if(F.length&&!pasan.has(x)&&F.length<=10){g.open=true;ll()}O.push(g)};
 bloque("Normas que la modifican o desarrollan",(hijos.get(x)||[]).filter(z=>!/Sentencia|Recurso|Votación/.test(z[1])));
 bloque("Sentencias, recursos y votaciones",(hijos.get(x)||[]).filter(z=>/Sentencia|Recurso|Votación/.test(z[1])));
 bloque("Ediciones anteriores",(ediciones.get(x)||[]).map(y=>[y,"Anterior"]));
 return O}
function irA(k){const x=N.find(z=>clave(z)==k);if(!x)return;let a=fichas.get(k);
 if(!a?.isConnected||a.closest("details:not([open])")){ids.forEach(i=>$(i).value="");$("top").checked=$("afe").checked=false;pest=lugar(x);let r=x;const cam=[];if(pest!="tramite"){const v=new Set();while(jefe.get(r)&&!v.has(r)){v.add(r);cam.unshift(r);r=jefe.get(r).find(b=>lugar(b)==pest)||jefe.get(r)[0]}abiertos.add(temaDe(r))}pinta();
  if(pest!="tramite"){const d=[...document.querySelectorAll(".tema")].find(z=>z.dataset.t==temaDe(r));if(d){d.open=true;d._llena();for(const c of[...d.children]){const z=c.tagName=="DETAILS"?c.lastElementChild:c;if(c.tagName=="DETAILS"&&!z.dataset.ok)c._llena();if(z._hasta?.(r)){if(c.tagName=="DETAILS")c.open=true;break}}}
   for(const h of cam){const p=fichas.get(clave(jefe.get(h).includes(r)?r:jefe.get(h)[0]));for(const g of p?.querySelectorAll(":scope .familia")||[]){g._llena();const f=[...g.children].find(q=>q._x==h);if(f){g.open=true;f.open=true;f._llena();break}}r=h}}
  a=fichas.get(k)}
 if(a)marca(a)}
function porFecha(L){let mes="",P;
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
 for(const[id,n]of docs(x)){const b=boton("pdf",rotulo(id,n),b=>abre({id,nombre:n,t:n?x.t+": "+n:x.t},b));b.dataset.doc=id;z.append(b)}
 if(x.id){const h=hace.get(x.id),r=recibe.get(x.id);z.append(boton("",h?"Ver antes y después ("+h+")":r?"Ver cómo ha cambiado ("+r+")":"Normas relacionadas",()=>detalle(x)))}
 if(x.id||ampl.has(nk(x)))z.prepend(boton("",ampl.has(nk(x))?"Resumen ampliado":"Artículos y anexos",()=>ampliado(x)));
 z.append(boton("","Ficha en PDF",()=>fichaPDF(x)));
 z.append(lk(x.id?"Leer en el BOE ("+x.id+")":"Ver en la web oficial",x.u,"of"));c.append(z,panelMio(x,a),...(pest=="fecha"||pest=="tramite"||pest=="ultimas"?[]:familia(x)));a.append(s,c);return a}
/* Mis normas: marca, estado y nota se guardan en la cuenta de cada persona */
const colaN=new Map();
function apunta(x,cambio,av){const k=nk(x),v={...mia(x),...cambio,clave:k},previo=notas.get(k);notas.set(k,v);av.textContent="Guardando…";
 const p=(colaN.get(k)||Promise.resolve()).then(async()=>{let ok=false;try{ok=(await priv("/rest/v1/buscador_notas?on_conflict=user_id,clave",{method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify([{clave:k,marcada:v.marcada,estado:v.estado,nota:v.nota,pdfs:v.pdfs||[],actualizado:new Date().toISOString()}])})).ok}catch{}
  if(!ok&&notas.get(k)==v)previo?notas.set(k,previo):notas.delete(k);av.textContent=ok?"Guardado":"No se ha podido guardar. Inténtalo de nuevo.";if(ok)setTimeout(()=>{if(av.textContent=="Guardado")av.textContent=""},2500);return ok});
 colaN.set(k,p);return p}
/* Notas y subrayados hechos dentro del PDF, para leerlos sin abrirlo */
function delPDF(x,art,L,mias){
 const F=[],fila=m=>{const l=el("li");if(m.n)l.append(el("p","txt",m.n));if(m.t)l.append(el("p",m.n?"n":"","«"+m.t+"»"));
  l.append(boton("enlace","Abrir "+(m.d?m.d+" ":"")+"en la página "+(m.p+1),()=>{const n=(docs(x).find(d=>d[0]==m.doc)||[])[1];abre({id:m.doc,nombre:n,t:n?x.t+": "+n:x.t},[...art.querySelectorAll(".pdf")].find(b=>b.dataset.doc==m.doc)||el("button"),m)}));return l};
 const con=L.filter(m=>m.n).sort((a,b)=>a.p-b.p),sin=L.filter(m=>!m.n).sort((a,b)=>a.p-b.p);
 if(con.length){const u=el("ul");u.append(...con.map(fila));F.push(el("strong","",mias?"Mis notas en el PDF":"Notas en el PDF"),u)}
 if(sin.length){const t=el("details"),u=el("ul");u.append(...sin.map(fila));t.append(el("summary","",sin.length==1?"1 subrayado":sin.length+" subrayados"),u);F.push(t)}
 return F}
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
 d.append(av,nt,ta,ok);
 const pd=el("div","pdfn");pd.pon=()=>{const L=docs(x).flatMap(([i,t])=>(subr.get(i)||[]).map(m=>({...m,d:t,doc:i}))),q=el("div","nota");q.append(...delPDF(x,art,L,true));pd.replaceChildren(...(L.length?[q]:[]))};pd.pon();d.append(pd);
 for(const o of ajenos(x)){const q=el("div","nota ajena");q.append(el("strong","",[o.de,o.marcada?"★ Le afecta":"",o.estado=="leida"?"Leída":o.estado?"Pendiente":""].filter(Boolean).join(" · ")));if(o.nota)q.append(el("p","",o.nota));
  q.append(...delPDF(x,art,o.sub));d.append(q)}
 pon();return d}
async function sube(x,f,av,art){const a=f.files[0];f.value="";if(!a)return;
 if(a.size>40e6){av.textContent="El PDF supera los 40 MB.";return}
 if(await a.slice(0,5).text()!="%PDF-"){av.textContent="Ese archivo no es un PDF.";return}
 av.textContent="Subiendo…";const id="U-"+crypto.randomUUID();
 try{const r=await priv("/storage/v1/object/normativa-pdf/"+id+".pdf",{method:"POST",headers:{"Content-Type":"application/pdf"},body:a});if(!r.ok)throw 0;
  if(await apunta(x,{pdfs:[...(mia(x).pdfs||[]),[id,a.name.replace(/\.pdf$/i,"").slice(0,80)]]},av)){const n=ficha(x);art.replaceWith(n);marca(n)}}
 catch{av.textContent="No se ha podido subir. Inténtalo de nuevo."}}
/* Histórico hasta 2025 */
const estado=r=>r.anulada=="S"?"Anulada":r.derogada=="S"?"Derogada":r.agotada=="S"?"Vigencia agotada":"No consta derogada";
async function historico(){
 try{const T=[];for(let d=0;;d+=1000){const r=await priv("/rest/v1/historico_normas?select=id,f,titulo,nombre,resumen,rango,org,temas,materias,clave,derogada,anulada,agotada,f_derogacion,toca,solo,serie&elec=is.true&order=f.desc,id.desc&limit=1000&offset="+d);if(!r.ok)throw 0;const j=await r.json();T.push(...j);if(j.length<1000)break}
  const ya=new Set(N.map(x=>x.id));
  for(const r of T){const x=N.find(z=>z.id==r.id);if(x){x.toca=r.toca;x.solo=r.solo;x.serie=r.serie;x.rango=r.rango}}
  H=T.filter(r=>!ya.has(r.id)).map(r=>{const e=estado(r),x={h:1,id:r.id,f:r.f,t:r.nombre||r.titulo,n:r.nombre?r.titulo:"",r:r.resumen||"",q:"",clave:r.f_derogacion?"derogada con efectos de "+dia(r.f_derogacion).replace(/^(.*?)( de \d{4})?$/,(m,a)=>a+" de "+r.f_derogacion.slice(0,4)):"",tema:r.temas,org:r.org,e,k:r.clave?1:0,rango:r.rango,toca:r.toca,solo:r.solo,serie:r.serie,mat:r.materias,voz:[],u:"https://www.boe.es/buscar/doc.php?id="+r.id};x._=norm([x.t,x.n,x.r,x.org,x.id,x.e,x.tema.join(" "),(r.materias||[]).join(" ")].join(" "));return x});
  N=[...N,...H].sort((a,b)=>a.f<b.f?1:a.f>b.f?-1:0);enlaza();opciones();textos();pinta();novedades()}
 catch{H=[];pinta();$("avisoexp").textContent="No se han podido cargar las normas anteriores a "+D.revisado.slice(0,4)+". Vuelve a cargar la página."}}
const C=window.CONFIG,KEY="acceso-normativa";
const api=(p,o={},t)=>fetch(C.url+p,{...o,cache:"no-store",headers:{apikey:C.clave,"Content-Type":"application/json",...(o.headers||{}),...(t?{Authorization:"Bearer "+t}:{})}});
let ses=null;const subr=new Map();
const guarda=j=>{ses={t:j.access_token,r:j.refresh_token};(localStorage.getItem(KEY+"-fija")?localStorage:sessionStorage).setItem(KEY,JSON.stringify(ses))},olvida=()=>{sessionStorage.removeItem(KEY);localStorage.removeItem(KEY);localStorage.removeItem(KEY+"-fija")};
let renovando=null;
const renueva=()=>renovando||(renovando=(async()=>{try{const g=JSON.parse(localStorage.getItem(KEY));if(g?.t&&g.t!=ses.t){ses=g;if(!caducada())return true}}catch{}const r=await api("/auth/v1/token?grant_type=refresh_token",{method:"POST",body:JSON.stringify({refresh_token:ses.r})});if(!r.ok)return false;guarda(await r.json());return true})().finally(()=>renovando=null));
const priv=async(p,o)=>{let r=await api(p,o,ses.t);if((r.status==401||r.status==400||r.status==403)&&caducada()&&await renueva())r=await api(p,o,ses.t);return r};
const caducada=()=>{try{return JSON.parse(atob(ses.t.split(".")[1].replace(/-/g,"+").replace(/_/g,"/"))).exp*1000<Date.now()+5000}catch{return true}};
const fuera=(m,conserva)=>{if(!conserva)olvida();$("app").hidden=true;$("acceso").hidden=false;$("aviso").textContent=m||""};
const todo=async u=>{const T=[];try{for(let d=0;;d+=1000){const r=await priv(u+"&limit=1000&offset="+d);if(!r.ok)break;const j=await r.json();T.push(...j);if(j.length<1000)break}}catch{}return T};
async function carga(){
 try{const[r,m,o,c,q]=await Promise.all([priv("/rest/v1/buscador_datos?select=contenido&id=eq.1"),priv("/rest/v1/buscador_subrayados?select=doc,marcas&marcas=neq.[]"),priv("/rest/v1/buscador_notas?select=clave,marcada,estado,nota,pdfs"),todo("/rest/v1/buscador_cambios_n?select=norma,afectada,n&order=norma,afectada"),todo("/rest/v1/buscador_ampliados?select=clave&order=clave"),traeOtros().catch(()=>{})]);
  if(r.status==401)return fuera("La sesión ha caducado. Vuelve a entrar.");
  if(!r.ok)throw 0;const f=await r.json();
  if(!f.length)return fuera("Este usuario no tiene permiso para ver el buscador.");
  D=f[0].contenido;if(m.ok)for(const x of await m.json())subr.set(x.doc,x.marcas);notasOk=o.ok;if(o.ok)for(const x of await o.json())notas.set(x.clave,x);cuentaCambios(c);for(const x of q)ampl.add(x.clave);$("acceso").hidden=true;$("app").hidden=false;inicia();historico()}
 catch{fuera("No se ha podido cargar. Comprueba la conexión y vuelve a abrir la página.",true)}}
$("entrar").onsubmit=async e=>{e.preventDefault();$("aviso").textContent="Entrando…";
 try{const r=await api("/auth/v1/token?grant_type=password",{method:"POST",body:JSON.stringify({email:$("correo").value.trim(),password:$("clave").value})});
  if(r.status==429)return fuera("Demasiados intentos. Espera unos minutos.");
  if(r.status>=500)throw 0;if(!r.ok)return fuera("Usuario o contraseña incorrectos.");
  $("clave").value="";olvida();if($("recuerda").checked)localStorage.setItem(KEY+"-fija","1");guarda(await r.json());await carga()}
 catch{fuera("No hay conexión con el servidor. Inténtalo de nuevo.")}};
$("salir").onclick=async()=>{try{await api("/auth/v1/logout?scope=local",{method:"POST"},ses.t)}catch{}olvida();location.reload()};
function inicia(){
 if(otros.length&&!$("mias").querySelector("[value=ajena]"))$("mias").append(new Option(otros.length==1?"Con notas de "+otros[0]:"Con notas de otros","ajena"));
 N=D.normas;for(const x of N){if(x.org=="Gobierno y MITECO")x.org=GOB;x._=norm([x.t,x.n,x.r,x.q,x.clave,x.org,x.id,x.tema.join(" ")].join(" "))}
 const n=e=>N.filter(x=>x.e==e).length;
 textos=()=>{const h=N.filter(x=>x.h).length,a=D.revisado.slice(0,4);
  $("intro").textContent=(h?N.length.toLocaleString("es-ES")+" normas y propuestas del sector eléctrico. ":"")+"De "+a+": "+n("Aprobada")+" normas aprobadas y "+n("En trámite")+" propuestas en trámite, resumidas. Revisado el "+dia(D.revisado).replace(/ de \d{4}$/,"")+" de "+a+".";
  $("pie").textContent="Selección hecha a partir de los sumarios del BOE desde el año 2000 y, en "+a+", también de las consultas públicas de la CNMC, el MITECO y Red Eléctrica. De antes de 2000 solo están las normas que las posteriores citan o cambian."};textos();
 const h=new Date(),hoy=[h.getFullYear(),String(h.getMonth()+1).padStart(2,0),String(h.getDate()).padStart(2,0)].join("-");
 const lejos=f=>{const n=Math.round((new Date(f+"T12:00")-new Date(hoy+"T12:00"))/864e5);return n==0?"Hoy":n==1?"Mañana":n<60?"En "+n+" días":"En "+Math.round(n/30.4)+" meses"};
 for(const[f,x,ks=[],tipo=""]of D.fechas.filter(z=>z[0]>=hoy).sort((a,b)=>a[0]<b[0]?-1:1)){const l=el("li",tipo=="Alegaciones"?"aleg":"");l.id="f"+f;
  l.append(el("p","cuando",lejos(f)+(tipo?" · "+tipo:"")),el("h3","",corta(f)),el("p","que",x));
  for(const k of ks){const m=N.find(z=>clave(z)==k);if(!m)continue;(prox[k]||=[]).push(f);const b=el("button","ir",m.t);b.type="button";b.onclick=()=>irA(k);l.append(b)}
  l.append(boton("cal","Añadir al calendario",()=>calendario([[f,x,ks,tipo]])));$("fechas").append(l)}
 $("caltodas").onclick=()=>avisos(D.fechas.filter(z=>z[0]>=hoy));
 const Z=D.guias||[];$("guias").hidden=!Z.length;$("gbot").replaceChildren(...Z.map(g=>boton("",g.t,()=>guia(g))));
 $("crono").hidden=!$("fechas").children.length;flechas();
 enlaza();opciones();
 pinta()}
/* En móvil y tableta se abre el menú de compartir; en el ordenador se descarga */
async function entrega(a){
 if(matchMedia("(pointer:coarse)").matches&&navigator.canShare?.({files:[a]}))try{await navigator.share({files:[a]});return"Compartido."}catch(e){if(e.name=="AbortError")return""}
 const u=URL.createObjectURL(a),h=el("a");h.href=u;h.download=a.name;document.body.append(h);h.click();h.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);return"Descargado."}
const guion=u=>new Promise((s,n)=>{const e=el("script");e.src=u;e.onload=s;e.onerror=n;document.head.append(e)});
const hoyISO=()=>new Date().toLocaleDateString("sv-SE");
/* Archivo de calendario con días completos y aviso la víspera a las 9:00 */
async function calendario(F){
 const T=s=>s.replace(/([\\;,])/g,"\\$1").replace(/\n/g,"\\n"),dob=l=>{let o="",c="",n=0;for(const ch of l){const b=new TextEncoder().encode(ch).length;if(n+b>73){o+=c+"\r\n ";c="";n=1}c+=ch;n+=b}return o+c},ya=new Date().toISOString().replace(/[-:]|\.\d+/g,"");
 const L=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Normativa electrica//ES","CALSCALE:GREGORIAN","METHOD:PUBLISH"];
 for(const[f,x,ks=[],tipo=""]of F){const s=new Date(f+"T12:00Z");s.setUTCDate(s.getUTCDate()+1);const q=ks.map(k=>N.find(z=>clave(z)==k)).filter(Boolean).map(m=>m.t+(m.u?"\n"+m.u:"")).join("\n\n");let h=0;for(const c of f+x)h=h*31+c.charCodeAt(0)>>>0;
  L.push("BEGIN:VEVENT","UID:"+f+"-"+h+"@normativa-electrica","DTSTAMP:"+ya,"DTSTART;VALUE=DATE:"+f.replace(/-/g,""),"DTEND;VALUE=DATE:"+s.toISOString().slice(0,10).replace(/-/g,""),"SUMMARY:"+T((/^(Entra en vigor|Plazo)$/.test(tipo)?tipo+": ":"")+x),"DESCRIPTION:"+T(q),"TRANSP:TRANSPARENT","BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:"+T(x),"TRIGGER:-PT15H","END:VALARM","END:VEVENT")}
 L.push("END:VCALENDAR");const a=new File([L.map(dob).join("\r\n")+"\r\n"],F.length>1?"fechas-normativa.ics":"normativa-"+F[0][0]+".ics",{type:"text/calendar"});
 return entrega(a)}
/* Avisos por correo y calendario al que suscribirse: el enlace es privado de cada persona */
async function avisos(F){
 const yo=++abierto,B=$("dcuerpo");$("dtit").textContent="Avisos y calendario";B.replaceChildren(el("p","","Cargando…"));$("detalle").showModal();
 const pinta=a=>{const u=C.url+"/functions/v1/avisos?k="+a.enlace,s=el("section","vidrio"),ms=el("p","avm");ms.setAttribute("role","status");
  const o=el("ol","pasos");for(const t of["Pulsa «Copiar el enlace».","Abre el calendario de Outlook y elige «Agregar calendario» y después «Suscribirse desde la web».","Pega el enlace, ponle el nombre «Normativa eléctrica» y pulsa «Importar»."])o.append(el("li","",t));
  const i=el("input");i.readOnly=true;i.value=u;i.setAttribute("aria-label","Enlace privado del calendario");i.onfocus=()=>i.select();
  const k=el("div","acc");k.append(boton("pri","Copiar el enlace",async()=>{try{await navigator.clipboard.writeText(u);ms.textContent="Enlace copiado."}catch{i.focus();ms.textContent="No se ha podido copiar solo. Cópialo del recuadro."}}),lk("Abrir el calendario de Outlook","https://outlook.live.com/calendar/","of"),
   boton("","Cambiar el enlace",async b=>{if(b.dataset.ok!="1"){b.dataset.ok="1";b.textContent="Confirmar: el anterior dejará de funcionar";return}b.disabled=true;try{const n=await rpc("mis_avisos",{p_renovar:true});if(yo==abierto)pinta(n)}catch{b.disabled=false;ms.textContent="No se ha podido cambiar."}}));
  s.append(el("h3","","Calendario de Outlook"),el("p","n","Te suscribes una vez y las fechas nuevas aparecen solas. Outlook lo actualiza cada pocas horas, aunque a veces tarda más de un día."),o,i,k,ms,el("p","n","No compartas el enlace: quien lo tenga puede ver estas fechas, pero no el resto de la web."));
  const c=el("section","vidrio"),l=el("label","check"),h=el("input"),mc=el("p","avm");mc.setAttribute("role","status");h.type="checkbox";h.checked=a.correo;h.onchange=async()=>{const v=h.checked;h.disabled=true;try{await rpc("mis_avisos",{p_correo:v});mc.textContent=v?"Avisos encendidos.":"Avisos apagados."}catch{h.checked=!v;mc.textContent="No se ha podido guardar."}h.disabled=false};l.append(h,"Recibir avisos por correo");
  c.append(el("h3","","Avisos por correo"),el("p","n","Solo cuando hay una norma nueva, un cambio o un plazo cercano. "+(a.enviado?"Último correo: "+dia(new Date(a.enviado).toLocaleDateString("sv-SE"))+".":"Todavía no se ha enviado ninguno.")),l,mc);
  const d=el("section","vidrio");d.append(el("h3","","Guardar las fechas una sola vez"),el("p","n","Para otros calendarios. Se guardan las de hoy y no se actualizan."),boton("","Todas al calendario",()=>calendario(F)));
  B.replaceChildren(s,c,d);B.scrollTop=0};
 try{const a=await rpc("mis_avisos",{});if(yo==abierto)pinta(a)}catch{if(yo==abierto)B.replaceChildren(el("p","","No se ha podido cargar. Cierra y vuelve a intentarlo."))}}
/* Guías por tema: lo esencial, las normas que mandan y, automático, lo reciente y lo que está en trámite */
function guia(g){
 ++abierto;const B=$("dcuerpo");$("dtit").textContent=g.t;B.replaceChildren();if(!$("detalle").open)$("detalle").showModal();
 const va=x=>()=>{$("detalle").close();irA(clave(x))},sec=(t,s)=>{const c=el("section","vidrio");c.append(el("h3","",t));if(s)c.append(el("p","n",s));B.append(c);return c};
 const fila=(x,v)=>{const l=el("li"),z=mia(x);l.append(boton("enlace",x.t,va(x)),el("p","n",[v,corta(x.f),muerta(x)?x.e:"",z.marcada?"★ Me afecta":""].filter(Boolean).join(" · ")));return l};
 const a=sec("Cómo está hoy",g.i),d=el("dl","ampl");for(const[q,r]of g.hoy)d.append(el("dt","",q),el("dd","",r));a.append(d);
 const M=g.n.map(([id,p])=>[N.find(x=>x.id==id),p]).filter(z=>z[0]);if(M.length){const c=sec("Las normas que mandan","Pulsa una para ir a su ficha, con el resumen y el PDF."),u=el("ul","refs");for(const[x,p]of M)u.append(fila(x,p));c.append(u)}
 const e=g.re&&new RegExp(g.re),es=x=>(!g.tema.length||x.tema.some(t=>g.tema.includes(t)))&&(!e||e.test(norm([x.t,x.n,x.r].join(" ")))),lim=new Date(D.revisado+"T12:00");lim.setFullYear(lim.getFullYear()-1);const de=lim.toISOString().slice(0,10);
 const X=N.filter(es),R=X.filter(x=>x.e!="En trámite"&&x.f>de),E=X.filter(x=>x.e=="En trámite");
 const lista=(t,s,L,f)=>{if(!L.length)return;const c=sec(t,s),u=el("ul","refs");let n=0;const b=boton("otros","",()=>mas()),mas=()=>{const v=L.slice(n,n+=12);u.append(...v.map(x=>fila(x,f(x))));b.hidden=n>=L.length;b.textContent="Ver más (quedan "+(L.length-n)+")"};c.append(u,b);mas()};
 lista("En trámite","Propuestas que aún no son norma.",E,x=>x.clave||"");
 lista("Novedades de los últimos 12 meses","De la más reciente a la más antigua.",R,x=>x.org);
 B.append(el("p","n","Guía revisada el "+dia(D.revisado)+". Es una orientación y no sustituye al texto oficial."));B.scrollTop=0}
/* Novedades: se compara con lo que había la última vez que se pulsó «Ya lo he visto» */
async function novedades(){
 const S=$("nov"),foto=Object.fromEntries(D.normas.map(x=>[clave(x),x.e]));let v;
 const salvaV=async()=>{const r=await priv("/rest/v1/buscador_visitas?on_conflict=user_id",{method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify([{visto:foto,actualizado:new Date().toISOString()}])});if(!r.ok)throw 0};
 try{const r=await priv("/rest/v1/buscador_visitas?select=visto,actualizado");if(!r.ok)return;v=(await r.json())[0];if(!v){await salvaV();return}}catch{return}
 const A=D.normas.filter(x=>v.visto[clave(x)]===undefined),C=D.normas.filter(x=>v.visto[clave(x)]!==undefined&&v.visto[clave(x)]!=x.e),toca=x=>(x.toca||[]).map(([id,w])=>[N.find(z=>z.id==id),w]).filter(z=>z[0]&&mia(z[0]).marcada),
  L=[...A.map(x=>[x,x.e=="En trámite"?"Nueva propuesta":"Nueva"]),...C.map(x=>[x,"Antes: "+v.visto[clave(x)].toLowerCase()+". Ahora: "+x.e.toLowerCase()])].map(z=>[...z,toca(z[0]),mia(z[0]).marcada]);
 if(!L.length)return;L.sort((a,b)=>(b[2].length||b[3])-(a[2].length||a[3])||(a[0].f<b[0].f?1:-1));
 S.replaceChildren();const c=el("div","cab"),av=el("span","avm");av.setAttribute("role","status");c.append(el("h2","","Desde tu última visita"),av,boton("pri","Ya lo he visto",async b=>{b.disabled=true;try{await salvaV();S.hidden=true}catch{b.disabled=false;av.textContent="No se ha podido guardar. Inténtalo de nuevo."}}));
 const n=L.filter(z=>z[2].length||z[3]).length;S.append(c,el("p","sub",(L.length==1?"1 novedad":L.length+" novedades")+" desde el "+dia(new Date(v.actualizado).toLocaleDateString("sv-SE"))+(n?". "+(n==1?"1 toca una norma":n+" tocan normas")+" que has marcado con «Me afecta»":"")+"."));
 const u=el("ul","refs");let i=0;const b=boton("otros","",()=>mas()),mas=()=>{for(const[x,t,T,m]of L.slice(i,i+=5)){const l=el("li",T.length||m?"afe":"");l.append(boton("enlace",x.t,()=>irA(clave(x))),el("p","n",t+" · "+corta(x.f)));if(m)l.append(el("p","avisa","★ La tienes marcada con «Me afecta»"));for(const[y,w]of T)l.append(el("p","avisa","★ "+w+": "+y.t));u.append(l)}b.hidden=i>=L.length;b.textContent="Ver más (quedan "+(L.length-i)+")"};
 S.append(u,b);mas();S.hidden=false}
$("filtros").onsubmit=e=>e.preventDefault();for(const[p,n]of PEST){const b=boton("",n+" ",()=>{pest=p;LIM=60;filtra();dibuja1()});b.id="p-"+p;b.append(el("span"));$("pest").append(b)}
$("filtros").oninput=pinta;$("top").onchange=$("afe").onchange=pinta;$("mas").onclick=()=>{const n=LIM;LIM+=60;dibuja1();const a=vis[n]&&fichas.get(clave(vis[n]));if(a){a.tabIndex=-1;a.focus({preventScroll:true})}};
$("fechas").addEventListener("scroll",flechas,{passive:true});addEventListener("resize",flechas);
for(const[i,d]of[["cant",-1],["csig",1]])$(i).onclick=()=>$("fechas").scrollBy({left:d*$("fechas").clientWidth*.75,behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});
$("limpiar").onclick=()=>{ids.forEach(i=>$(i).value="");$("top").checked=$("afe").checked=false;abiertos.clear();pinta()};
$("copiar").onclick=async()=>{const b=$("copiar"),t=vis.map(x=>"• "+x.t+" ("+x.e.toLowerCase()+", "+dia(x.f)+")\n"+[x.n,x.r].filter(Boolean).join("\n")+(x.clave?"\nPlazo o vigencia: "+x.clave+".":"")+"\n"+x.u).join("\n\n");
 try{await navigator.clipboard.writeText(t);b.textContent="Copiado"}catch{b.textContent="No se pudo copiar"}setTimeout(()=>b.textContent="Copiar",2000)};
addEventListener("pointermove",e=>{if(e.pointerType=="mouse"){const f=$("fondo").style;f.setProperty("--x",e.clientX+"px");f.setProperty("--y",e.clientY+"px")}},{passive:true});
/* Visor de PDF: las marcas se guardan en puntos del PDF */
let V=null;
const aviso=t=>$("vmsg").textContent=t||"";
const AYUDA="Selecciona un texto y elige un color o «Añadir nota». Para cambiar o quitar un subrayado, púlsalo.";
async function abre(x,boton,ir){
 const v=V={id:x.id,nombre:x.nombre,boton,marcas:[],esc:0,sel:-1,cola:Promise.resolve()};$("vtit").textContent=x.t;$("hojas").replaceChildren();$("vquita").disabled=true;cierraNota();$("vnota").textContent="Añadir nota";aviso("Cargando el documento…");$("visor").showModal();
 try{
  const baja=()=>priv("/storage/v1/object/authenticated/normativa-pdf/"+x.id+".pdf");
  let[p,m]=await Promise.all([baja(),priv("/rest/v1/buscador_subrayados?select=marcas&doc=eq."+x.id),otros.length?traeOtros().catch(()=>{}):0]);
  if(V!=v)return;
  if(!p.ok&&x.id.startsWith("BOE-")){aviso("Es la primera vez que abres esta norma. Se está guardando su PDF…");await priv("/functions/v1/pide-pdf",{method:"POST",body:JSON.stringify({id:x.id})});p=await baja();if(V!=v)return}
  if(!p.ok){aviso("Este PDF aún no está guardado. Puedes leerlo en el BOE mientras tanto.");return}
  if(!m.ok)throw 0;
  v.marcas=(await m.json())[0]?.marcas||[];v.ajenas=(subO.get(x.id)||[]).flatMap(q=>q.marcas.map(m=>({...m,de:q.de})));v.bytes=await p.arrayBuffer();
  const L=v.L=await import("./lib/pdf.min.mjs");L.GlobalWorkerOptions.workerSrc=new URL("lib/pdf.worker.min.mjs",location.href).href;
  const d=await L.getDocument({data:v.bytes.slice(0),isEvalSupported:false}).promise;if(V!=v){d.destroy();return}v.doc=d;
  const a=(await d.getPage(1)).getViewport({scale:1});v.base=a;v.esc=Math.min(1.6,($("hojas").clientWidth-28)/a.width);
  monta(v);if(ir&&v.hojas[ir.p]){const q=ir.r[0],h=v.hojas[ir.p].div,H=$("hojas");H.scrollTop+=h.getBoundingClientRect().top-H.getBoundingClientRect().top+(q?Math.max(0,(a.height-Math.max(q[1],q[3]))*v.esc-H.clientHeight/3):0)-16;if(!ir.de)v.sel=v.marcas.findIndex(m=>m.p==ir.p&&m.n==ir.n&&m.t==ir.t&&JSON.stringify(m.r)==JSON.stringify(ir.r));repinta(v)}
  aviso(v.ajenas.length?"Los subrayados con borde de puntos son de "+[...new Set(v.ajenas.map(m=>m.de))].join(" y ")+". "+AYUDA:AYUDA)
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
 if(!h.vp)return;h.div.querySelectorAll(".marca,.pin").forEach(m=>m.remove());let alto=0;
 [...v.ajenas,...v.marcas].forEach((m,j)=>{const i=j-v.ajenas.length;if(m.p!=h.n)return;for(const q of m.r){const[a,b,c,d]=h.vp.convertToViewportRectangle(q),e=el("div","marca"+(m.de?" otra":i==v.sel?" sel":""));e.style.cssText=`left:${Math.min(a,c)}px;top:${Math.min(b,d)}px;width:${Math.abs(c-a)}px;height:${Math.abs(d-b)}px;--m:${m.c};background:${m.c}`;h.div.insertBefore(e,h.div.querySelector(".textLayer"))}
  if(m.n){const q=m.r[0],e=boton("pin"+(m.de?" otra":i==v.sel?" sel":""),"Nota",()=>{if(m.de){aviso("Nota de "+m.de+": "+m.n);return}v.sel=i;repinta(v);abreNota(v)}),k=q?h.vp.convertToViewportRectangle(q):null;e.title=m.n;e.setAttribute("aria-label",(m.de?"Nota de "+m.de:"Mi nota")+": "+m.n);
   e.style.cssText=q?`left:${Math.max(0,Math.min(k[0],k[2])-20)}px;top:${Math.max(0,Math.min(k[1],k[3])-26)}px`:`right:8px;top:${8+30*alto++}px`;h.div.append(e)}})}
const repinta=v=>{v.hojas.forEach(h=>h.lista&&marcas(v,h));const m=v.marcas[v.sel];$("vquita").disabled=!m?.r.length;$("vnota").textContent=m?.n?"Editar nota":"Añadir nota";v.quita=false};
function salva(v){aviso("Guardando…");const copia=JSON.stringify([{doc:v.id,marcas:v.marcas,actualizado:new Date().toISOString()}]),vacio=!v.marcas.length;
 v.cola=v.cola.then(async()=>{let ok=false;try{ok=(await priv("/rest/v1/buscador_subrayados?on_conflict=user_id,doc",{method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=minimal"},body:copia})).ok}catch{}
  if(ok){vacio?subr.delete(v.id):subr.set(v.id,JSON.parse(copia)[0].marcas);v.boton.textContent=rotulo(v.id,v.nombre);document.querySelectorAll(".pdfn").forEach(e=>e.pon())}
  v.mal=!ok;if(V==v)aviso(ok?"Guardado.":"No se ha podido guardar. Comprueba la conexión y vuelve a intentarlo.")})}
/* En iPhone y iPad, tocar un botón puede borrar la selección: se guarda justo antes */
let previa=null;const retiene=e=>{e.preventDefault();const s=getSelection();previa=s.rangeCount&&!s.isCollapsed?s.getRangeAt(0).cloneRange():null};
function recoge(v,color){
 const s=getSelection(),g=s.rangeCount&&!s.isCollapsed?s.getRangeAt(0):previa;previa=null;if(!g||g.collapsed)return[];
 const nuevas=[];
 for(const h of v.hojas){if(!h.lista||!h.vp||!g.intersectsNode(h.div))continue;const o=h.div.getBoundingClientRect(),R=[],T=[];
  for(const e of h.div.querySelectorAll(".textLayer span")){if(!e.firstChild||e.firstChild.nodeType!=3||!g.intersectsNode(e))continue;
   const z=document.createRange();z.selectNodeContents(e);if(e.contains(g.startContainer))z.setStart(g.startContainer,g.startOffset);if(e.contains(g.endContainer))z.setEnd(g.endContainer,g.endOffset);T.push(z.toString());
   for(const q of z.getClientRects())if(q.width>1&&q.height>1){const[a,b]=h.vp.convertToPdfPoint(q.left-o.left,q.top-o.top),[c,d]=h.vp.convertToPdfPoint(q.right-o.left,q.bottom-o.top);R.push([a,b,c,d].map(n=>Math.round(n*10)/10))}}
  if(R.length)nuevas.push({p:h.n,c:color,r:R,t:T.join(" ").replace(/\s+/g," ").trim()})}
 return nuevas}
function subraya(color){const v=V;if(!v?.doc)return;const L=recoge(v,color);if(!L.length){aviso("Primero selecciona un texto del documento.");return}
 v.marcas.push(...L);v.sel=-1;getSelection().removeAllRanges();repinta(v);salva(v)}
/* Notas: sobre el texto seleccionado, sobre un subrayado propio o, si no hay ninguno, sobre la página que se ve */
let nota=null;
const cierraNota=()=>{nota=null;$("vnp").hidden=true;$("vnt").value=""};
function abreNota(v){const L=recoge(v,"#ffe45c");let m;
 if(L.length){v.sel=-1;m=L[0]}else if(v.marcas[v.sel]){m=v.marcas[v.sel]}
 else{const H=$("hojas").getBoundingClientRect(),y=H.top+H.height/3,h=v.hojas.findLast(h=>h.div.getBoundingClientRect().top<=y)||v.hojas[0];m={p:h.n,c:"#ffe45c",r:[],t:""};L.push(m)}
 nota={m,L};$("vnq").textContent=(m.t?"Nota sobre «"+(m.t.length>90?m.t.slice(0,90)+"…":m.t)+"», página ":"Nota en la página ")+(m.p+1);$("vnt").value=m.n||"";$("vnb").hidden=!m.n;$("vnp").hidden=false;$("vnt").focus()}
function guardaNota(txt){const v=V,o=nota;if(!v||!o)return;cierraNota();const t=txt.trim();
 if(t){o.m.n=t;if(o.L.length)v.marcas.push(...o.L)}else if(o.m.n){delete o.m.n;if(!o.m.r.length)v.marcas=v.marcas.filter(z=>z!=o.m)}else return;
 v.sel=-1;getSelection().removeAllRanges();repinta(v);salva(v)}
$("vnota").onpointerdown=retiene;$("vnota").onclick=()=>{if(V?.doc)abreNota(V)};
$("vnp").onsubmit=e=>{e.preventDefault();if($("vnt").value.trim()||nota?.m.n)guardaNota($("vnt").value);else $("vnt").focus()};
$("vnc").onclick=cierraNota;$("vnb").onclick=()=>guardaNota("");
$("visor").addEventListener("cancel",e=>{if(nota){e.preventDefault();cierraNota()}});$("vnt").onkeydown=e=>{if(e.key=="Escape"){e.preventDefault();e.stopPropagation();cierraNota()}};
document.querySelectorAll(".col").forEach(b=>{b.onpointerdown=retiene;b.onclick=()=>subraya(b.dataset.c)});
$("hojas").onclick=e=>{const v=V,d=e.target.closest(".hoja");if(e.target.closest(".pin")||!v?.doc||!d||!getSelection().isCollapsed)return;const h=v.hojas[d.dataset.n];if(!h.vp)return;const o=d.getBoundingClientRect(),[x,y]=h.vp.convertToPdfPoint(e.clientX-o.left,e.clientY-o.top);
 const toca=m=>m.p==h.n&&m.r.some(q=>x>=Math.min(q[0],q[2])&&x<=Math.max(q[0],q[2])&&y>=Math.min(q[1],q[3])&&y<=Math.max(q[1],q[3]));v.sel=v.marcas.findLastIndex(toca);const o2=v.sel<0&&v.ajenas.find(toca);if(o2)aviso((o2.n?"Nota de "+o2.de+": "+o2.n:"Subrayado de "+o2.de+".")+" Solo esa persona puede cambiarlo.");else if(v.marcas[v.sel])aviso(v.marcas[v.sel].n?"Tu nota: "+v.marcas[v.sel].n:"Subrayado elegido. Puedes añadirle una nota o quitarlo.");repinta(v)};
$("vquita").onclick=()=>{const v=V;if(v.sel<0)return;if(v.marcas[v.sel].n&&!v.quita){v.quita=true;aviso("Este subrayado tiene una nota. Pulsa otra vez «Quitar subrayado» para borrar los dos.");return}cierraNota();v.marcas.splice(v.sel,1);v.sel=-1;repinta(v);salva(v)};
const zoom=f=>{const v=V;if(!v?.doc)return;v.esc=Math.max(.4,Math.min(3,v.esc*f));monta(v)};
const fondo=n=>{$("visor").classList.toggle("noche",n);$("vfondo").textContent=n?"Fondo claro":"Fondo negro"};let noche=true;try{noche=localStorage.getItem(KEY+"-fondo")!="claro"}catch{}fondo(noche);
$("vfondo").onclick=()=>{fondo(noche=!noche);try{localStorage.setItem(KEY+"-fondo",noche?"negro":"claro")}catch{}};
$("vmas").onclick=()=>zoom(1.2);$("vmenos").onclick=()=>zoom(1/1.2);
$("vcierra").onclick=()=>{if(nota&&$("vnt").value.trim()&&$("vnt").value.trim()!=(nota.m.n||""))guardaNota($("vnt").value);$("visor").close()};
$("visor").onclose=()=>{const v=V;V=null;cierraNota();v?.obs?.disconnect();v?.doc?.destroy();$("hojas").replaceChildren()};
$("vbaja").onclick=async()=>{const v=V;if(!v?.bytes)return;aviso("Preparando la descarga…");
 try{let b=v.bytes;if(v.marcas.length){if(!window.PDFLib)await guion("lib/pdf-lib.min.js");
  const d=await PDFLib.PDFDocument.load(v.bytes,{ignoreEncryption:true}),P=d.getPages();
  for(const m of v.marcas){const n=parseInt(m.c.slice(1),16);for(const q of m.r)P[m.p].drawRectangle({x:Math.min(q[0],q[2]),y:Math.min(q[1],q[3]),width:Math.abs(q[2]-q[0]),height:Math.abs(q[3]-q[1]),color:PDFLib.rgb((n>>16)/255,(n>>8&255)/255,(n&255)/255),blendMode:PDFLib.BlendMode.Multiply})
   if(m.n){const g=P[m.p],S=g.getSize(),q=m.r[0],i=v.marcas.filter(z=>z.n&&!z.r.length&&z.p==m.p).indexOf(m),x=q?Math.max(0,Math.min(q[0],q[2])-20):S.width-32,y=q?Math.max(q[1],q[3])-18:S.height-32-24*i;
    g.node.addAnnot(d.context.register(d.context.obj({Type:"Annot",Subtype:"Text",Rect:[x,y,x+20,y+20],Contents:PDFLib.PDFHexString.fromText(m.n),T:PDFLib.PDFHexString.fromText("Mi nota"),Name:"Comment",C:[1,.89,.36],F:4,Open:false})))}}
  b=await d.save()}
  const u=URL.createObjectURL(new Blob([b],{type:"application/pdf"})),a=el("a");a.href=u;a.download=v.id+(v.marcas.length?"-anotado":"")+".pdf";a.click();setTimeout(()=>URL.revokeObjectURL(u),60000);aviso(v.marcas.length?"Descargado con tus subrayados y notas.":"Descargado.")}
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
/* Resumen por artículos y anexos; si no está escrito, el índice que se saca del BOE */
async function ampliado(x){
 const yo=++abierto,B=$("dcuerpo"),k=nk(x);$("dtit").textContent=x.t;B.replaceChildren(el("p","","Cargando…"));$("detalle").showModal();
 try{const[a,b]=await Promise.all([ampl.has(k)?priv("/rest/v1/buscador_ampliados?select=contenido&clave=eq."+encodeURIComponent(k)):null,x.id?priv("/rest/v1/buscador_indices?select=indice&id=eq."+x.id):null]);
  if(a&&!a.ok||b&&!b.ok)throw 0;const A=a&&(await a.json())[0]?.contenido,I=b&&(await b.json())[0]?.indice||[];if(yo!=abierto)return;B.replaceChildren();
  const bloque=(t,L)=>{if(!L?.length)return;const s=el("section","vidrio"),d=el("dl","ampl");s.append(el("h3","",t));for(const[q,r]of L)d.append(el("dt","",q),el("dd","",r));s.append(d);B.append(s)};
  if(A){const s=el("section","vidrio");s.append(el("h3","","En pocas palabras"),el("p","",A.i));if(A.v){const p=el("p");p.append(el("strong","","Cuándo se aplica: "),A.v);s.append(p)}B.append(s);bloque("Qué dice cada parte",A.a);bloque("Anexos",A.x)}
  if(I.length){const s=el("section","vidrio"),n=I.filter(z=>z[0]!="c").length,c=A?el("details"):s;
   if(A){c.append(el("summary","","Índice completo ("+n+" apartados)"));s.append(c)}else{s.append(el("h3","","Artículos y anexos"));if(x.r)s.append(el("p","",x.r))}
   c.append(el("p","n","Índice automático sacado del texto del BOE. No es un resumen."));const u=el("ul","refs");
   for(const[q,t,m]of I){const l=el("li",q=="c"?"cap":"");l.append(q=="c"?el("strong","",t):el("span","",t));if(m)l.append(el("p","n",m+(m.length>=215?"…":"")));u.append(l)}c.append(u);B.append(s)}
  if(!B.children.length)B.append(el("p","","Esta norma no está dividida en artículos o su índice todavía no se ha preparado."));
  if(x.u){const p=el("p");p.append(lk(x.id?"Leer el texto completo en el BOE":"Ver en la web oficial",x.u));B.append(p)}B.scrollTop=0}
 catch{if(yo==abierto)B.replaceChildren(el("p","","No se ha podido cargar. Cierra y vuelve a intentarlo."))}}
async function titulos(L){const m=new Map(),f=[];for(const id of L){const x=N.find(z=>z.id==id);x?m.set(id,x.t):f.push(id)}
 for(let i=0;i<f.length;i+=80){const r=await priv("/rest/v1/historico_consolidadas?select=id,titulo&id=in.("+f.slice(i,i+80).join(",")+")");if(r.ok)for(const z of await r.json())if(z.titulo)m.set(z.id,z.titulo)}return m}
$("dcierra").onclick=()=>$("detalle").close();$("detalle").onclose=()=>{abierto++;$("dcuerpo").replaceChildren()};
/* Ficha de una norma para compartir: se elige qué lleva y se crea en el navegador */
async function fichaPDF(x){
 const yo=++abierto,B=$("dcuerpo"),k=nk(x);$("dtit").textContent="Ficha en PDF";B.replaceChildren(el("p","","Cargando…"));$("detalle").showModal();
 let A=null,S=[];try{const ds=docs(x).filter(d=>subr.has(d[0])),[a,b]=await Promise.all([ampl.has(k)?priv("/rest/v1/buscador_ampliados?select=contenido&clave=eq."+encodeURIComponent(k)):null,ds.length?priv("/rest/v1/buscador_subrayados?select=doc,marcas&doc=in.("+ds.map(d=>d[0]).join(",")+")"):null,window.PDFLib||guion("lib/pdf-lib.min.js")]);if(a&&!a.ok||b&&!b.ok)throw 0;
  A=a&&(await a.json())[0]?.contenido;if(b)for(const z of await b.json())for(const q of z.marcas)if(q.t||q.n)S.push([((docs(x).find(d=>d[0]==z.doc)||[])[1]||"PDF oficial")+", página "+(q.p+1),q.t,q.n])}
 catch{if(yo==abierto)B.replaceChildren(el("p","","No se ha podido cargar. Cierra y vuelve a intentarlo."));return}if(yo!=abierto)return;
 const s=el("section","vidrio"),z=mia(x),ms=el("p","avm");ms.setAttribute("role","status");
 const op=(t,on)=>{const l=el("label","check"),h=el("input");h.type="checkbox";h.checked=on;l.append(h,t);s.append(l);return h};
 s.append(el("h3","",x.t),el("p","n","Una página con el resumen, los plazos y el enlace oficial. Elige qué más quieres incluir."));
 const hn=z.nota&&op("Incluir mi nota",true),hs=S.length&&op(S.length==1?"Incluir mi subrayado":"Incluir mis "+S.length+" subrayados",false),hd=A&&(A.a?.length||A.x?.length)&&op("Incluir el resumen por artículos (ocupa más páginas)",false);
 if(z.nota)s.append(el("p","n","Tu nota: «"+z.nota+"»"));
 const c=el("div","acc");c.append(boton("pri",matchMedia("(pointer:coarse)").matches?"Compartir la ficha":"Descargar la ficha",async b=>{b.disabled=true;ms.textContent="Preparando la ficha…";
  try{const m=await import("./ficha.js?v=2"),h=hoyISO(),anio=f=>dia(f)+(f.slice(0,4)==h.slice(0,4)?" de "+f.slice(0,4):""),PL=[];
   if(x.clave)PL.push(["",x.clave+"."]);if(A?.v)PL.push(["",A.v]);
   for(const[f,t,ks=[],tipo=""]of D.fechas)if(f>=h&&ks.includes(clave(x)))PL.push([anio(f),(tipo?tipo+": ":"")+t]);
   const by=await m.ficha(PDFLib,{t:x.t,n:x.n!=x.t?x.n:"",fecha:anio(x.f),org:x.org,estado:x.e,resumen:[...new Set([A?.i,x.r].filter(Boolean))],afecta:x.q,plazos:PL,partes:hd&&hd.checked?[["Qué dice cada parte",A.a||[]],["Anexos",A.x||[]]]:[],nota:hn&&hn.checked?z.nota:"",sub:hs&&hs.checked?S:[],u:x.u,hoy:anio(h)});
   ms.textContent=await entrega(new File([by],"ficha-"+(x.id||norm(x.t).replace(/[^a-z0-9]+/g,"-").slice(0,50))+".pdf",{type:"application/pdf"}))}
  catch{ms.textContent="No se ha podido crear la ficha. Inténtalo de nuevo."}b.disabled=false}));
 s.append(c,ms);B.replaceChildren(s);B.scrollTop=0}
/* Copia de seguridad de notas, marcas y subrayados: descarga, copias semanales y recuperación */
async function copias(){
 const yo=++abierto,B=$("dcuerpo");$("dtit").textContent="Copia de seguridad";B.replaceChildren(el("p","","Cargando…"));$("detalle").showModal();
 const lee=async()=>{const T=[];for(const u of["/rest/v1/buscador_notas?select=clave,marcada,estado,nota,pdfs,actualizado&order=clave","/rest/v1/buscador_subrayados?select=doc,marcas,actualizado&marcas=neq.[]&order=doc"]){const L=[];for(let d=0;;d+=1000){const r=await priv(u+"&limit=1000&offset="+d);if(!r.ok)throw 0;const j=await r.json();L.push(...j);if(j.length<1000)break}T.push(L)}return T};
 const yoId=()=>JSON.parse(atob(ses.t.split(".")[1].replace(/-/g,"+").replace(/_/g,"/"))).sub;
 const cuenta=(n,s)=>{const m=s.reduce((a,z)=>a+z.marcas.length,0);return(n.length==1?"1 norma con marca o nota":n.length+" normas con marca o nota")+" y "+(m==1?"1 subrayado o nota en PDF":m+" subrayados o notas en PDF")};
 const aviso=()=>{const m=el("p","avm");m.setAttribute("role","status");return m};
 let nt,sb,L=null;try{[nt,sb]=await lee()}catch{if(yo==abierto)B.replaceChildren(el("p","","No se ha podido cargar. Cierra y vuelve a intentarlo."));return}
 nt=nt.filter(z=>z.marcada||z.estado||z.nota||z.pdfs?.length);
 try{const r=await priv("/storage/v1/object/list/copias",{method:"POST",body:JSON.stringify({prefix:yoId()+"/",limit:20,sortBy:{column:"name",order:"desc"}})});if(r.ok)L=(await r.json()).map(z=>z.name).filter(n=>/^\d{4}-\d\d-\d\d\.json$/.test(n))}catch{}
 if(yo!=abierto)return;
 const sec=(t,p)=>{const s=el("section","vidrio");s.append(el("h3","",t),el("p","n",p));return s};
 const s1=sec("Descargar todo",nt.length||sb.length?"Ahora tienes "+cuenta(nt,sb)+". Baja un archivo con un Word para leerlo, los PDF que hayas subido y la copia para recuperarlo.":"Todavía no tienes notas ni subrayados que guardar."),m1=aviso(),c1=el("div","acc");
 if(nt.length||sb.length)c1.append(boton("pri","Descargar mis notas y subrayados",async b=>{b.disabled=true;m1.textContent="Preparando el archivo…";
  try{const[n,s]=await lee(),Z={},S=new Map(s.map(z=>[z.doc,z.marcas]));if(!window.fflate)await guion("lib/fflate.js");const m=await import("./exporta.js?v=2"),X=N.filter(x=>{const z=mia(x);return z.marcada||z.estado||z.nota||docs(x).some(d=>S.has(d[0]))});
   Z["copia-de-seguridad.json"]=fflate.strToU8(JSON.stringify({tipo:"normativa-electrica",version:1,hecha:new Date().toISOString(),notas:n,subrayados:s}));
   if(X.length)Z["mis-notas-y-subrayados.docx"]=new Uint8Array(await m.word(filasDe(X,S)).arrayBuffer());
   let mal=0;for(const[id,t]of n.flatMap(z=>z.pdfs||[])){const r=await priv("/storage/v1/object/authenticated/normativa-pdf/"+id+".pdf");if(r.ok)Z["pdf-subidos/"+t.replace(/[\\/:*?"<>|]/g,"-")+"-"+id.slice(2,8)+".pdf"]=[new Uint8Array(await r.arrayBuffer()),{level:0}];else mal++}
   m1.textContent=await entrega(new File([fflate.zipSync(Z,{level:6})],"copia-normativa-"+hoyISO()+".zip",{type:"application/zip"}));if(mal)m1.textContent+=" Falta algún PDF subido que no se ha podido leer."}
  catch{m1.textContent="No se ha podido preparar. Inténtalo de nuevo."}b.disabled=false}));s1.append(c1,m1);
 /* Recuperar añade y sustituye lo que venga en la copia; no borra lo demás */
 const m2=aviso(),zona=el("div");
 const propone=(o,de)=>{const n=(Array.isArray(o?.notas)?o.notas:[]).filter(z=>typeof z?.clave=="string"),s=(Array.isArray(o?.subrayados)?o.subrayados:[]).filter(z=>typeof z?.doc=="string"&&Array.isArray(z.marcas));
  if(o?.tipo!="normativa-electrica"||!n.length&&!s.length){m2.textContent="Ese archivo no es una copia de esta web.";return}m2.textContent="";
  const c=el("div","acc");c.append(boton("pri","Recuperar esta copia",async b=>{b.disabled=true;m2.textContent="Recuperando…";
   try{for(const[t,u,F]of[["buscador_notas","clave",n.map(z=>({clave:z.clave,marcada:!!z.marcada,estado:["pendiente","leida"].includes(z.estado)?z.estado:null,nota:String(z.nota||"").slice(0,20000),pdfs:Array.isArray(z.pdfs)?z.pdfs:[],actualizado:new Date().toISOString()}))],["buscador_subrayados","doc",s.map(z=>({doc:z.doc,marcas:z.marcas,actualizado:new Date().toISOString()}))]])for(let i=0;i<F.length;i+=200){const r=await priv("/rest/v1/"+t+"?on_conflict=user_id,"+u,{method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify(F.slice(i,i+200))});if(!r.ok)throw 0}
    m2.textContent="Recuperada. Actualizando la página…";setTimeout(()=>location.reload(),900)}catch{b.disabled=false;m2.textContent="No se ha podido recuperar entera. Inténtalo de nuevo."}}),boton("","Cancelar",()=>zona.replaceChildren()));
  zona.replaceChildren(el("p","","Copia "+de+": "+cuenta(n,s)+". Sustituye lo que tengas ahora en esas mismas normas y PDF. Lo demás no se toca."),c);zona.scrollIntoView({block:"nearest"})};
 const s2=sec("Copias semanales","Cada domingo se guarda una copia aparte, en un almacén privado distinto de la base de datos. Se conservan las 12 últimas."+(L&&!L.length?" Todavía no hay ninguna.":"")),u=el("ul","refs");
 if(!L)s2.append(el("p","","No se han podido consultar las copias."));
 for(const n of L||[]){const l=el("li"),c=el("div","acc"),f=n.slice(0,10),trae=async()=>{const r=await priv("/storage/v1/object/authenticated/copias/"+yoId()+"/"+n);if(!r.ok)throw 0;return r};
  c.append(el("span","",dia(f)),boton("","Descargar",async()=>{try{await entrega(new File([await(await trae()).blob()],"copia-normativa-"+n,{type:"application/json"}))}catch{m2.textContent="No se ha podido descargar."}}),boton("","Recuperar",async()=>{try{propone(await(await trae()).json(),"del "+dia(f))}catch{m2.textContent="No se ha podido leer."}}));l.append(c);u.append(l)}
 s2.append(u);
 const s3=sec("Recuperar desde un archivo","Elige el archivo que descargaste de aquí."),f=el("input");f.type="file";f.accept=".zip,.json";f.hidden=true;
 f.onchange=async()=>{const a=f.files[0];f.value="";if(!a)return;try{let t;if(/\.zip$/i.test(a.name)){if(!window.fflate)await guion("lib/fflate.js");const z=fflate.unzipSync(new Uint8Array(await a.arrayBuffer()),{filter:e=>e.name=="copia-de-seguridad.json"&&e.originalSize<60e6});t=fflate.strFromU8(z["copia-de-seguridad.json"])}else t=await a.text();propone(JSON.parse(t),"de "+a.name)}catch{m2.textContent="Ese archivo no es una copia de esta web."}};
 const c3=el("div","acc");c3.append(boton("","Elegir archivo",()=>f.click()),f);s3.append(c3,zona,m2);
 B.replaceChildren(s1,s2,s3);B.scrollTop=0}
$("copia").onclick=copias;
/* Exportar lo que se ve en pantalla, con notas y subrayados */
const COL={"#ffe45c":"Amarillo","#a6eb8a":"Verde","#ffb3cf":"Rosa"};
const filasDe=(L,S)=>L.map(x=>{const z=mia(x);return{f:x.f,t:x.t,n:x.n,r:x.r,org:x.org,e:x.e,tema:x.tema.join(", "),clave:x.clave||"",q:x.q||"",id:x.id||"",u:x.u,afecta:z.marcada,estado:z.estado=="leida"?"Leída":z.estado=="pendiente"?"Pendiente":"",nota:z.nota||"",
   sub:docs(x).flatMap(([d,n])=>(S.get(d)||[]).map(q=>({p:q.p+1,c:q.c.slice(1),cn:COL[q.c]||"",t:q.t||(q.n?"":"(sin texto)"),n:q.n||"",d:n})))}});
async function exporta(tipo){
 const a=$("avisoexp"),L=vis;if(!L.length){a.textContent="No hay normas que exportar.";return}a.textContent="Preparando el archivo…";
 try{const r=await priv("/rest/v1/buscador_subrayados?select=doc,marcas&marcas=neq.[]");if(!r.ok)throw 0;const S=new Map((await r.json()).map(z=>[z.doc,z.marcas]));
  if(!window.fflate)await guion("lib/fflate.js");
  const m=await import("./exporta.js?v=2");
  const b=m[tipo](filasDe(L,S)),u=URL.createObjectURL(b),h=el("a");h.href=u;const o=new Date();h.download="normativa-electrica-"+[o.getFullYear(),String(o.getMonth()+1).padStart(2,0),String(o.getDate()).padStart(2,0)].join("-")+(tipo=="excel"?".xlsx":".docx");h.click();setTimeout(()=>URL.revokeObjectURL(u),60000);
  a.textContent=(L.length==1?"Exportada 1 norma":"Exportadas "+L.length.toLocaleString("es-ES")+" normas")+" con tus notas y subrayados."}
 catch(e){a.textContent="No se ha podido preparar el archivo. Inténtalo de nuevo."}}
$("xls").onclick=()=>exporta("excel");$("doc").onclick=()=>exporta("word");
try{ses=JSON.parse(sessionStorage.getItem(KEY)||localStorage.getItem(KEY))}catch{}if(ses?.t)carga();
}
