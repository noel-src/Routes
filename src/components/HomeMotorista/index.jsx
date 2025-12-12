import React, { useEffect, useState } from "react";
import { db } from "../../firebase";
import { collection, getDocs } from "firebase/firestore";
import { getListaPath } from "../../utils/getListaPath";
import "./index.css";

//nao fiz nada ainda, so a interface

function HomeMotorista({ userData, onLogout }) {
  const [passageiros, setPassageiros] = useState([]);

  useEffect(() => {
    const fetchPassageiros = async () => {
      const listaPath = userData?.rota || getListaPath(); // usa a rota do motorista
      const snap = await getDocs(collection(db, "viagens", listaPath, "itens"));
      const data = snap.docs.map((d) => d.data());
      setPassageiros(data);
    };
    fetchPassageiros();
  }, [userData]);

  return (
    <div className="home-motorista-wrapper">
      <h1> Bem-vindo, {userData?.nome}</h1>
      <p>Rota atual: {userData?.rota?.replace("_", " ")}</p>

      <table>
        <thead>
          <tr>
            <th>Nome</th>
            <th>Embarque</th>
            <th>Desembarque</th>
            <th>Tipo</th>
          </tr>
        </thead>
        <tbody>
          {passageiros.map((p, i) => (
            <tr key={i}>
              <td>{p.nome}</td>
              <td>{p.embarque}</td>
              <td>{p.desembarque}</td>
              <td>{p.tipoViagem}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <button className="btn iniciar">Iniciar Viagem</button>
      <button className="btn sair" onClick={onLogout}>Sair</button>
    </div>
  );
}

export default HomeMotorista;
