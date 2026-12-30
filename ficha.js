/* Ficha de una norma en PDF, hecha en el propio navegador con pdf-lib */
const CAMB={"≤":"<=","≥":">=","₂":"2","→":"-","−":"-","\u2011":"-","\u00a0":" ","\u202f":" ","\t":" ","★":"","☆":""};
export async function ficha(P,d){
 const{PDFDocument,StandardFonts,rgb,PDFString}=P,D=await PDFDocument.create(),R=await D.embedFont(StandardFonts.Helvetica),B=await D.embedFont(StandardFonts.HelveticaBold);
 const vale=new Set(R.getCharacterSet()),lim=s=>[...String(s??"").normalize("NFC").replace(/[≤≥₂→−\u2011\u00a0\u202f\t★☆]/g,c=>CAMB[c])].filter(c=>c=="\n"||vale.has(c.codePointAt(0))).join("");
 const W=595.28,H=841.89,X=48,A=W-2*X,PIE=64,osc=rgb(.02,.13,.11),tinta=rgb(.13,.19,.17),gris=rgb(.34,.4,.38),verde=rgb(.04,.36,.29),linea=rgb(.82,.87,.85);
 D.setTitle(lim(d.t));D.setLanguage("es-ES");D.setSubject("Ficha de normativa eléctrica");D.setCreationDate(new Date());
 let p,y;const hoja=()=>{p=D.addPage([W,H]);y=H-X};
 const lineas=(s,f,t,a)=>{const o=[];for(const q of lim(s).split("\n")){let l="";for(let w of q.split(/ +/)){if(!w)continue;const z=l?l+" "+w:w;if(f.widthOfTextAtSize(z,t)<=a){l=z;continue}if(l)o.push(l);while(f.widthOfTextAtSize(w,t)>a){let n=w.length-1;while(f.widthOfTextAtSize(w.slice(0,n),t)>a)n--;o.push(w.slice(0,n));w=w.slice(n)}l=w}o.push(l)}return o};
 const sitio=n=>{if(y-n<PIE)hoja()};
 const texto=(s,{f=R,t=10.5,h=15,c=tinta,x=X,a=A,tras=0,junto=0}={})=>{const L=lineas(s,f,t,a);sitio(h*Math.min(L.length,2)+junto);for(const l of L){sitio(h);y-=h;if(l)p.drawText(l,{x,y:y+h*.28,size:t,font:f,color:c})}y-=tras};
 const parte=t=>{sitio(66);y-=10;p.drawLine({start:{x:X,y},end:{x:X+A,y},thickness:.75,color:linea});y-=8;texto(t,{f:B,t:13,h:18,c:verde,tras:3})};
 hoja();p.drawRectangle({x:0,y:H-40,width:W,height:40,color:osc});p.drawText("Ficha de normativa eléctrica",{x:X,y:H-25,size:11,font:B,color:rgb(1,1,1)});
 y=H-58;texto([d.fecha,d.org,d.estado].filter(Boolean).join("  ·  "),{t:9.5,h:14,c:gris,tras:3});
 texto(d.t,{f:B,t:20,h:25,c:osc,tras:4});if(d.n)texto(d.n,{t:9.5,h:13.5,c:gris,tras:2});
 parte("Resumen");for(const s of d.resumen)texto(s,{tras:5});if(d.afecta)texto("Afecta a: "+d.afecta+".",{tras:3});
 if(d.plazos.length){parte("Plazos y vigencia");for(const[a,b]of d.plazos){if(a){const w=132;const L=lineas(b,R,10.5,A-w);sitio(15*L.length);const y0=y;texto(a,{f:B,a:w-10});const y1=y;y=y0;texto(b,{x:X+w,a:A-w});y=Math.min(y,y1)-3}else texto(b,{tras:3})}}
 for(const[t,L]of d.partes)if(L.length){parte(t);for(const[a,b]of L){texto(a,{f:B,t:10,h:14,junto:15});texto(b,{t:10,h:14,tras:6})}}
 if(d.nota){parte("Notas");texto(d.nota,{tras:3})}
 if(d.sub.length){parte("Subrayados y notas en el PDF");for(const[a,b,n]of d.sub){if(b)texto("«"+b+"»",{t:10,h:14});if(n)texto("Nota: "+n,{f:B,t:10,h:14});texto(a,{t:8.5,h:12,c:gris,tras:5})}}
 if(d.u){parte("Texto oficial");const L=lineas(d.u,R,9.5,A);sitio(14*L.length);for(const l of L){y-=14;p.drawText(l,{x:X,y:y+4,size:9.5,font:R,color:verde});
  const an=D.context.register(D.context.obj({Type:"Annot",Subtype:"Link",Rect:[X,y,X+R.widthOfTextAtSize(l,9.5),y+13],Border:[0,0,0],A:{Type:"Action",S:"URI",URI:PDFString.of(encodeURI(decodeURI(d.u)))}}));p.node.addAnnot(an)}}
 const T=D.getPages();T.forEach((q,i)=>{q.drawText("Resumen orientativo a "+lim(d.hoy)+". No sustituye al texto oficial.",{x:X,y:32,size:8.5,font:R,color:gris});const n=(i+1)+" de "+T.length;q.drawText(n,{x:W-X-R.widthOfTextAtSize(n,8.5),y:32,size:8.5,font:R,color:gris})});
 return D.save()}
