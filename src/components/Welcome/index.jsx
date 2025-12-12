import React, { useState } from 'react';
import '../../App.css';
import { auth, db } from '../../firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { collection, query, where, getDocs } from 'firebase/firestore';

function Welcome({ onLoginClick, onRegisterClick }) {
  const [loginData, setLoginData] = useState({ email: '', senha: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setLoginData({ ...loginData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      //  Autentica no Firebase Auth
      await signInWithEmailAndPassword(auth, loginData.email, loginData.senha);

      //  Busca o usuário no Firestore
      const q = query(collection(db, 'usuarios'), where('email', '==', loginData.email));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const userDoc = querySnapshot.docs[0].data();

        // Se for motorista → abre a Home do motorista
        if (userDoc.role === 'motorista') {
          onLoginClick({ ...userDoc, tipo: 'motorista' });
        } else {
          onLoginClick({ ...userDoc, tipo: 'aluno' });
        }
      } else {
        setError('Usuário não encontrado no Firestore.');
      }
    } catch (err) {
      console.error(err);
      setError('E-mail ou senha incorretos!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="welcome-container">
      <h1>Bem-vindo!</h1>
      <form onSubmit={handleSubmit}>
        <p>Email</p>
        <input
          type="email"
          name="email"
          placeholder="Digite seu e-mail"
          onChange={handleChange}
          value={loginData.email}
          required
        />
        <p>Senha</p>
        <input
          type="password"
          name="senha"
          placeholder="Digite sua senha"
          onChange={handleChange}
          value={loginData.senha}
          required
        />
        <button type="submit" disabled={loading}>
          {loading ? 'Entrando...' : 'Entrar'}
        </button>
      </form>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      <p>Não possui cadastro?</p>
      <button onClick={onRegisterClick}>Cadastrar-se</button>
    </div>
  );
}

export default Welcome;
