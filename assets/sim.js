/* Simulateur du score DMDE 2025. Tout le calcul se fait ici, dans le navigateur.
   Aucune donnée n'est envoyée, enregistrée ni conservée (ni serveur, ni cookie, ni stockage local).
   Coefficients : Programme 1 (modèle sans pré-remplissage) et Programme 3 (avec pré-remplissage),
   pondération : Programme 4. Code publié par la Cnaf sur caf.fr. */
{
// [libellé, coefficient modèle 1, coefficient modèle 2] ; null = critère absent de ce modèle ; 0 = situation de référence
const Q=[
{s:"Votre foyer",id:"actfoy",l:"Qui travaille dans votre foyer ?",o:[["Personne seule, ou couple dont le conjoint travaille",0,0],["Couple : les deux travaillent",-0.22580299159804,-0.218461131242554],["Vous ou votre conjoint êtes à la retraite",-0.191564794963231,-0.506000080264319],["Couple : un des deux est sans activité",0.235490189324805,0.23308604638705]],h:"Si plusieurs cas s'appliquent, l'algorithme retient d'abord « les deux travaillent », puis « retraite »."},
{s:"Votre foyer",id:"enf",l:"Vos enfants qui avaient déjà 16 ans il y a deux ans (18 ans environ aujourd'hui)",o:[["Pas d'enfant de cet âge",0,null],["Au moins un est étudiant",0.382218723967353,null],["Au moins un est salarié",-0.0189055518430324,null],["Au moins un est sans activité",0.450229938408642,null],["Autre : apprenti, stagiaire, chômeur, lycéen",0.194073045778414,null]],h:"L'âge est mesuré 24 mois en arrière. Dernière situation connue ; l'algorithme retient dans l'ordre : étudiant, salarié, sans activité, autre."},
{s:"Votre foyer",id:"e19",l:"Un enfant de 19 ans ou plus vit chez vous",o:[["Non",0,0],["Oui",0.398344888954963,0.765016234147916]]},
{s:"Votre foyer",id:"tut",l:"Votre dossier est géré par une tutelle (association, Udaf)",o:[["Non",0,0],["Oui",-1.11626918634528,-1.35590601330404]]},
{s:"Ce que vous recevez, en moyenne par mois sur l'année",id:"pf",l:"Total de toutes vos prestations",o:[["Jusqu'à 200 €",0,0],["De 200 à 1 417 €",0.401089433545389,0.596114723283331],["Plus de 1 417 €",0.631837252983429,1.08838841158982]],h:"Aides au logement, allocations familiales, prime d'activité, RSA, etc. additionnés. Les montants de cette partie sont en euros de 2024 : l'algorithme suit les revalorisations."},
{s:"Ce que vous recevez, en moyenne par mois sur l'année",id:"ppa",l:"Prime d'activité",o:[["Aucune",0,0],["Jusqu'à 150 €",0.219450933497266,0.40603661787959],["De 150 à 250 €",0.619948517468301,0.696245606197962],["Plus de 250 €",0.992857824450726,0.969661805744464]]},
{s:"Ce que vous recevez, en moyenne par mois sur l'année",id:"rsa",l:"RSA",o:[["Aucun",0,null],["Jusqu'à 545 €",0.259416694509696,null],["De 545 à 560 €",0.163803545337295,null],["Plus de 560 €",0.606304038951108,null]]},
{s:"Ce que vous recevez, en moyenne par mois sur l'année",id:"af",l:"Allocations familiales",o:[["Aucune",0,null],["Jusqu'à 155 €",-0.0044436592995057,null],["De 155 à 335 €",-0.0816859410057146,null],["De 335 à 525 €",-0.253022496894046,null],["Plus de 525 €",-0.223170186377616,null]]},
{s:"Ce que vous recevez, en moyenne par mois sur l'année",id:"cf",l:"Complément familial",o:[["Aucun",0,null],["Montant partiel (moins que le montant de base)",0.620650664542172,null],["Montant de base",0.36329376675294,null],["Montant majoré",0.441770746103184,null]],h:"Le code utilise des seuils de 191 et 195 € en euros de 2024, qui encadrent le montant de base."},
{s:"Vos revenus et vos déclarations",id:"rev",l:"Revenus du foyer par mois, comparés au Smic",o:[["Aucun revenu",0,0],["Moins de 0,4 Smic",0.0072219607841759,0.0695374361658105],["De 0,4 à 0,6 Smic",-0.186065003896022,-0.183361870786491],["De 0,6 à 1 Smic",0.0698700953639816,-0.0265547949772455],["De 1 à 1,5 Smic",0.0667251008950606,-0.0265547949772455],["De 1,5 à 2 Smic",-0.0424640350090223,-0.2151149261244],["2 Smic ou plus",-0.68909663975683,-1.03887820728259]],h:"Salaires, revenus du patrimoine, chômage et pensions connus de la Caf, rapportés au Smic mensuel."},
{s:"Vos revenus et vos déclarations",id:"dtr",l:"Vous remplissez des déclarations trimestrielles (RSA, prime d'activité)",o:[["Non, jamais en 2 ans",0,null],["Oui, en déclarant une pension alimentaire",0.633203801026115,null],["Oui, sans pension alimentaire",0.641104586433558,null]],h:"La Cnaf appelle ce critère « pension alimentaire », mais remplir ces déclarations suffit à le déclencher."},
{s:"Vos revenus et vos déclarations",id:"nsa",l:"Activité non salariée (indépendant, micro-entrepreneur) dans les 2 dernières années",o:[["Non",0,0],["Oui, sans interruption sur les 2 ans",0,0.601370265789776],["Oui, avec un début ou un arrêt",0.601459840795718,0.601370265789776]],h:"L'ancien modèle ne compte que le début ou l'arrêt de l'activité ; le nouveau, sa simple présence."},
{s:"Vos revenus et vos déclarations",id:"abat",l:"Vos ressources ont été abattues ou neutralisées (chômage, arrêt d'activité)",o:[["Non",0,null],["Oui, dans les 12 derniers mois",0.199762665672242,null],["Oui, il y a 13 à 24 mois",0.0404041230396551,null]]},
{s:"Vos revenus et vos déclarations",id:"sig",l:"Vous avez corrigé à la baisse des ressources pré-remplies",o:[["Non, ou corrections vérifiées par la Caf",null,0],["Oui, sur au moins 2 déclarations, de plus de 150 € en moyenne",null,1.07873060875919]],h:"Parmi les 4 dernières déclarations trimestrielles, sans vérification par le service dédié de la Caf. L'écart est moyenné sur les membres du foyer."},
{s:"Ce qui s'est passé sur votre dossier",id:"rsac",l:"Entrées ou sorties du RSA dans les 12 derniers mois",o:[["Aucune",0,0],["Une",0.0505921728523961,0.392843693960714],["Deux ou plus",0.232014590087783,0.566339219107945]]},
{s:"Ce qui s'est passé sur votre dossier",id:"conl",l:"Vous avez confirmé garder un logement étudiant l'été (2 ans)",o:[["Non",0,0],["Oui",0.576192785514102,0.190921469082153]]},
{s:"Ce qui s'est passé sur votre dossier",id:"proa",l:"Un projet d'accompagnement RSA a été enregistré (2 ans)",o:[["Non",0,null],["Oui",-0.148180094899106,null]]},
{s:"Ce qui s'est passé sur votre dossier",id:"vol",l:"Vous employez une assistante maternelle ou une garde à domicile (2 ans)",o:[["Non",0,0],["Oui",-0.41019743737932,-0.543772640356523]]}
];
const I1=-1.23566057969628,I2=-0.829837471812812;
const P=[
["Couple, un seul salaire",{actfoy:3,pf:1,ppa:2,af:2,dtr:2,rev:3}],
["Mère seule au RSA, deux enfants",{pf:1,rsa:3,af:1,dtr:1}],
["Micro-entrepreneur",{nsa:2,ppa:1,dtr:2,rsac:1,rev:2,pf:1}],
["Famille avec un étudiant de 20 ans",{actfoy:3,enf:1,e19:1,conl:1,pf:1,af:1,cf:1,rev:3}],
["Retraité",{actfoy:2,rev:3}],
["Couple aisé avec nounou",{actfoy:1,rev:6,af:2,pf:1,vol:1}]
];
const $=id=>document.getElementById(id);
const fr=(x,d=1)=>x.toLocaleString("fr-FR",{minimumFractionDigits:d,maximumFractionDigits:d});
const pc=p=>fr(p*100)+" %";
const esc=t=>String(t).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const MOIS=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
let sec="",html="";
for(const q of Q){
if(q.s!==sec){if(sec)html+="</fieldset>";html+=`<fieldset><legend>${esc(q.s)}</legend>`;sec=q.s}
const in1=q.o.some(o=>o[1]!==null),in2=q.o.some(o=>o[2]!==null);
const tag=in1&&in2?"":`<span class="tag">${in1?"ancien modèle seulement":"nouveau modèle seulement"}</span>`;
html+=`<div class="q"><label for="q_${q.id}">${esc(q.l)}${tag}${q.h?`<small>${esc(q.h)}</small>`:""}</label><select id="q_${q.id}">${q.o.map((o,i)=>`<option value="${i}">${esc(o[0])}</option>`).join("")}</select></div>`;
}
$("qs").innerHTML=html+"</fieldset>";
$("presets").insertAdjacentHTML("beforeend",P.map((p,i)=>`<button type="button" data-p="${i}">${esc(p[0])}</button>`).join(""));
const now=new Date();
const ym=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}`;
function apply(st){for(const q of Q){const v=st[q.id]??0;$("q_"+q.id).value=String(Math.min(v,q.o.length-1))}$("mois").value=st.mois||ym;$("preserie").checked=!!st.pre}
function state(){const st={};for(const q of Q)st[q.id]=+$("q_"+q.id).value;st.mois=$("mois").value||ym;st.pre=$("preserie").checked;return st}
// Programme 4 : n = mois écoulés depuis le pré-remplissage (octobre 2024 en présérie, mars 2025 ailleurs), borné à [0,24], divisé par 24
function ratio(st){const[y,m]=st.mois.split("-").map(Number);const yy=y%100;const n=st.pre?m+1-10+12*(yy-24):m+1-3+12*(yy-25);return Math.min(24,Math.max(0,n))/24}
const sig=z=>1/(1+Math.exp(-z));
let last="";
function calc(){
const st=state();let s1=I1,s2=I2;const parts=[];
for(const q of Q){const o=q.o[st[q.id]];if(o[1])s1+=o[1];if(o[2])s2+=o[2];if(o[1]||o[2])parts.push({l:q.l,a:o[0],c1:o[1],c2:o[2]})}
const r=ratio(st),p1=sig(s1),p2=sig(s2),p=r*p2+(1-r)*p1;
$("score").textContent=pc(p);$("dock").textContent=pc(p);
$("score").classList.toggle("hi",p>=0.5);
$("pin").style.left=(p*100)+"%";
$("m1").textContent=pc(p1);$("m2").textContent=pc(p2);
$("w1").textContent=`compte pour ${fr((1-r)*100,0)} %`;$("w2").textContent=`compte pour ${fr(r*100,0)} %`;
const k=p/0.18;
$("verdict").textContent=k>=1.15?`Environ ${fr(k,1)} fois la moyenne des dossiers (18 %).`:k<=0.87?`En dessous de la moyenne des dossiers (18 %).`:`Proche de la moyenne des dossiers (18 %).`;
const [y,m]=st.mois.split("-").map(Number);
$("cap").textContent=r>=1?`En ${MOIS[m-1]} ${y}, seul le nouveau modèle (après pré-remplissage) compte.`:`En ${MOIS[m-1]} ${y}, le score mélange les deux modèles : ${fr(r*100,0)} % nouveau, ${fr((1-r)*100,0)} % ancien.`;
const base=r*sig(I2)+(1-r)*sig(I1);
$("gauge").querySelectorAll(".mk").forEach(e=>e.remove());
$("gauge").insertAdjacentHTML("beforeend",`<span class="mk" style="left:${base*100}%">point de départ</span>`);
parts.forEach(x=>{x.w=r*(x.c2||0)+(1-r)*(x.c1||0)});
const shown=parts.filter(x=>Math.abs(x.w)>0.005).sort((a,b)=>Math.abs(b.w)-Math.abs(a.w));
const max=Math.max(1.2,...shown.map(x=>Math.abs(x.w)));
$("rows").innerHTML=shown.length?shown.map(x=>{const w=Math.abs(x.w)/max*50,up=x.w>0;return `<div class="row"><span>${esc(x.a)}<br><small>${esc(x.l)}</small></span><span class="bar" aria-hidden="true"><i style="${up?"left:50%":"right:50%"};width:${w}%;background:var(--${up?"up":"down"})"></i></span><span class="x" style="color:var(--${up?"up":"down"})">×${fr(Math.exp(x.w),2)}</span></div>`}).join(""):`<p class="empty">Aucune réponse ne modifie le score : vous êtes au point de départ.</p>`;
last=`Score estimé : ${pc(p)} (${MOIS[m-1]} ${y})\nAncien modèle : ${pc(p1)} · nouveau modèle : ${pc(p2)} · part du nouveau : ${fr(r*100,0)} %\n`+shown.map(x=>`- ${x.l} : ${x.a} (×${fr(Math.exp(x.w),2)})`).join("\n")+"\nEstimation indépendante, calculée à partir du code publié par la Cnaf.";
document.querySelectorAll("[data-p]").forEach(b=>b.classList.remove("on"));
}
apply({mois:ym});calc();
$("f").addEventListener("change",calc);$("f").addEventListener("input",calc);
$("f").addEventListener("submit",e=>e.preventDefault());
$("presets").addEventListener("click",e=>{const b=e.target.closest("[data-p]");if(!b)return;apply(Object.assign({},P[+b.dataset.p][1],{mois:$("mois").value,pre:$("preserie").checked}));calc();b.classList.add("on")});
$("reset").addEventListener("click",()=>{apply({mois:ym});calc()});
$("copy").addEventListener("click",async()=>{const b=$("copy");try{await navigator.clipboard.writeText(last);b.textContent="Copié"}catch(e){b.textContent="Copie impossible"}setTimeout(()=>b.textContent="Copier le résultat",2000)});
}
