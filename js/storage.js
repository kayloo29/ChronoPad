const CHAVE_STORAGE = "chronopad_v2_dados";

const estadoPadrao = {
  senha: "",
  tema: "tema-cyber",
  notas: [
    {
      id: Date.now(),
      titulo: "Meu Primeiro Caderno",
      conteudo: "Bem-vindo ao ChronoPad!\n\nUse as opções acima para trocar o fundo da lousa (Totalmente Negro, Verde, Branco...) e o modelo da folha (Pautado, Milimetrado, Pontilhado ou Liso).\n\nCada nota salva sua própria cor e modelo de folha!",
      corFolha: "folha-negra",
      modeloFolha: "modelo-pautado"
    }
  ],
  eventos: {}
};

function carregarEstado() {
  const salvo = localStorage.getItem(CHAVE_STORAGE);
  if (salvo) {
    try {
      return JSON.parse(salvo);
    } catch (e) {
      console.error("Erro ao carregar dados:", e);
    }
  }
  return structuredClone(estadoPadrao);
}

function salvarEstado(dados) {
  localStorage.setItem(CHAVE_STORAGE, JSON.stringify(dados));
}
