import React, { useMemo } from "react";
import "./index.css";
import { db } from "../../../firebase";
import { collection, addDoc, setDoc, doc, serverTimestamp, getDoc } from "firebase/firestore";
import { gerarSimulacaoRota } from "../../../utils/mockViagens";

// Função auxiliar: retorna o nome do próximo dia útil
function getProximoDia() {
  const dias = ["domingo", "segunda", "terca", "quarta", "quinta", "sexta", "sabado"];
  const hoje = new Date();
  let dia = hoje.getDay() + 1;
  if (dia === 6) dia = 1;
  return dias[dia];
}

function definirTurno(horarioIda, horarioVolta) {
  if (horarioIda === "Só volta" && horarioVolta === "22:00") return "tarde";
  if (horarioIda === "Só volta" && horarioVolta === "11:00") return "manha";

  const manha = ["05:00", "11:00"];
  const tarde = ["16:20", "22:00"];
  if (manha.includes(horarioIda) || manha.includes(horarioVolta)) return "manha";
  if (tarde.includes(horarioIda) || tarde.includes(horarioVolta)) return "tarde";
  return "indefinido";
}

function podePreencher() {
  const agora = new Date();
  const abre = new Date(agora);
  abre.setHours(12, 0, 0, 0);
  const fecha = new Date(agora);
  fecha.setDate(fecha.getDate() + 1);
  fecha.setHours(11, 30, 0, 0);

  return agora >= abre && agora <= fecha;
}

function passouDas19() {
  return new Date().getHours() >= 19;
}

function MarcarViagem({ userData, onGoBack }) {
  const aberto = useMemo(() => podePreencher(), []);
  const proximoDia = useMemo(() => getProximoDia(), []);
  const bloqueiaManha = useMemo(() => passouDas19(), []);

  const handleSubmitViagem = async (e) => {
    e.preventDefault();

    if (!aberto) {
      alert("O formulário não está disponível agora. Tente às 12:00.");
      return;
    }

    const formData = new FormData(e.target);
    const horarioIda = formData.get("horario-ida");
    const horarioVolta = formData.get("horario-volta");

    if (horarioIda === "Só volta" && horarioVolta === "Só ida") {
      alert(" Não faz sentido marcar 'Só volta' e 'Só ida'.");
      return;
    }

    const turno = definirTurno(horarioIda, horarioVolta);
    let tipoViagem = "Ida e Volta";
    if (horarioIda === "Só volta") tipoViagem = "Só Volta";
    else if (horarioVolta === "Só ida") tipoViagem = "Só Ida";

    const listaPath = `${proximoDia}_${turno}`;

    // Calculo de uma prioridade baseada no horário
    const prioridadeInicial = new Date().getTime(); // quem preencher antes terá prioridade menor 

    const viagem = {
      uid: userData?.uid,
      nome: userData?.nome || "Desconhecido",
      faculdade: userData?.Faculdade || "",
      class: userData?.class || "",
      role: userData?.role || "estudante",

      horarioIda,
      horarioVolta,
      embarque: formData.get("embarque"),
      desembarque: formData.get("desembarque"),
      tipoViagem,
      turno,

      prioridadeInicial, // para calcular ordem
      prioridadeManual: 0, // monitor poderá editar
      statusMonitor: "pendente", // só é liberado quando o monitor organizar

      dataEnvio: new Date().toLocaleString("pt-BR"),
      timestamp: serverTimestamp(),
    };

    try {
      // Criar documento de controle da lista (caso ainda não exista)
      const listaDocRef = doc(db, "viagens", listaPath);
      const listaDocSnap = await getDoc(listaDocRef);

      if (!listaDocSnap.exists()) {
        await setDoc(listaDocRef, {
          criadoEm: serverTimestamp(),
          organizadoPor: null,
          status: "aberta",
        });
      }

      await addDoc(collection(db, "viagens", listaPath, "itens"), viagem);

      alert(` Viagem registrada para *${proximoDia.toUpperCase()} (${turno.toUpperCase()})*`);
      onGoBack();

    } catch (error) {
      console.error("Erro ao salvar viagem:", error);
      alert(" Erro ao marcar viagem.");
    }
  };

  return (
    <div className="marcarviagem-wrapper">
      <h2>Marcar Viagem</h2>
      <button
        style={{ position: "fixed", top: 10, right: 10, zIndex: 9999 }}
        onClick={gerarSimulacaoRota}
      >
         Simular Rota
      </button>

      {aberto ? (
        <p> Formulário aberto para <strong>{proximoDia.toUpperCase()}</strong>.</p>
      ) : (
        <p> Disponível às <strong>12:00</strong>.</p>
      )}

      {bloqueiaManha && <p className="aviso"> Manhã encerrada às 19:00.</p>}

      <form onSubmit={handleSubmitViagem}>
        <label>Horário de ida:</label>
        <select name="horario-ida" required disabled={!aberto}>
          <option value="">Selecione</option>
          {!bloqueiaManha && <option value="05:00">05:00</option>}
          <option value="16:20">16:20</option>
          <option value="Só volta">Só volta</option>
        </select>

        <label>Horário de volta:</label>
        <select name="horario-volta" required disabled={!aberto}>
          <option value="">Selecione</option>
          {!bloqueiaManha && <option value="11:00">11:00</option>}
          <option value="22:00">22:00</option>
          <option value="Só ida">Só ida</option>
        </select>

        <label>Local de embarque:</label>
        <select name="embarque" required disabled={!aberto}>
          <option value="">Selecione</option>
          <option value="Rodoviária">Rodoviária</option>
          <option value="Rota 58">Rota 58</option>
          <option value="Rádio">Rádio</option>
          <option value="Posto Freitas">Posto Freitas</option>
          <option value="Baía">Baía</option>
          <option value="Aranaú">Aranaú</option>
          <option value="Bom Jesus">Bom Jesus</option>
        </select>

        <label>Local de desembarque:</label>
        <select name="desembarque" defaultValue={userData?.Faculdade || ""} required disabled={!aberto}>
          <option value="">Selecione</option>
          <option value="UFC">UFC</option>
          <option value="UNINTA">UNINTA</option>
          <option value="IFCE">IFCE</option>
          <option value="FLF">FLF</option>
          <option value="UVA">UVA</option>
        </select>

        <div className="buttons">
          <button type="submit" className="btn marcar" disabled={!aberto}>Confirmar</button>
          <button type="button" className="btn cancelar" onClick={onGoBack}>Voltar</button>
        </div>
      </form>
    </div>
  );
}

export default MarcarViagem;
