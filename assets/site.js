/* Étiquettes des tableaux sur téléphone. Aucun suivi, aucun appel réseau. */
{for(const t of document.querySelectorAll('table.stack')){const h=[...t.rows[0].cells].map(c=>c.textContent);for(const r of [...t.rows].slice(1))[...r.cells].forEach((c,i)=>c.dataset.l=h[i]||'')}}
