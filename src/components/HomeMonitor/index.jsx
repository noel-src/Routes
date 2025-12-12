import React, { useEffect, useState } from "react";
import { db } from "../../firebase";
import { collection, getDocs, updateDoc, doc, setDoc } from "firebase/firestore";
import { getListaPath } from "../../utils/getListaPath";
import "./index.css";

function HomeMonitor({ userData, onLogout }) {
  const [viagens, setViagens] = useState([]);
  const [motoristas, setMotoristas] = useState([]);
  const [loading, setLoading] = useState(true);

  //Carregar viagens e motoristas
  useEffect(() => {
    const getViagens = async () => {
      const listaPath = getListaPath();
      const snap = await getDocs(collection(db, "viagens", listaPath, "itens"));
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setViagens(data);
      setLoading(false);
    };

    const getMotoristas = async () => {
      const snap = await getDocs(collection(db, "usuarios"));
      const mot = snap.docs
        .map((d) => d.data())
        .filter((u) => u.role === "motorista");
      setMotoristas(mot);
    };

    getViagens();
    getMotoristas();
  }, []);

  //Atualiza motorista do grupo
  const atribuirMotorista = async (faculdade, tipo, motorista) => {
    const listaPath = getListaPath();
    const viagensDoGrupo = viagens.filter(
      (v) => v.Faculdade === faculdade && v.tipoViagem === tipo
    );

    for (const aluno of viagensDoGrupo) {
      await updateDoc(doc(db, "viagens", listaPath, "itens", aluno.id), {
        motoristaAssign: motorista,
      });
    }

    alert(`Motorista ${motorista} atribuído para o grupo ${faculdade} (${tipo})!`);
    window.location.reload();
  };

  //FUNÇÃO PARA PUBLICAR A LISTA
  //-sem placa; horario; tem mais, esqueci 
  const publicarLista = async () => {
    const listaPath = getListaPath();

    try {
      await setDoc(doc(db, "viagens", listaPath), {
        publicada: true,
        dataPublicacao: new Date().toISOString(),
        publicadoPor: userData?.apelido || "Monitor",
      });

      alert(" Lista publicada com sucesso! Agora os estudantes já podem visualizar.");
    } catch (error) {
      console.error("Erro ao publicar lista:", error);
      alert(" Erro ao publicar lista. Verifique o console.");
    }
  };

  if (loading) return <p>Carregando lista...</p>;

  // Fazer grupos (ex: UFC Residente, UFC Diarista)
  const grupos = {};
  viagens.forEach((v) => {
    const faculdade = v.Faculdade || v.faculdade || "Sem faculdade";
    const categoria = v.class || v.tipoViagem || "Sem categoria";
    const chave = `${faculdade} - ${categoria}`;
    if (!grupos[chave]) grupos[chave] = [];
    grupos[chave].push(v);
  });

  return (
    <div className="monitor-wrapper">
      <h2> Painel do Monitor</h2>
      <p> Lista atual: <b>{getListaPath().replace("_", " ")}</b></p>

      {Object.keys(grupos).map((grupo) => (
        <div key={grupo} className="grupo-box">
          <h3> {grupo}</h3>
          <p>Total: {grupos[grupo].length} passageiros</p>

          <select
            onChange={(e) =>
              atribuirMotorista(
                grupos[grupo][0].Faculdade,
                grupos[grupo][0].tipoViagem,
                e.target.value
              )
            }
          >
            <option value="">Escolher motorista</option>
            {motoristas.map((m) => (
              <option key={m.uid} value={m.apelido}>
                {m.apelido}
              </option>
            ))}
          </select>

          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>Horários</th>
                <th>Motorista</th>
              </tr>
            </thead>
            <tbody>
              {grupos[grupo].map((v) => (
                <tr key={v.id}>
                  <td>{v.nome}</td>
                  <td>
                    {v.horarioIda} → {v.horarioVolta}
                  </td>
                  <td>{v.motoristaAssign || " Nenhum"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}

      <div className="buttons-monitor">
        <button className="btn publicar" onClick={publicarLista}>
           Publicar Lista
        </button>

        <button className="btn monitor" onClick={onLogout}>
           Sair
        </button>
      </div>
    </div>
  );
}

export default HomeMonitor;
