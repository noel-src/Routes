import React, { useState } from "react";
import "./Home.css";
import { FiHome, FiMap, FiBell } from "react-icons/fi";

// Logos das faculdades
import ufcLogo from "../../assets/universities/ufc.png";
import unintaLogo from "../../assets/universities/uninta.png";
import ifceLogo from "../../assets/universities/ifce.png";
import flfLogo from "../../assets/universities/flf.png";
import uvaLogo from "../../assets/universities/uva.png";

const logos = {
  ufc: ufcLogo,
  uninta: unintaLogo,
  ifce: ifceLogo,
  flf: flfLogo,
  uva: uvaLogo,
};

function Home({ userData, onLogout, onGoToLista, onGoToMarcar, onGoToMapa }) {
  const [activeTab, setActiveTab] = useState("home");
  const [showProfile, setShowProfile] = useState(false);

  const userLogo = logos[userData?.Faculdade?.toLowerCase()] || ufcLogo;

  const renderContent = () => {
    if (showProfile) {
      return (
        <section className="screen">
          <div className="profile-card">
            <h2>Informações do Usuário</h2>
            <p><strong>Nome:</strong> {userData?.nome}</p>
            <p><strong>Email:</strong> {userData?.email}</p>
            <p><strong>Telefone:</strong> {userData?.telefone}</p>
            <p><strong>CPF:</strong> {userData?.cpf}</p>
            <p><strong>Matrícula:</strong> {userData?.matricula}</p>
            <p><strong>Faculdade:</strong> {userData?.Faculdade?.toUpperCase()}</p>
            <p><strong>Classificação:</strong> {userData?.class}</p>

            <button className="btn cancelar" onClick={() => setShowProfile(false)}>Voltar</button>
            <button className="btn perfil" onClick={onLogout}>Sair</button>
          </div>
        </section>
      );
    }

    switch (activeTab) {
      case "home":
        return (
          <section className="screen">
            <div className="main-content">
              <h1>Bem-vindo, {userData?.nome || "Usuário"}!</h1>
              <div className="buttons-container">
                <button className="btn marcar" onClick={onGoToMarcar}>Marcar Viagem</button>
                <button className="btn lista" onClick={onGoToLista}>Lista</button>
                <button className="btn cancelar">Cancelar Viagem</button>
                <button className="btn perfil" onClick={() => setShowProfile(true)}>Ver Perfil</button>
              </div>
            </div>
          </section>
        );

      case "notifications":
        return (
          <section className="screen">
            <h2>🔔 Notificações (em breve)</h2>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <div className="home-wrapper">
      <div className="university-logo">
        <img src={userLogo} alt="Logo da faculdade" />
      </div>

      <div className="scroll-container">{renderContent()}</div>

      <nav className="bottom-nav">
        <FiHome
          className={`icon ${activeTab === "home" ? "active" : ""}`}
          onClick={() => setActiveTab("home")}
        />
        {/*TA FEITO : Agora o mapa redireciona corretamente */}
        <FiMap
          className="icon"
          onClick={onGoToMapa}
        />
        <FiBell
          className={`icon ${activeTab === "notifications" ? "active" : ""}`}
          onClick={() => setActiveTab("notifications")}
        />
      </nav>
    </div>
  );
}

export default Home;
