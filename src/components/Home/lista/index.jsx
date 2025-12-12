import React, { useEffect, useState } from "react";
import { db } from "../../../firebase";
import { collection, getDocs, deleteDoc, doc, getDoc } from "firebase/firestore"; //  getDoc adicionado (como q tu esqyuece dissokKK)
import { getListaPath } from "../../../utils/getListaPath";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import "./index.css";

function Lista({ onGoBack }) {
  const [viagens, setViagens] = useState([]);
  const [publicada, setPublicada] = useState(false); //  NOVO
  const [loading, setLoading] = useState(true); //  NOVO

  useEffect(() => {
    const fetchViagens = async () => {
      try {
        const listaPath = getListaPath();

        //  Verifica se a lista foi publicada
        const infoRef = doc(db, "viagens", listaPath, "info");
        const infoSnap = await getDoc(infoRef);
        if (infoSnap.exists() && infoSnap.data().publicada === true) {
          setPublicada(true);
        } else {
          setPublicada(false);
        }

        //  Carrega somente se publicada
        if (publicada) {
          const snap = await getDocs(collection(db, "viagens", listaPath, "itens"));
          const data = snap.docs.map((d, i) => ({
            id: d.id,
            num: i + 1,
            ...d.data(),
          }));
          setViagens(data);
        }
      } catch (err) {
        console.error("Erro ao buscar viagens:", err);
      } finally {
        setLoading(false); //  Finaliza o carregamento
      }
    };

    fetchViagens();
  }, [publicada]);

  if (loading) return <p> Carregando...</p>;

  //  Se ainda não foi publicada, exibe aviso
  if (!publicada) {
    return (
      <div className="lista-wrapper">
        <h2> Lista ainda não publicada</h2>
        <p> Aguarde o monitor organizar e liberar a lista.</p>
        <button onClick={onGoBack} className="btn voltar">🔙 Voltar</button>
      </div>
    );
  }

  //  Função de gerar PDF
  const gerarPDF = () => {
    const doc = new jsPDF("portrait", "mm", "a4");

    doc.setFontSize(14);
    doc.text("Prefeitura Municipal de Acaraú", 105, 15, { align: "center" });
    doc.setFontSize(12);
    doc.text("Rota Universitária - Lista de Passageiros", 105, 22, { align: "center" });

    const listaNome = getListaPath().replace("_", " ").toUpperCase();
    doc.setFontSize(11);
    doc.text(`LISTÃO DA ROTA ${listaNome}`, 105, 30, { align: "center" });

    const colunas = ["QTD", "NOME", "EMBARQUE", "DESEMBARQUE", "IDA/VOLTA", "MOTORISTA"];
    const linhas = viagens.map((v, i) => [
      i + 1,
      v.nome,
      v.embarque,
      v.desembarque,
      `${v.horarioIda || ""} - ${v.horarioVolta || ""} (${v.tipoViagem})`,
      v.motoristaAssign || "—",
    ]);

    autoTable(doc, {
      startY: 38,
      head: [colunas],
      body: linhas,
      styles: { fontSize: 9, halign: "center" },
      headStyles: { fillColor: [41, 128, 185] },
    });

    const finalY = doc.lastAutoTable.finalY + 10;
    doc.text("Motorista: ____________________________", 20, finalY);
    doc.text("Placa: ____________________________", 140, finalY);

    const dataHoje = new Date().toLocaleDateString("pt-BR").replaceAll("/", "-");
    doc.save(`LISTA_${listaNome}_${dataHoje}.pdf`);
  };

  // 🔹 Limpar todas as listas (somente se necessário)
  const limparListas = async () => {
    const confirmar = window.confirm(" Tem certeza que deseja apagar TODAS as listas da semana?");
    if (!confirmar) return;

    const dias = [
      "segunda_manha", "segunda_tarde",
      "terca_manha", "terca_tarde",
      "quarta_manha", "quarta_tarde",
      "quinta_manha", "quinta_tarde",
      "sexta_manha", "sexta_tarde",
    ];

    try {
      for (const dia of dias) {
        const snap = await getDocs(collection(db, "viagens", dia, "itens"));
        for (const docItem of snap.docs) {
          await deleteDoc(doc(db, "viagens", dia, "itens", docItem.id));
        }
      }
      alert(" Todas as listas foram apagadas com sucesso!");
      setViagens([]);
    } catch (err) {
      console.error("Erro ao apagar listas:", err);
      alert(" Erro ao apagar listas. Veja o console.");
    }
  };

  return (
    <div className="lista-wrapper">
      <h2> Lista Atual ({getListaPath().replace("_", " ")})</h2>

      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Nome</th>
            <th>Embarque</th>
            <th>Desembarque</th>
            <th>Ida/Volta</th>
            <th>Motorista</th> {/*  NOVA COLUNA */}
          </tr>
        </thead>
        <tbody>
          {viagens.map((v, i) => (
            <tr key={v.id}>
              <td>{i + 1}</td>
              <td>{v.nome}</td>
              <td>{v.embarque}</td>
              <td>{v.desembarque}</td>
              <td>{v.horarioIda} - {v.horarioVolta} ({v.tipoViagem})</td>
              <td>{v.motoristaAssign || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="lista-buttons">
        <button onClick={gerarPDF} className="btn gerar"> Gerar PDF</button>
        <button onClick={limparListas} className="btn cancelar"> Limpar Todas as Listas</button>
        <button onClick={onGoBack} className="btn voltar"> Voltar</button>
      </div>
    </div>
  );
}

export default Lista;
