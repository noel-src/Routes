export function getListaPath() {
  const dias = ["domingo", "segunda", "terca", "quarta", "quinta", "sexta", "sabado"];
  const agora = new Date();
  const diaSemana = dias[agora.getDay()];
  const hora = agora.getHours();

  let turno = "manha";
  if (hora >= 12 && hora < 18) turno = "tarde";
  else if (hora >= 18) {
    // Depois das 18h, considera o dia seguinte pela manhã
    const proximoDia = dias[(agora.getDay() + 1) % 7];
    return `${proximoDia}_manha`;
  }

  return `${diaSemana}_${turno}`;
}
