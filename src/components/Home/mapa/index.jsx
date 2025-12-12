import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Circle } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { db } from "../../../firebase";
import { collection, getDocs } from "firebase/firestore";
import { getListaPath } from "../../../utils/getListaPath";
import "./index.css";

// Ícones personalizados
const embarqueIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/1042/1042263.png",
  iconSize: [30, 30],
});

const desembarqueIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/8074/8074800.png",
  iconSize: [30, 30],
});

const onibusIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/1048/1048333.png", 
  iconSize: [45, 45],
  iconAnchor: [22, 45],
  popupAnchor: [0, -40],
});

function Mapa({ onGoBack }) {
  const [viagens, setViagens] = useState([]);
  const [mostrarEmbarque, setMostrarEmbarque] = useState(true);
  const [mostrarDesembarque, setMostrarDesembarque] = useState(true);
  const [mostrarOnibus, setMostrarOnibus] = useState(true);
  const [onibusPos, setOnibusPos] = useState({ lat: -2.887, lng: -40.12 }); // posição inicial

  // Busca os embarques e desembarques no Firestore
  //Lembrar de desistir dessa bosta e criar um banco de dados de verdade
  useEffect(() => {
    const fetchViagens = async () => {
      try {
        const listaPath = getListaPath();
        const snap = await getDocs(collection(db, "viagens", listaPath, "itens"));
        const data = snap.docs.map((d) => d.data());
        setViagens(data);
      } catch (err) {
        console.error("Erro ao buscar viagens:", err);
      }
    };
    fetchViagens();
  }, []);

  // Simulaçao do movimento do onibus
  useEffect(() => {
  const interval = setInterval(() => {
    setOnibusPos((prev) => ({
      lat: prev.lat + (Math.random() - 0.5) * 0.0005,
      lng: prev.lng + (Math.random() - 0.5) * 0.0005,
    }));
  }, 2000); // atualiza a cada 0.2s
  return () => clearInterval(interval);
}, []);

  //  Coordenadas fixas de alguns locais conhecidos (botei so os q eu conheço, o resto ta aleatorio kk)
  const coordenadas = {
    "Rodoviária": [-2.885807, -40.118577],
    "Rota 58": [-2.885538, -40.104398],
    "Rádio": [-2.892, -40.122],
    "Posto Freitas": [-2.907757, -40.118662],
    "Bom Jesus": [-2.897, -40.121],
    "Baía": [-2.899, -40.128],
    "Aranaú": [-2.902, -40.130],
    "UFC": [-3.692293, -40.354997],
    "UNINTA": [-3.694325, -40.344485],
    "IFCE": [-3.683045, -40.341539],
    "FLF": [-3.729, -38.545],
    "UVA": [-3.734, -38.546],
  };

  // Agrupa por local de embarque/desembarque
  const embarques = viagens.map((v) => v.embarque);
  const desembarques = viagens.map((v) => v.desembarque);

  return (
    <div className="mapa-wrapper">
      <h2>🗺️ Mapa de Embarque e Desembarque</h2>

      {/* Filtros */}
      <div className="mapa-filtros">
        <label>
          <input type="checkbox" checked={mostrarEmbarque} onChange={() => setMostrarEmbarque(!mostrarEmbarque)} />
          Embarques
        </label>
        <label>
          <input type="checkbox" checked={mostrarDesembarque} onChange={() => setMostrarDesembarque(!mostrarDesembarque)} />
          Desembarques
        </label>
        <label>
          <input type="checkbox" checked={mostrarOnibus} onChange={() => setMostrarOnibus(!mostrarOnibus)} />
          Ônibus
        </label>
      </div>

      {/* Mapa */}
      <MapContainer
        center={[-2.888, -40.12]}
        zoom={13}
        style={{ height: "80vh", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Pinos de embarque */}
        {mostrarEmbarque &&
          [...new Set(embarques)].map((local, i) => {
            const coord = coordenadas[local];
            if (!coord) return null;
            return (
              <Marker key={i} position={coord} icon={embarqueIcon}>
                <Popup>
                  <b>Embarque:</b> {local}
                  <br />
                  Passageiros: {embarques.filter((x) => x === local).length}
                </Popup>
              </Marker>
            );
          })}

        {/* Pinos de desembarque */}
        {mostrarDesembarque &&
          [...new Set(desembarques)].map((local, i) => {
            const coord = coordenadas[local];
            if (!coord) return null;
            return (
              <Marker key={i} position={coord} icon={desembarqueIcon}>
                <Popup>
                  <b>Desembarque:</b> {local}
                  <br />
                  Passageiros: {desembarques.filter((x) => x === local).length}
                </Popup>
              </Marker>
            );
          })}

        {/* Ônibus */}
        {mostrarOnibus && (
          <>
            <Marker position={[onibusPos.lat, onibusPos.lng]} icon={onibusIcon}>
              <Popup>🚌 Ônibus em movimento</Popup>
            </Marker>
            
          </>
        )}
      </MapContainer>

      <button className="btn voltar" onClick={onGoBack}>
        🔙 Voltar
      </button>
    </div>
  );
}

export default Mapa;
