import { db } from "../firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

// Simula nomes aleatórios
const nomes = [
  "Ana", "Bruno", "Carlos", "Daniela", "Eduardo", "Fernanda", "Gabriel", "Helena",
  "Isabela", "João", "Karen", "Lucas", "Maria", "Natália", "Otávio", "Paula",
  "Rafael", "Sofia", "Thiago", "Vinícius", "Yasmin", "Zé"
];

const locaisEmbarque = [
  "Rodoviária", "Rota 58", "Rádio", "Posto Freitas", "Baía", "Aranaú", "Bom Jesus"
];

const locaisDesembarque = ["UFC", "UNINTA", "IFCE", "FLF", "UVA"];

// Função para gerar uma viagem falsa
function gerarViagemFake(index) {
  const nome = nomes[Math.floor(Math.random() * nomes.length)] + " " + (index + 1);
  const embarque = locaisEmbarque[Math.floor(Math.random() * locaisEmbarque.length)];
  const desembarque = locaisDesembarque[Math.floor(Math.random() * locaisDesembarque.length)];
  const horarios = [
    { ida: "05:00", volta: "11:00" },
    { ida: "16:20", volta: "22:00" },
    { ida: "Só volta", volta: "22:00" },
    { ida: "05:00", volta: "Só ida" },
  ];
  const horario = horarios[Math.floor(Math.random() * horarios.length)];

  return {
    nome,
    faculdade: desembarque,
    horarioIda: horario.ida,
    horarioVolta: horario.volta,
    embarque,
    desembarque,
    tipoViagem: `${horario.ida} → ${horario.volta}`,
    timestamp: serverTimestamp(),
  };
}

export async function gerarSimulacaoRota() {
  const listaPath = "quinta_tarde"; //  altere para a rota que quiser
  const ref = collection(db, "viagens", listaPath, "itens");

  for (let i = 0; i < 138; i++) {
    const viagem = gerarViagemFake(i);
    await addDoc(ref, viagem);
    console.log(` Passageiro ${i + 1} adicionado`);
  }

  console.log(" Simulação concluída! 138 passageiros inseridos.");
}
