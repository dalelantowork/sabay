'use strict';
/* Accuracy check: foods with published calories, each typed two ways, through the new way and the old way. */
// [first wording, second wording, published calories, where the published number comes from]
const CHECKS = [
  ['1 cup rice', 'isang tasang kanin', 204, 'DOST-FNRI'], ['225 g pork adobo', 'pork adobo, 225 grams', 446, 'Ajinomoto PH'], ['1 bowl lomi', 'isang mangkok ng lomi', 533, 'Ajinomoto PH, 1 serving'],
  ['3 pcs pandesal', 'tatlong pandesal', 347, 'DOST-FNRI'], ['175 g beef kaldereta', 'kalderetang baka 175g', 276, 'Ajinomoto PH'], ['1 siopao', 'siopao asado 1 pc', 323, 'DOST-FNRI'],
  ['1 can sardines', 'sardinas, 1 lata', 136, 'DOST-FNRI'], ['286 g palabok', 'pancit palabok 286 grams', 444, 'Ajinomoto PH'], ['1 bowl champorado', 'champorado, 1 mangkok', 290, 'DOST-FNRI'], ['1 bowl arroz caldo', 'arroz caldo, 1 mangkok', 220, 'DOST-FNRI']];
function openCheck() {
  const d = sheet(`<div class="stack"><h1 style="font-size:1.5rem">Accuracy check</h1><p class="soft">Ten Filipino foods with published calories. Each is typed two different ways, once through the new calculator and once through the old AI-only way.</p><p class="soft small">The old way uses some of today’s free AI, so it can run once a day.</p><button class="btn" id="run">Start</button><div id="ck"></div></div>`, 'Accuracy check');
  $('#run', d).onclick = async e => {
    e.target.disabled = true; const rows = [], box = $('#ck', d); let stop = ''; const avg = v => v.length ? v.reduce((a, b) => a + b) / v.length : null;
    const draw = done => { const off = w => avg(rows.flatMap(r => r[w].filter(x => x != null).map(x => Math.abs(x / r.ref - 1) * 100))), gap = w => avg(rows.filter(r => r[w][0] != null && r[w][1] != null).map(r => Math.abs(r[w][0] - r[w][1]))), sh = (x, u) => x == null ? 'not run' : fmt(x) + u;
      box.innerHTML = `${done ? `<h2>Result</h2><dl class="path math">${sumRow('New: average error', sh(off('nw'), '%'))}${sumRow('Old: average error', sh(off('old'), '%'))}${sumRow('New: gap between two wordings', sh(gap('nw'), ' cal'))}${sumRow('Old: gap between two wordings', sh(gap('old'), ' cal'))}</dl>${stop ? `<p class="warn">${esc(stop)}</p>` : ''}` : `<p role="status">Checking ${rows.length + 1} of ${CHECKS.length}…</p>`}<table class="ckt"><thead><tr><th>Food</th><th>Published</th><th>New</th><th>Old</th></tr></thead><tbody>${rows.map(r => `<tr><td>${esc(r.t)}<small>${esc(r.src)}</small></td><td>${fmt(r.ref)}</td><td>${r.nw.map(x => x == null ? '–' : fmt(x)).join(' / ')}</td><td>${r.old.map(x => x == null ? '–' : fmt(x)).join(' / ')}</td></tr>`).join('')}</tbody></table>`; };
    draw();
    for (const [a, b, ref, src] of CHECKS) {
      const nw = [], old = []; for (const t of [a, b]) { if (!d.open || !$('#ck', d)) return; try { nw.push((await api('food', { text: t })).items.reduce((x, i) => x + i.k * i.g / 100, 0)); } catch (x) { nw.push(null); } if (stop) { old.push(null); continue; } try { old.push((await api('old', { text: t }, 60000)).k); } catch (x) { stop = 'The old way stopped: ' + x.message; old.push(null); } }
      rows.push({ t: a, src, ref, nw, old }); draw(rows.length === CHECKS.length);
    }
  };
}
