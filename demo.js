const $=id=>document.getElementById(id);
const ETAPES=["Lecture du plan","Erreurs","Soumission","Import Diamant","Commande"];
const L=Object.fromEntries(DEMO.lignes.map(l=>[l.repere,l])),ORDRE=["F1","F2","F3","F4","P1","P2"];
const TYPES={F1:"Fenêtre à battant",F2:"Fenêtre coulissante",F3:"Fenêtre fixe",F4:"Fenêtre à battant",P1:"Porte d'entrée",P2:"Porte-patio"};
const EXEMPLE={};DEMO.questions.forEach(q=>EXEMPLE[q.repere+"."+q.champ]=L[q.repere].options[q.champ].valeur);
const PROV={plan:"Plan",document:"Note de l'entrepreneur",vendeur:"Vendeur","défaut":"Valeur par défaut"};
let e;
function depart(){e={etape:0,lu:false,f1:null,f3:false,p2:false,rep:{},sens:null,importe:false,approuve:false,essai:false,mesure:null,v2:false,envoye:false,msg:""}}
const pill=(t,c)=>`<span class="pill ${c}">${t}</span>`,conf=c=>pill(c[0].toUpperCase()+c.slice(1),c==="haute"?"ok":c==="moyenne"?"pending":"bad");
const btn=(a,t,c="primary",d=false)=>`<button type="button" class="button ${c}" data-a="${a}"${d?" disabled":""}>${t}</button>`;
const tableau=(h,r)=>`<div class="defile"><table><thead><tr>${h.map(x=>`<th>${x}</th>`).join("")}</tr></thead><tbody>${r.map(x=>`<tr>${x.map(y=>`<td>${y}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const cotes=r=>r==="P2"?(e.mesure?e.mesure+" × 80 po":"À mesurer"):r==="F3"&&e.f3&&!e.mesure?"À mesurer":L[r].largeur_plan+" × "+L[r].hauteur_plan;
const qte=r=>r==="F1"?(e.f1||"3 ou 4"):L[r].quantite;
function minoritaires(){const s={F1:e.rep["F1.sens_ouverture"],F4:e.rep["F4.sens_ouverture"]};return s.F1&&s.F4&&s.F1!==s.F4?["F4"]:[]}
const manque=()=>DEMO.questions.filter(q=>!e.rep[q.repere+"."+q.champ]);
const choix=(a,v,t,on)=>`<button type="button" class="choix${on?" actif":""}" data-a="${a}" data-v="${v}" aria-pressed="${!!on}">${t}</button>`;
function carte(titre,texte,actions,ok){return `<article class="erreur${ok?" reglee":""}"><div><h4>${titre}</h4><p>${texte}</p></div><div class="choix-rang">${actions}</div></article>`}

function vue(){
 if(e.etape===0)return `<h3>Lire le plan de l'entrepreneur</h3><p>Plan d'un bungalow, tableau des portes et fenêtres et note de l'entrepreneur.</p><figure class="plan"><img src="assets/plan-fictif.webp" width="1130" height="690" alt="Plan fictif du rez-de-chaussée d'un bungalow avec les repères F1 à F4, P1 et P2">${e.lu?reperes():""}</figure>`+
  (e.lu?`<p class="resultat"><b>6 types trouvés.</b> Trois demandent l'attention du vendeur.</p>`+tableau(["Repère","Type","Dimensions","Qté","Confiance"],ORDRE.map(r=>[`<strong>${r}</strong>`,TYPES[r],r==="P2"?"72 ou 96 × 80 po":cotes(r),qte(r),conf(L[r].confiance)]))+btn("suite","Vérifier les erreurs"):btn("lire","Lire le plan"));
 if(e.etape===1){const ok=e.f1&&e.f3&&e.p2;return `<h3>Trois erreurs trouvées avant la soumission</h3><p>MECI signale. Le vendeur décide.</p>`+
  carte("F1 : 3 ou 4 fenêtres ?","Le tableau en compte 3. Le plan révisé et la note de l'entrepreneur en montrent 4.",choix("f1",3,"Garder 3",e.f1===3)+choix("f1",4,"Retenir 4",e.f1===4),e.f1)+
  carte("F3 : cotes approximatives","Les ouvertures existantes n'ont pas été relevées. Le tableau indique 24 × 60 po.",choix("f3",1,"À mesurer",e.f3),e.f3)+
  carte("P2 : largeur absente","Le client hésite entre 72 et 96 po.",choix("p2",1,"À mesurer",e.p2),e.p2)+
  btn("suite","Valider la liste","primary",!ok)+(ok?"":`<p class="aide">Réglez les trois points pour continuer.</p>`)}
 if(e.etape===2){const m=manque(),q=DEMO.questions,mi=minoritaires();
  return `<h3>Préparer la soumission</h3><p>MECI a rempli ce que le plan et la note indiquent. Il reste ${m.length} question${m.length>1?"s":""} sur ${q.length} pour le vendeur.</p><div class="questions">`+
  q.map(x=>{const k=x.repere+"."+x.champ;return `<label><span><b>${x.repere}</b> ${x.question}</span>${x.choix?`<select data-q="${k}"><option value="">Choisir</option>${x.choix.map(c=>`<option${e.rep[k]===c?" selected":""}>${c}</option>`).join("")}</select>`:`<input data-q="${k}" value="${e.rep[k]||""}" placeholder="Ex. 6 po" maxlength="24">`}</label>`}).join("")+`</div>`+
  (m.length?btn("exemple","Remplir avec l'exemple","ghost"):mi.length?carte("F4 : sens d'ouverture différent",`F4 s'ouvre à ${e.rep["F4.sens_ouverture"]}, les ${e.f1} fenêtres F1 à ${e.rep["F1.sens_ouverture"]}.`,choix("sens","corriger","Corriger F4",false)+choix("sens","confirmer","Confirmer l'exception",e.sens==="confirmer"),e.sens):`<p class="resultat"><b>Sens d'ouverture conforme.</b> Toutes les fenêtres à battant s'ouvrent du même côté.</p>`)+
  btn("suite","Créer le fichier pour Diamant","primary",m.length>0||(mi.length>0&&!e.sens))}
 if(e.etape===3){const o=L.F1.options;return `<h3>Importer dans Diamant</h3><p>Le fichier est importé par une personne. MECI ne se connecte pas à Diamant.</p><div class="deux"><div class="bloc"><h4>Dans le fichier</h4><p>Exemple pour F1, avec la source de chaque réponse.</p>${tableau(["Réponse","Source"],[["Quantité : "+e.f1,"Vendeur"],["Dimensions : "+cotes("F1"),"Plan"],["Ouverture : "+e.rep["F1.sens_ouverture"],"Vendeur"],["Extérieur : "+o.couleur_exterieure.valeur,PROV[o.couleur_exterieure.provenance]],["Vitrage : "+o.vitrage.valeur+", "+o.gaz.valeur,PROV[o.vitrage.provenance]],["Matériau : "+o.materiau.valeur,PROV[o.materiau.provenance]]])}</div><div class="bloc"><h4>Fait par Diamant</h4><ul class="diamant">${["Client retrouvé ou créé","Code de produit","Dimension de commande","Prix et taxes"].map(x=>`<li class="${e.importe?"fait":""}">${x}</li>`).join("")}</ul>${e.importe?"":btn("importer","Simuler l'import")}</div></div>`+
  (e.importe?`<p class="resultat"><b>Import simulé.</b> Le vendeur vérifie le prix calculé par Diamant, puis approuve la soumission.</p>`+btn("approuver","Approuver la soumission"):"")+
  `<p class="aide">Le format du fichier est provisoire. Il sera ajusté sur un vrai fichier de MEC-INOV.</p>`}
 if(e.envoye)return `<h3>Commande confirmée</h3><p class="resultat"><b>Simulation terminée.</b> Aucune commande n'a été transmise.</p>${tableau(["Repère","Produit","Dimensions","Qté"],ORDRE.map(r=>[`<strong>${r}</strong>`,TYPES[r],cotes(r),qte(r)]))}<p>Un deuxième envoi de la même commande serait refusé.</p>${btn("depart","Recommencer","ghost")}`;
 if(!e.essai)return `<h3>Commander à l'usine</h3><p>L'entrepreneur a accepté la soumission. MECI contrôle la commande avant tout envoi.</p>${btn("essai","Préparer la commande")}`;
 if(!e.v2)return `<h3>Commande bloquée</h3><p class="blocage"><b>F3 et P2 sont encore « À mesurer ».</b> Aucune fabrication ne part avec une cote estimée.</p>`+
  (e.mesure?`<p>Mesures reçues : F3 ${cotes("F3")}, P2 ${cotes("P2")}. La soumission révisée retourne dans Diamant et le vendeur l'approuve de nouveau.</p>${btn("v2","Approuver la version 2")}`:`<p>Simulez le retour du chantier. Quelle largeur a été mesurée pour P2 ?</p><div class="choix-rang">${choix("mesure","72 po","72 po")}${choix("mesure","96 po","96 po")}</div>`);
 return `<h3>Dernière confirmation du vendeur</h3>${tableau(["Contrôle","Résultat"],["Soumission approuvée, version 2","Lignes identiques à la soumission","Aucune cote « À mesurer »","Aucun envoi précédent"].map(x=>[x,pill("OK","ok")]))}<form id="envoi"><label for="phrase">Écrivez exactement <code>ENVOYER CMD-1</code></label><div class="envoi-rang"><input id="phrase" autocomplete="off" spellcheck="false"><button class="button primary">Confirmer</button></div><p class="aide" role="alert">${e.msg}</p></form><p class="aide">Le canal de réception de l'usine reste à confirmer avec MEC-INOV.</p>`;
}
function reperes(){const p=[["P2",119,180],["F2",212,180],["F3",362,180],["F1",57,332],["F3",537,350],["F1",111,449],["F1",179,449],["F1",246,449],["P1",314,449],["F4",426,449]];
 return p.map(([r,x,y])=>`<i class="cible ${L[r].confiance}" style="left:${((x*13/6-90)/11.3).toFixed(1)}%;top:${((y*13/6-340)/6.9).toFixed(1)}%"></i>`).join("")}
function rendre(focus){
 $("etapes").innerHTML=ETAPES.map((t,i)=>`<li class="${i<e.etape||e.envoye?"done":i===e.etape?"current":""}"${i===e.etape?' aria-current="step"':""}><b>${i+1}</b><span>${t}</span></li>`).join("");
 $("scene").innerHTML=vue();
 if(focus){const h=$("scene").querySelector("h3");h.tabIndex=-1;h.focus({preventScroll:true});if($("etapes").getBoundingClientRect().top<0)$("etapes").scrollIntoView()}
}
$("scene").addEventListener("click",ev=>{const b=ev.target.closest("[data-a]");if(!b)return;const a=b.dataset.a,v=b.dataset.v;let f=false;
 if(a==="lire")e.lu=true;else if(a==="suite"){e.etape++;f=true}else if(a==="f1")e.f1=+v;else if(a==="f3")e.f3=true;else if(a==="p2")e.p2=true;
 else if(a==="exemple")Object.assign(e.rep,EXEMPLE);else if(a==="sens"){if(v==="corriger")e.rep["F4.sens_ouverture"]=e.rep["F1.sens_ouverture"];else e.sens="confirmer"}
 else if(a==="importer")e.importe=true;else if(a==="approuver"){e.approuve=true;e.etape=4;f=true}else if(a==="essai"){e.essai=true;f=true}
 else if(a==="mesure")e.mesure=v;else if(a==="v2"){e.v2=true;f=true}else if(a==="depart"){depart();f=true}
 rendre(f)});
$("scene").addEventListener("change",ev=>{const k=ev.target.dataset.q;if(!k)return;e.rep[k]=ev.target.value.replace(/[<>"&]/g,"").trim();e.sens=null;rendre()});
$("scene").addEventListener("submit",ev=>{ev.preventDefault();if($("phrase").value==="ENVOYER CMD-1"){e.envoye=true;rendre(true)}else{e.msg="Confirmation refusée. Le texte doit être exactement ENVOYER CMD-1.";rendre();$("phrase").focus()}});
$("recommencer").addEventListener("click",()=>{depart();rendre(true)});
depart();rendre();
