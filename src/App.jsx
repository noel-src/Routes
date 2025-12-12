// src/App.jsx
import React, { useState } from 'react';
import Welcome from './components/Welcome';
import Register from './components/Register';
import Home from './components/Home';
import Lista from './components/Home/lista';
import MarcarViagem from './components/Home/marcarviagem';
import Mapa from './components/Home/mapa';
import HomeMotorista from './components/HomeMotorista';
import HomeMonitor from './components/HomeMonitor';
import { gerarSimulacaoRota } from './utils/mockViagens';

function App() {
  const [page, setPage] = useState('welcome');
  const [userData, setUserData] = useState(null);

  //  LOGIN — decide pra onde vai cada role
  const handleLogin = (user) => {
    setUserData(user);

    // lógica clara e simples
    if (user?.role === 'motorista') {
      setPage('motorista');
    } else if (user?.role === 'monitor') {
      setPage('monitor');
    } else {
      // padrão: aluno/estudante
      setPage('home');
    }
  };

  // Navegação geral
  const handleRegisterClick = () => setPage('register');
  const handleLogout = () => { setUserData(null); setPage('welcome'); };
  const handleBackToLogin = () => setPage('welcome');

  const handleGoToLista = () => setPage('lista');
  const handleBackToHome = () => setPage('home');
  const handleGoToMarcar = () => setPage('marcar');
  const handleGoToMapa = () => setPage('mapa');

  return (
    <div>
      {/* Welcome / Login */}
      {page === 'welcome' && (
        <Welcome onLoginClick={handleLogin} onRegisterClick={handleRegisterClick} />
      )}

      {/* Register */}
      {page === 'register' && <Register onRegisterSuccess={handleBackToLogin} />}

      {/* Home do estudante (role = 'aluno' ou 'estudante') */}
      {page === 'home' && userData && (userData.role === 'aluno' || userData.role === 'estudante' || !userData.role) && (
        <Home
          userData={userData}
          onLogout={handleLogout}
          onGoToLista={handleGoToLista}
          onGoToMarcar={handleGoToMarcar}
          onGoToMapa={handleGoToMapa}
        />
      )}

      {/* Home do monitor */}
      {page === 'monitor' && userData && userData.role === 'monitor' && (
        <HomeMonitor userData={userData} onLogout={handleLogout} />
      )}

      {/* Home do motorista */}
      {page === 'motorista' && userData && userData.role === 'motorista' && (
        <HomeMotorista userData={userData} onLogout={handleLogout} />
      )}

      {/* Lista, Marcar, Mapa */}
      {page === 'lista' && <Lista onGoBack={handleBackToHome} />}
      {page === 'marcar' && <MarcarViagem userData={userData} onGoBack={handleBackToHome} />}
      {page === 'mapa' && <Mapa onGoBack={handleBackToHome} />}
    </div>
  );
}

export default App;
