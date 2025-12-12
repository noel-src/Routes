// utils/listSchedule.js

// devolve { listaId, descricao, turno, podeMarcar, motivo }
export function getListaAtual(now = new Date()) {
  // mapa dias
  const week = ["domingo","segunda","terca","quarta","quinta","sexta","sabado"];

  // função auxiliar para formatar dia alvo (lowercase sem acento simples)
  const dayName = (d) => week[d.getDay()];

  // normalize time helpers
  const at = (date, hh, mm = 0) => {
    const x = new Date(date);
    x.setHours(hh, mm, 0, 0);
    return x;
  };

  // decide os candidatos (verifica para cada dia útil se está na sua janela)
  const candidates = [];

  // Consideramos listas para segunda..sexta
  for (let offset = 1; offset <= 5; offset++) {
    // dayIndex 1..5 -> segunda..sexta
    // precisamos construir Date objects para release, morningClose, afternoonClose
    // targetDay is next occurrence of that weekday relative to 'now'
    const target = new Date(now);
    // set target to this week's day 'offset' (Mon=1)
    const diff = offset - now.getDay();
    target.setDate(now.getDate() + diff);
    // If diff makes target in the past week, it's still the target day in current week,
    // but we don't need week-normalization beyond this simple approach.

    // releaseTime:
    // - if target is Monday (offset === 1): release = Saturday 12:00 before that Monday
    // - else: release = (target day - 1) at 12:00
    let release = new Date(target);
    if (offset === 1) {
      // saturday before the monday: go to target -2 days (Saturday)
      release.setDate(target.getDate() - 2);
      release = at(release, 12, 0);
    } else {
      release.setDate(target.getDate() - 1);
      release = at(release, 12, 0);
    }

    // morningClose: previous day 19:00 (target -1 day at 19:00)
    let morningClose = new Date(target);
    morningClose.setDate(target.getDate() - 1);
    morningClose = at(morningClose, 19, 0);

    // afternoonClose: target day at 11:30
    let afternoonClose = at(target, 11, 30);

    // For clarity, build identifiers
    const listaIdBase = ["domingo","segunda","terca","quarta","quinta","sexta","sabado"][target.getDay()];
    const listaManha = `${listaIdBase}_manha`;
    const listaTarde = `${listaIdBase}_tarde`;

    // check windows
    const nowTime = now.getTime();

    // morning window: release <= now <= morningClose
    const morningOpen = nowTime >= release.getTime() && nowTime <= morningClose.getTime();

    // afternoon window: release <= now <= afternoonClose
    const afternoonOpen = nowTime >= release.getTime() && nowTime <= afternoonClose.getTime();

    candidates.push({
      targetDay: listaIdBase,
      listaManha,
      listaTarde,
      release,
      morningClose,
      afternoonClose,
      morningOpen,
      afternoonOpen
    });
  }

  // aggregate open ones
  const open = [];
  for (const c of candidates) {
    if (c.morningOpen) open.push({ listaId: c.listaManha, turno: "manha", descricao: `${c.targetDay} - Manhã`, release: c.release, close: c.morningClose });
    if (c.afternoonOpen) open.push({ listaId: c.listaTarde, turno: "tarde", descricao: `${c.targetDay} - Tarde`, release: c.release, close: c.afternoonClose });
  }

  // If there are open lists, return the first (usually only 1, but could be 2 in release window)
  if (open.length > 0) {
    const main = open[0];
    return { listaId: main.listaId, descricao: main.descricao, turno: main.turno, podeMarcar: true, release: main.release, close: main.close };
  }

  // otherwise none open -> find nearest upcoming list and tell reason
  // find earliest future release among candidates
  let nearest = null;
  for (const c of candidates) {
    if (!nearest || c.release.getTime() < nearest.release.getTime()) nearest = c;
  }
  // fallback message
  return { listaId: null, descricao: null, turno: null, podeMarcar: false, motivo: "Nenhuma lista aberta agora." };
}
//bota in ingres mesmo fi de rapariga
