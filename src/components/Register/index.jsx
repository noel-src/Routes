// src/Register.jsx
import React, { useState } from 'react';
import '../../App.css';
import { auth, db } from '../../firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';

const initialState = {
  nome: '',
  apelido: '',
  email: '',
  senha: '',
  telefone: '',
  cpf: '',
  matricula: '',
  Faculdade: '',
  class: '',
  role: 'estudante',
};

function Register({ onRegisterSuccess }) {
  const [formValues, setFormValues] = useState(initialState);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormValues({ ...formValues, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formValues.email,
        formValues.senha
      );
      const uid = userCredential.user.uid;

      await setDoc(doc(db, 'usuarios', uid), {
        ...formValues,
        uid,
      });

      alert(' Cadastro realizado com sucesso!');
      setFormValues(initialState);
      if (onRegisterSuccess) onRegisterSuccess();
    } catch (err) {
      console.error('Erro ao cadastrar:', err);
      setError(err.message || 'Erro ao cadastrar usuário.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-container">
      <h1>Cadastro</h1>

      {/* Escolha do tipo de usuário */}
      {/* Escolha do tipo de usuário */}
<p>Você é:</p>
<div className="radios">
  <label>
    <input
      type="radio"
      name="role"
      value="estudante"
      checked={formValues.role === "estudante"}
      onChange={handleInputChange}
    /> Estudante
  </label>
  <label>
    <input
      type="radio"
      name="role"
      value="motorista"
      checked={formValues.role === "motorista"}
      onChange={handleInputChange}
    /> Motorista
  </label>
  <label>
    <input
      type="radio"
      name="role"
      value="monitor"
      checked={formValues.role === "monitor"}
      onChange={handleInputChange}
    /> Monitor
  </label>
</div>


      <form onSubmit={handleSubmit}>
        
        {/*  Campos comuns para todos */}
        <p>Email</p>
        <input
          type="email"
          name="email"
          placeholder="Digite seu email"
          value={formValues.email}
          onChange={handleInputChange}
          required
        />

        <p>Senha</p>
        <input
          type="password"
          name="senha"
          placeholder="Digite sua senha"
          value={formValues.senha}
          onChange={handleInputChange}
          required
        />

        <p>Nome completo</p>
        <input
          type="text"
          name="nome"
          placeholder="Nome completo"
          value={formValues.nome}
          onChange={handleInputChange}
          required
        />

        {/*  Campos para motorista */}
        {formValues.role === "motorista" && (
          <>
            <p>Apelido (será exibido no mapa)</p>
            <input
              type="text"
              name="apelido"
              placeholder="Ex: Zé do ônibus"
              value={formValues.apelido}
              onChange={handleInputChange}
              required
            />
          </>
        )}

        {/*  Campos apenas para estudante */}
        {formValues.role === "estudante" && (
          <>
            <p>Telefone</p>
            <input
              type="tel"
              name="telefone"
              placeholder="(99) 99999-9999"
              value={formValues.telefone}
              onChange={handleInputChange}
              required
            />

            <p>CPF</p>
            <input
              type="text"
              name="cpf"
              placeholder="999.999.999-99"
              value={formValues.cpf}
              onChange={handleInputChange}
              required
            />

            <p>Matrícula</p>
            <input
              type="text"
              name="matricula"
              placeholder="Número da matrícula"
              value={formValues.matricula}
              onChange={handleInputChange}
              required
            />

            <p>Faculdade</p>
            <select
              name="Faculdade"
              value={formValues.Faculdade}
              onChange={handleInputChange}
              required
            >
              <option value="">Selecione</option>
              <option value="UFC">UFC</option>
              <option value="UNINTA">Uninta</option>
              <option value="IFCE">IFCE</option>
              <option value="FLF">FLF</option>
              <option value="UVA">UVA</option>
            </select>

            <div className="radios">
              <label>
                <input
                  type="radio"
                  name="class"
                  value="residente"
                  checked={formValues.class === "residente"}
                  onChange={handleInputChange}
                /> Residente
              </label>
              <label>
                <input
                  type="radio"
                  name="class"
                  value="diarista"
                  checked={formValues.class === "diarista"}
                  onChange={handleInputChange}
                /> Diarista
              </label>
            </div>
          </>
        )}

        <button type="submit" disabled={loading}>
          {loading ? 'Cadastrando...' : 'Cadastrar'}
        </button>
      </form>

      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  );
}

export default Register;
