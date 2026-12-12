// Vérifie que le simulateur (assets/sim.js) reprend exactement le modèle publié par la Cnaf.
// Référence : tests/coefficients-cnaf.json, coefficients relevés dans le code source publié sur caf.fr
// (Programme 1, modèle sans pré-remplissage ; Programme 3, modèle avec pré-remplissage).
// Lancer : node tests/verifier.mjs  (aucune dépendance)
import fs from "node:fs";
const ici = new URL(".", import.meta.url);
const js = fs.readFileSync(new URL("../assets/sim.js", ici), "utf8");
const Q = eval(js.match(/const Q=(\[[\s\S]*?\n\]);/)[1]);
const I = js.match(/const I1=([-0-9.]+),I2=([-0-9.]+);/);
const C = JSON.parse(fs.readFileSync(new URL("coefficients-cnaf.json", ici), "utf8"));
const map={
actfoy:[["actfoy_autre","actfoy_autre"],["actfoy_couple_biactif","actfoy_couple_biactif"],["actfoy_resp_ou_conj_en_retraite","actfoy_resp_ou_conj_en_retraite"],["actfoy_conj_sans_activite","actfoy_conj_sans_activite"]],
enf:[["actenf_catvide",null],["actenf_cat_au_moins_1_etudiant",null],["actenf_cat_au_moins_1_sal",null],["actenf_cat_au_moins_1_ssa",null],["actenf_cat_au_moins_1_autre",null]],
e19:[["top_nb_enf_19_plus0","top_nb_enf_19_plus0"],["top_nb_enf_19_plus1","top_nb_enf_19_plus1"]],
tut:[["top_tut_moral_nulle","top_tut_moral_nulle"],["top_tut_moral_1","top_tut_moral_1"]],
pf:[["cat_mtpfvers_bmaf_inf_2400","cat_mtpfvers_bmaf_inf_2400"],["cat_mtpfvers_bmaf_comp_2400_17000","cat_mtpfvers_bmaf_comp_2400_17000"],["cat_mtpfvers_bmaf_sup_17000","cat_mtpfvers_bmaf_sup_17000"]],
ppa:[["cat_mtppaver_bmaf_nulle","cat_mtppaver_bmaf_nulle"],["cat_mtppaver_bmaf_inf_150","cat_mtppaver_bmaf_inf_150"],["cat_mtppaver_bmaf_comp_150_250","cat_mtppaver_bmaf_comp_150_250"],["cat_mtppaver_bmaf_sup_250","cat_mtppaver_bmaf_sup_250"]],
rsa:[["cat_mtrsaver_bmaf_nulle",null],["cat_mtrsaver_bmaf_inf_545",null],["cat_mtrsaver_bmaf_comp_545_560",null],["cat_mtrsaver_bmaf_sup_560",null]],
af:[["cat_mtafvers_bmaf_nulle",null],["cat_mtafvers_bmaf_inf_155",null],["cat_mtafvers_bmaf_comp_155_335",null],["cat_mtafvers_bmaf_comp_335_525",null],["cat_mtafvers_bmaf_sup_525",null]],
cf:[["cat_mtcfvers_bmaf_nulle",null],["cat_mtcfvers_bmaf_inf_191",null],["cat_mtcfvers_bmaf_comp_191_195",null],["cat_mtcfvers_bmaf_sup_195",null]],
rev:[["r_tot_ann_interval_0","r_tot_ann_interval_0"],["r_tot_ann_interval_inf_04_smic","r_tot_ann_interval_inf_04_smic"],["r_tot_ann_interval_comp_04_06_smic","r_tot_ann_interval_comp_04_06_smic"],["r_tot_ann_interval_comp_06_1_smic","r_tot_ann_interval_comp_06_15_smic"],["r_tot_ann_interval_comp_1_15_smic","r_tot_ann_interval_comp_06_15_smic"],["r_tot_ann_interval_comp_15_2_smic","r_tot_ann_interval_comp_15_2_smic"],["r_tot_ann_interval_plus_2_smic","r_tot_ann_interval_plus_2_smic"]],
dtr:[["nboccur_r_pen_trim_24_vide",null],["nboccur_r_pen_trim_24_1_ou_plus",null],["nboccur_r_pen_trim_24_nulle",null]],
nsa:[["topchgt_practnsa_r_24_nulle","duree_practnsa_ne0_vide"],["topchgt_practnsa_r_24_nulle","duree_practnsa_ne0_1_et_plus"],["topchgt_practnsa_r_24_1_et_plus","duree_practnsa_ne0_1_et_plus"]],
abat:[["duree_abaneure_ne0_vide",null],["duree_abaneure_ne0comp_1_12",null],["duree_abaneure_ne0_13_ou_plus",null]],
sig:[[null,"freq_ecart_ppa_tot_12_drm_bin_autres_situations"],[null,"freq_ecart_ppa_tot_12_drm_bin_freq_sup_2_ecart_inf_m150"]],
rsac:[["nb_chgt_top_rsa_foy_12_nulle","nb_chgt_top_rsa_foy_12_nulle"],["nb_chgt_top_rsa_foy_12_1","nb_chgt_top_rsa_foy_12_1"],["nb_chgt_top_rsa_foy_12_2_ou_plus","nb_chgt_top_rsa_foy_12_2_ou_plus"]],
conl:[["top_fg_conlogetu_0","top_fg_conlogetu_0"],["top_fg_conlogetu_1","top_fg_conlogetu_1"]],
proa:[["top_fg_proacc_24_nulle",null],["top_fg_proacc_24_1_ou_plus",null]],
vol:[["top_fg_volsoc_24_nulle","top_fg_volsoc_24_nulle"],["top_fg_volsoc_24_1_ou_plus","top_fg_volsoc_24_1_ou_plus"]],
};
let erreurs = 0;
const ko = (...m) => { erreurs++; console.error("ÉCART", ...m); };
const vus = { m1: new Set(), m2: new Set() };
for (const q of Q) {
  const m = map[q.id];
  if (!m) { ko("question sans correspondance", q.id); continue; }
  if (m.length !== q.o.length) ko("nombre d'options", q.id);
  q.o.forEach((o, i) => [1, 2].forEach(k => {
    const v = m[i][k - 1], ref = v === null ? null : C["m" + k][v];
    if (v) vus["m" + k].add(v);
    const ok = ref === undefined ? false : ref === null ? o[k] === null : Number(ref) === o[k];
    if (!ok) ko(q.id, o[0], "modèle " + k, "simulateur", o[k], "Cnaf", v, ref);
  }));
}
for (const k of ["m1", "m2"]) for (const v of Object.keys(C[k])) if (!vus[k].has(v) && v !== "r_tot_ann_interval_autre") ko("variable Cnaf absente du simulateur", k, v);
if (Number(I[1]) !== Number(C.m1_int)) ko("constante modèle 1");
if (Number(I[2]) !== Number(C.m2_int)) ko("constante modèle 2");

// Pondération (Programme 4) et profils de contrôle, calculés indépendamment
const sig = z => 1 / (1 + Math.exp(-z));
const ratio = (a, mo, pre) => Math.min(24, Math.max(0, pre ? mo + 1 - 10 + 12 * (a - 24) : mo + 1 - 3 + 12 * (a - 25))) / 24;
const score = (rep, a, mo, pre = false) => {
  let s1 = I1(), s2 = I2();
  for (const q of Q) { const o = q.o[rep[q.id] ?? 0]; s1 += o[1] || 0; s2 += o[2] || 0; }
  const r = ratio(a, mo, pre); return r * sig(s2) + (1 - r) * sig(s1);
};
function I1() { return Number(I[1]); } function I2() { return Number(I[2]); }
const cas = [
  ["couple, un seul salaire", { actfoy: 3, pf: 1, ppa: 2, af: 2, dtr: 2, rev: 3 }, 26, 12, 0.6609],
  ["mère seule au RSA", { pf: 1, rsa: 3, af: 1, dtr: 1 }, 26, 12, 0.4549],
];
for (const [nom, rep, a, mo, attendu] of cas) {
  const p = score(rep, a, mo);
  if (Math.abs(p - attendu) > 0.0001) ko("profil", nom, p.toFixed(4), "attendu", attendu);
}
if (ratio(26, 12) !== 22 / 24 || ratio(27, 2) !== 1 || ratio(26, 12, true) !== 1) ko("pondération");

if (erreurs) { console.error(erreurs + " écart(s)"); process.exit(1); }
console.log("Conforme : " + Object.keys(C.m1).length + " modalités (modèle 1), " + Object.keys(C.m2).length + " (modèle 2), constantes, pondération et profils de contrôle.");
