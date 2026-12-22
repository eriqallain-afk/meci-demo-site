const PRIX={
 kreo:{nom:"Kreo Pro",usage:"Lecture de plans par IA",mois:n=>175*n,detail:"175 $ US par utilisateur, par mois"},
 togal:{nom:"Togal Growth",usage:"Lecture de plans par IA",mois:n=>n<4?299*n:null,detail:"299 $ par utilisateur, par mois ; sur devis à partir de 4 utilisateurs"},
 leap:{nom:"Leap",usage:"Soumissions de portes et fenêtres",mois:n=>299+79*(n-1),detail:"299 $ par mois, puis 79 $ par membre ajouté (prix courant)"},
 sharp:{nom:"MarketSharp Standard",usage:"Soumissions de portes et fenêtres",mois:n=>182+40*(n-1),detail:"182 $ par mois, puis 40 $ par utilisateur ajouté"}
};
const $m=id=>document.getElementById(id),argent=v=>v.toLocaleString("fr-CA")+" $";
function calcul(){
 const n=Math.min(100,Math.max(1,parseInt($m("nb").value,10)||1)),lecture=PRIX[$m("lecture").value],soum=PRIX[$m("soum").value];
 const lignes=Object.values(PRIX).map(p=>({nom:p.nom,usage:p.usage,detail:p.detail,an:p.mois(n)===null?null:p.mois(n)*12}));
 const a=lecture.mois(n),b=soum.mois(n),total=a===null?null:(a+b)*12;
 lignes.push({nom:"Les deux outils ensemble",usage:lecture.nom+" + "+soum.nom,detail:total===null?"Le prix de "+lecture.nom+" est sur devis pour ce nombre d'utilisateurs":"Total des deux abonnements",an:total,fort:true});
 const mieux=parseFloat($m("autre").value.replace(/[\s\u00a0]/g,"").replace(",","."));
 if(mieux>0)lignes.push({nom:"Votre montant",usage:"Saisi à l'écran",detail:"Reste dans ce navigateur, rien n'est enregistré",an:mieux,moi:true});
 const max=Math.max(...lignes.map(l=>l.an||0));
 $m("nbTexte").textContent=n+(n>1?" utilisateurs":" utilisateur");
 $m("barres").innerHTML=lignes.map(l=>`<div class="barre${l.fort?" fort":""}${l.moi?" moi":""}"><div class="barre-tete"><b>${l.nom}</b><strong>${l.an===null?"Sur devis":argent(l.an)+" / an"}</strong></div><div class="piste"><i style="width:${l.an?Math.max(1,l.an/max*100):0}%"></i></div><small>${l.usage} · ${l.detail}</small></div>`).join("");
}
["nb","lecture","soum","autre"].forEach(i=>$m(i).addEventListener("input",calcul));calcul();
