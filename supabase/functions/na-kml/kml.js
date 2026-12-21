// Arma un KML (Google Earth / My Maps) con todos los registros, coloreados según la última evaluación.
// Lo usan la página (botón "Google Earth") y la función de Supabase que da el enlace en vivo.
(function(root){
const COL={ok:"2e9e5b",reg:"d9a400",prog:"2f7fd1",bad:"e0661c",no:"c62828",na:"8a969c"};
const EST={bueno:["Bueno","ok"],reparado:["Reparado","ok"],regular:["Regular","reg"],en_reparacion:["En reparación","prog"],malo:["Malo","bad"],pendiente:["Falta reparar","bad"],intransitable:["Intransitable","no"],sin:["Sin evaluar","na"]};
const TIPO={puente:"Puentes",camino:"Caminos",estructura:"Estructuras públicas"};
const x=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
const kcol=(h,a)=>a+h.slice(4,6)+h.slice(2,4)+h.slice(0,2); // KML usa aabbggrr
const fd=s=>{if(!s)return"";const p=String(s).split("-");return p.length===3?p[2]+"/"+p[1]+"/"+p[0]:s};
function buildKML(items,fotoBase,titulo){
 const st=Object.entries(COL).map(([k,h])=>`<Style id="p_${k}"><IconStyle><color>${kcol(h,"ff")}</color><scale>1.1</scale><Icon><href>https://maps.google.com/mapfiles/kml/shapes/placemark_circle.png</href></Icon></IconStyle><LabelStyle><scale>0.8</scale></LabelStyle></Style>
<Style id="b_${k}"><IconStyle><color>${kcol(h,"ff")}</color><scale>1.2</scale><Icon><href>https://maps.google.com/mapfiles/kml/shapes/square.png</href></Icon></IconStyle><LabelStyle><scale>0.8</scale></LabelStyle></Style>
<Style id="l_${k}"><LineStyle><color>${kcol(k==="na"?"d5dbde":h,"ff")}</color><width>${k==="na"?4:7}</width><gx:outerColor>ff181410</gx:outerColor><gx:outerWidth>0.3</gx:outerWidth></LineStyle></Style>`).join("\n");
 const pm=it=>{const e=EST[it.estado]||EST.sin,h=(it.hist||[]).slice().sort((a,b)=>(b.fecha||"").localeCompare(a.fecha||""));
  const fotos=h.flatMap(v=>v.fotos||[]).slice(0,6);
  const d=`<b>${x(e[0])}</b>${it.fecha?" · última evaluación "+fd(it.fecha):""}${it.por?" · "+x(it.por):""}<br>`+
   (it.sub?x(it.sub)+"<br>":"")+(it.calle?"Calle: "+x(it.calle)+"<br>":"")+
   (it.trabajos&&it.trabajos.length?"Falta: "+it.trabajos.map(x).join(", ")+"<br>":"")+(it.estimado?"Tiempo estimado: "+x(it.estimado)+"<br>":"")+
   (it.reparado?"Reparado el "+fd(it.reparado)+"<br>":"")+(it.notas?x(it.notas)+"<br>":"")+
   fotos.map(f=>`<img src="${x(fotoBase+f)}" width="240"><br>`).join("")+`Código ${x(it.id)}`;
  const geo=it.tipo==="camino"&&it.linea&&it.linea.length>1?`<LineString><tessellate>1</tessellate><coordinates>${it.linea.map(p=>p[1]+","+p[0]+",0").join(" ")}</coordinates></LineString>`:it.lat!=null?`<Point><coordinates>${it.lng},${it.lat},0</coordinates></Point>`:"";
  if(!geo)return"";const sty=(it.tipo==="camino"?"l_":it.tipo==="puente"?"b_":"p_")+e[1];
  return`<Placemark><name>${x(it.nombre||it.id)}</name><description><![CDATA[${d.replace(/]]>/g,"]]&gt;")}]]></description><styleUrl>#${sty}</styleUrl>${geo}</Placemark>`};
 const folders=Object.entries(TIPO).map(([t,n])=>{const a=items.filter(i=>i.tipo===t);
  const byE=Object.values(EST).map(e=>e[0]).filter((v,i,s)=>s.indexOf(v)===i).map(lbl=>{const b=a.filter(i=>(EST[i.estado]||EST.sin)[0]===lbl);return b.length?`<Folder><name>${x(lbl)} (${b.length})</name>${b.map(pm).join("")}</Folder>`:""}).join("");
  return`<Folder><name>${n} (${a.length})</name>${byE}</Folder>`}).join("\n");
 return`<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2" xmlns:gx="http://www.google.com/kml/ext/2.2"><Document><name>${x(titulo||"Puentes y caminos de Nueva Alborada")}</name>
${st}
${folders}
</Document></kml>`}
root.buildKML=buildKML;if(typeof module!=="undefined")module.exports={buildKML};
})(typeof self!=="undefined"?self:globalThis);
