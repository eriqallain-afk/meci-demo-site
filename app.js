const steps=[
 {title:"Routage",short:"Routage",key:"router",agent:"MECI-OPS-RouterIA",description:"Identifie le distributeur et l'intention, puis vérifie l'accord écrit.",details:"Intention distributor_endpoint_check détectée : audit d'un distributeur, pôle infrastructure. Aucun accès réel."},
 {title:"Autorisation",short:"G2",key:"liaison",agent:"MECI-LiaisonMaster",description:"Prépare l'approbation du script et la validation G2.",details:"Périmètre de collecte, accord écrit et approbation du script. La simulation exige une décision explicite."},
 {title:"Audit des postes",short:"Postes",key:"endpoint",agent:"MECI-EndpointAuditor",description:"Santé, configuration, protection et performances.",details:"Simule les résultats des contrôles B-01, B-02, BE-02 et BE-03. Évaluation selon les références disponibles; aucune modification."},
 {title:"Audit des accès",short:"Accès",key:"access",agent:"MECI-AccessAuditor",description:"Permissions applicatives et comptes génériques.",details:"Simule les résultats de l'audit de permissions du dossier applicatif et des comptes génériques. Aucun accès à un serveur."},
 {title:"Rapport d'écarts",short:"Rapport",key:"report",agent:"MECI-ReportMaster",description:"Consolide les contrôles et les écarts priorisés.",details:"Consolide les résultats simulés. Les mesures ou références manquantes restent INCONNU."},
 {title:"Compte rendu",short:"Liaison",key:"liaison",agent:"MECI-LiaisonMaster",description:"Prépare le compte rendu pour l'équipe TI.",details:"Un brouillon est préparé. L'humain demeure responsable de relire et transmettre le compte rendu; aucun envoi externe."},
 {title:"Archivage",short:"Dossier",key:"dossier",agent:"MECI-OPS-DossierIA",description:"Trace les décisions et finalise le dossier.",details:"Prépare le journal de simulation et le dossier final. Aucun archivage chez un client ou dans Factory."}
];
const commands=[
 ["router","MECI-OPS-RouterIA","/route Audit d'un distributeur MEC-INOV en staging"],
 ["liaison","MECI-LiaisonMaster","/prerequis DIST-TEST-001"],
 ["endpoint","MECI-EndpointAuditor","/distributeur DIST-TEST-001"],
 ["access","MECI-AccessAuditor","/script-acces DIST-TEST-001"],
 ["report","MECI-ReportMaster","/rapport DIST-TEST-001"],
 ["dossier","MECI-OPS-DossierIA","/dossier DIST-TEST-001"]
];
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
$("workflow").innerHTML=steps.map((s,i)=>'<div class="workflow-card '+(i===1?"gate":"")+'"><span class="step-no">'+(i+1)+'</span><b>'+esc(s.title)+'</b><small>'+esc(s.agent)+'</small><p>'+esc(s.description)+'</p>'+'</div>').join("");
$("agentCommands").innerHTML=commands.map(([key,name,cmd],i)=>'<div class="command-row">'+'<strong>'+esc(name)+'</strong>'+'<code>'+esc(cmd)+'</code><button class="copy" data-copy="'+i+'" type="button">Copier</button></div>').join("");
let toastTimer;function toast(msg){clearTimeout(toastTimer);$("toast").hidden=false;$("toast").textContent=msg;toastTimer=setTimeout(()=>$("toast").hidden=true,2800)}
async function copy(text){try{await navigator.clipboard.writeText(text);toast("Commande copiée.")}catch(e){let area=document.createElement("textarea");area.value=text;area.style.position="fixed";area.style.opacity="0";document.body.appendChild(area);area.select();try{if(document.execCommand("copy"))toast("Commande copiée.");else toast("Copie impossible : sélectionnez la commande.")}catch{toast("Copie impossible : sélectionnez la commande.")}area.remove()}}
document.querySelectorAll("[data-copy]").forEach(b=>b.onclick=()=>copy(commands[+b.dataset.copy][2]));
let run=null;
const stamp=()=>new Date().toISOString();
function event(type,extra={}){run.journal.push({date:stamp(),run:run.site,agent:extra.agent||steps[Math.max(0,Math.min(run.current,6))].agent,type,playbook:"MECI_DISTRIBUTEUR_AUDIT",etape:Math.min(run.current+1,7),details:{simulation:true},...extra})}
function makeRows(config){
 const rows=[];
 for(let i=1;i<=config.count;i++){
  const post="POSTE-"+String(i).padStart(2,"0"),last=i===config.count;
  const mixed=config.scenario==="mixte",perf=config.scenario==="performance",conform=config.scenario==="conforme";
  rows.push(
   {post,control:"Processeur",status:mixed&&i===1?"ÉCART":"OK",detail:mixed&&i===1?"i3 fictif (i5 minimum)":"Intel Core i5 fictif",group:"endpoint"},
   {post,control:"Mémoire",status:mixed&&last?"ÉCART":"OK",detail:mixed&&last?"8 Go fictifs (16 Go minimum)":"16 Go fictifs",group:"endpoint"},
   {post,control:"Antivirus / exclusions",status:mixed&&i===1?"ÉCART":"OK",detail:mixed&&i===1?"Couverture fictive d'un dossier MEC-INOV absente":"Protection et exclusions simulées conformes",group:"endpoint"},
   {post,control:"Performance",status:perf&&last?"ÉCART":"INCONNU",detail:perf&&last?"Lenteur fictive signalée; analyse requise":"Seuil ou mesure de performance non fourni",group:"endpoint"},
   {post,control:"Version Windows / BIOS / DNS",status:"INCONNU",detail:"Références site et version cible à confirmer",group:"endpoint"},
   {post,control:"Accès au dossier",status:mixed&&last?"ÉCART":"OK",detail:mixed&&last?"Accès fictivement insuffisant":"Accès requis simulé",group:"access"},
   {post,control:"Comptes génériques",status:mixed&&i===1?"ÉCART":"OK",detail:mixed&&i===1?"Compte partagé fictif à vérifier":"Aucun compte partagé fictif détecté",group:"access"}
  );
 }
 return rows;
}
function setConfigDisabled(value){$("configForm").querySelectorAll("input,select,button").forEach(x=>x.disabled=value)}
$("configForm").addEventListener("submit",e=>{e.preventDefault();run={site:$("site").value.trim(),count:+document.querySelector('input[name="count"]:checked').value,scenario:$("scenario").value,current:1,completed:1,gate:"en_attente",rows:[],journal:[],finished:false};const r={date:stamp(),agent:"MECI-OPS-RouterIA",type:"routage",run:run.site,playbook:"MECI_DISTRIBUTEUR_AUDIT",etape:1,intent:"distributor_endpoint_check",cible:"MECI-EndpointAuditor",confiance:"haute",details:{simulation:true}};run.journal.push(r);event("gate",{agent:"MECI-LiaisonMaster",gate:"G2",decision:"en_attente"});setConfigDisabled(true);render();});
$("resetTop").onclick=()=>{run=null;setConfigDisabled(false);render();toast("Parcours réinitialisé.")};
function goNext(){
 if(!run||run.finished||run.gate!=="approuve")return;
 const step=run.current;
 if(step===2)run.rows=makeRows(run).filter(x=>x.group==="endpoint");
 if(step===3)run.rows.push(...makeRows(run).filter(x=>x.group==="access"));
 event(step===6?"cloture":"livrable");
 run.completed=step+1;
 if(step===6){run.finished=true;render();return}
 run.current++;render();
}
function approve(){if(!run||run.current!==1||run.gate==="approuve")return;run.gate="approuve";event("gate",{agent:"HUMAIN",gate:"G2",decision:"approuve",role:"TI-CLIENT"});run.completed=2;run.current=2;render()}
function refuse(){if(!run||run.current!==1)return;run.gate="refuse";event("gate",{agent:"HUMAIN",gate:"G2",decision:"refuse",role:"TI-CLIENT"});render()}
const pill=(v,cls)=>'<span class="pill '+cls+'">'+esc(v)+'</span>';
function metrics(rows){let ok=rows.filter(r=>r.status==="OK").length,ec=rows.filter(r=>r.status==="ÉCART").length,unk=rows.length-ok-ec;return [["Contrôles simulés",rows.length,""],["OK simulés",ok,"color:#007f75"],["Écarts simulés",ec,"color:#ac4740"],["Inconnus",unk,"color:#9b650d"]].map(([l,v,c])=>'<div class="metric"><b style="'+c+'">'+v+'</b><span>'+l+'</span></div>').join("")}
function showTable(rows){return '<h4>Résultats simulés — '+rows.length+' contrôles</h4><table><thead><tr><th>Poste</th><th>Contrôle et constat fictif</th><th>État</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+esc(r.post)+'</td><td><strong>'+esc(r.control)+'</strong><br>'+esc(r.detail)+'</td><td>'+pill(r.status,r.status==="OK"?"ok":r.status==="ÉCART"?"bad":"pending")+'</td></tr>').join("")+'</tbody></table>'}
function download(){
 let data={staging:true,simulation:true,site:run.site,postes:run.count,scenario:run.scenario,gate_G2:run.gate,etat:run.finished?"simulation_terminee":"simulation_en_cours",controles:run.rows,journal:run.journal,date:stamp(),avertissement:"Données entièrement fictives. Aucun test réel, aucune conformité réelle attestée."};let a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));a.download=run.site+"-AUDIT-SIMULATION.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);toast("Dossier de simulation téléchargé.")
}
function addButton(label,cls,callback){const b=document.createElement("button");b.type="button";b.className="button "+cls;b.textContent=label;b.onclick=callback;$("actions").append(b)}
function render(){
 const done=run?.completed||0,cur=run?.current??-1;
 $("progress").style.width=(done/7*100)+"%";$("progressLabel").textContent=done+" / 7 étapes";
 $("gateLabel").textContent=run?"G2 "+({en_attente:"en attente",approuve:"simulée approuvée",refuse:"simulée refusée"}[run.gate]):"G2 non demandée";
 $("stageList").innerHTML=steps.map((s,i)=>'<div class="stage-chip '+(i<done?"done":i===cur?"current":"")+'"><b>'+(i<done?"✓":i+1)+'</b>'+esc(s.short)+'</div>').join("");
 $("actions").replaceChildren();$("metrics").innerHTML=run?.rows.length?metrics(run.rows):"";$("report").hidden=true;$("report").innerHTML="";
 if(!run){$("runLabel").textContent="DOSSIER DE TEST";$("runTitle").textContent="Prêt à démarrer";$("runStatus").className="pill neutral";$("runStatus").textContent="En attente";$("stageDetail").innerHTML="<h4>Configurez votre scénario</h4><p>Le routeur sélectionnera le playbook MECI_DISTRIBUTEUR_AUDIT. La collecte simulée restera bloquée tant que G2 n'est pas approuvée.</p><p>Suivez ensuite les contrôles et le rapport jusqu'à l'archivage du dossier fictif.</p>";return}
 $("runLabel").textContent=run.site+" · "+run.count+" POSTE"+(run.count>1?"S":"");
 if(run.finished){$("runTitle").textContent="Dossier de simulation terminé";$("runStatus").className="pill ok";$("runStatus").textContent="7 étapes terminées";$("stageDetail").innerHTML="<h4>Simulation clôturée</h4><p>Le rapport et le journal d'événements sont prêts à être exportés. Aucune intervention réelle, aucun envoi et aucun archivage distant n'ont eu lieu.</p>";$("report").hidden=false;$("report").innerHTML=showTable(run.rows);addButton("Télécharger le dossier JSON","primary",download);addButton("Imprimer le rapport","light",()=>window.print());return}
 const s=steps[cur];$("runTitle").textContent=s.title;$("runStatus").className="pill "+(cur===1?"pending":"neutral");$("runStatus").textContent=cur===1?(run.gate==="refuse"?"Bloqué · G2":"Validation requise"):"Simulation";
 $("stageDetail").innerHTML='<p class="agentline">'+esc(s.agent)+'</p><h4>'+esc(s.title)+'</h4><p>'+esc(s.details)+'</p>';
 if(cur===1){$("stageDetail").innerHTML+=run.gate==="refuse"?'<p><strong>G2 refusée.</strong> Aucune collecte n’a été simulée.</p>':'<p><strong>Accord simulé seulement :</strong> confirmer l’autorisation fictive du distributeur et l’approbation des collectes de lecture seule.</p>';addButton("Approuver G2 · simulation","primary",approve);if(run.gate!=="refuse")addButton("Refuser G2","danger",refuse);return}
 if(run.rows.length&&cur>=4){$("report").hidden=false;$("report").innerHTML=showTable(run.rows)}
 const labels={2:"Simuler l'audit des postes",3:"Simuler l'audit des accès",4:"Consolider le rapport fictif",5:"Préparer le compte rendu fictif",6:"Clôturer le dossier fictif"};
 addButton(labels[cur]||"Continuer","primary",goNext);if(cur>=5)addButton("Télécharger le dossier JSON","light",download)
}
render();
