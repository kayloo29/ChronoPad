let dados = carregarEstado();
let notaAtivaId = dados.notas.length > 0 ? dados.notas[0].id : null;
let dataAtualCal = new Date();
let diaSelecionadoStr = formatarDataISO(new Date());

const editorTexto = document.getElementById("texto-nota-atual");
const selectCorFolha = document.getElementById("select-cor-folha");
const selectModeloFolha = document.getElementById("select-modelo-folha");

function formatarDataISO(data) {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

// ================= INICIALIZAÇÃO & SENHA =================
window.addEventListener("DOMContentLoaded", () => {
  aplicarTemaInterface(dados.tema);
  atualizarStatusSenha();

  if (dados.senha) {
    document.getElementById("tela-login").classList.remove("escondido");
    document.getElementById("btn-bloquear-agora").classList.remove("escondido");
  }

  iniciarRelogio();
  renderizarListaNotas();
  carregarNotaNoEditor(notaAtivaId);
  renderizarCalendario();
});

document.getElementById("btn-entrar").addEventListener("click", verificarLogin);
document.getElementById("input-senha-login").addEventListener("keypress", (e) => {
  if (e.key === "Enter") verificarLogin();
});

function verificarLogin() {
  const digitada = document.getElementById("input-senha-login").value;
  if (digitada === dados.senha) {
    document.getElementById("tela-login").classList.add("escondido");
    document.getElementById("input-senha-login").value = "";
    document.getElementById("msg-erro-login").textContent = "";
  } else {
    document.getElementById("msg-erro-login").textContent = "Senha incorreta!";
  }
}

document.getElementById("btn-bloquear-agora").addEventListener("click", () => {
  document.getElementById("tela-login").classList.remove("escondido");
});

// ================= RELÓGIO AO VIVO =================
function iniciarRelogio() {
  const atualizar = () => {
    const agora = new Date();
    document.getElementById("relogio-hora").textContent = agora.toLocaleTimeString("pt-BR");
    document.getElementById("relogio-data").textContent = agora.toLocaleDateString("pt-BR", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric"
    });
  };
  atualizar();
  setInterval(atualizar, 1000);
}

// ================= NAVEGAÇÃO ENTRE ABAS =================
document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("ativo"));
    document.querySelectorAll(".aba").forEach((a) => a.classList.remove("ativa"));

    btn.classList.add("ativo");
    document.getElementById(`aba-${btn.dataset.aba}`).classList.add("ativa");
  });
});

// ================= PERSONALIZAÇÃO DA FOLHA / LOUSA =================
function aplicarEstiloFolha(cor, modelo) {
  editorTexto.className = `folha-escrita ${cor} ${modelo}`;
  selectCorFolha.value = cor;
  selectModeloFolha.value = modelo;
}

selectCorFolha.addEventListener("change", () => {
  const nota = dados.notas.find((n) => n.id === notaAtivaId);
  const novaCor = selectCorFolha.value;
  const modeloAtual = selectModeloFolha.value;
  aplicarEstiloFolha(novaCor, modeloAtual);

  if (nota) {
    nota.corFolha = novaCor;
    salvarEstado(dados);
  }
});

selectModeloFolha.addEventListener("change", () => {
  const nota = dados.notas.find((n) => n.id === notaAtivaId);
  const corAtual = selectCorFolha.value;
  const novoModelo = selectModeloFolha.value;
  aplicarEstiloFolha(corAtual, novoModelo);

  if (nota) {
    nota.modeloFolha = novoModelo;
    salvarEstado(dados);
  }
});

editorTexto.addEventListener("input", () => {
  document.getElementById("contador-caracteres").textContent = `${editorTexto.value.length} caracteres`;
});

// ================= GERENCIAMENTO DE BLOCOS DE NOTAS =================
function renderizarListaNotas() {
  const ul = document.getElementById("lista-notas");
  ul.innerHTML = "";

  dados.notas.forEach((nota) => {
    const li = document.createElement("li");
    li.textContent = nota.titulo || "Sem título";
    if (nota.id === notaAtivaId) li.classList.add("selecionada");

    li.addEventListener("click", () => {
      notaAtivaId = nota.id;
      renderizarListaNotas();
      carregarNotaNoEditor(nota.id);
    });
    ul.appendChild(li);
  });
}

function carregarNotaNoEditor(id) {
  const nota = dados.notas.find((n) => n.id === id);
  const inputTitulo = document.getElementById("titulo-nota-atual");

  if (nota) {
    inputTitulo.value = nota.titulo;
    editorTexto.value = nota.conteudo;
    aplicarEstiloFolha(nota.corFolha || "folha-negra", nota.modeloFolha || "modelo-pautado");
    document.getElementById("contador-caracteres").textContent = `${nota.conteudo.length} caracteres`;
  } else {
    inputTitulo.value = "";
    editorTexto.value = "";
    aplicarEstiloFolha("folha-negra", "modelo-pautado");
    document.getElementById("contador-caracteres").textContent = "0 caracteres";
  }
}

document.getElementById("btn-nova-nota").addEventListener("click", () => {
  const nova = {
    id: Date.now(),
    titulo: `Caderno #${dados.notas.length + 1}`,
    conteudo: "",
    corFolha: "folha-negra",
    modeloFolha: "modelo-pautado"
  };
  dados.notas.unshift(nova);
  notaAtivaId = nova.id;
  salvarEstado(dados);
  renderizarListaNotas();
  carregarNotaNoEditor(nova.id);
});

document.getElementById("btn-salvar-nota").addEventListener("click", () => {
  const nota = dados.notas.find((n) => n.id === notaAtivaId);
  if (!nota) return;

  nota.titulo = document.getElementById("titulo-nota-atual").value.trim() || "Sem título";
  nota.conteudo = editorTexto.value;
  nota.corFolha = selectCorFolha.value;
  nota.modeloFolha = selectModeloFolha.value;

  salvarEstado(dados);
  renderizarListaNotas();

  const status = document.getElementById("status-salvo");
  status.textContent = "✅ Salvo às " + new Date().toLocaleTimeString("pt-BR");
});

document.getElementById("btn-excluir-nota").addEventListener("click", () => {
  if (!notaAtivaId) return;
  dados.notas = dados.notas.filter((n) => n.id !== notaAtivaId);
  notaAtivaId = dados.notas.length > 0 ? dados.notas[0].id : null;
  salvarEstado(dados);
  renderizarListaNotas();
  carregarNotaNoEditor(notaAtivaId);
});

// ================= CALENDÁRIO =================
const mesesNomes = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

function renderizarCalendario() {
  const ano = dataAtualCal.getFullYear();
  const mes = dataAtualCal.getMonth();

  document.getElementById("titulo-mes-ano").textContent = `${mesesNomes[mes].toUpperCase()} ${ano}`;
  const grade = document.getElementById("grade-dias");
  grade.innerHTML = "";

  const primeiroDiaSemana = new Date(ano, mes, 1).getDay();
  const totalDiasMes = new Date(ano, mes + 1, 0).getDate();

  for (let i = 0; i < primeiroDiaSemana; i++) {
    grade.appendChild(document.createElement("div"));
  }

  for (let dia = 1; dia <= totalDiasMes; dia++) {
    const celula = document.createElement("div");
    celula.className = "dia-celula";
    celula.textContent = dia;

    const dataStr = `${ano}-${String(mes + 1).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;

    if (dataStr === diaSelecionadoStr) celula.classList.add("selecionado");
    if (dados.eventos[dataStr]) celula.classList.add("com-evento");

    celula.addEventListener("click", () => {
      diaSelecionadoStr = dataStr;
      renderizarCalendario();
      carregarEventoDia(dataStr);
    });

    grade.appendChild(celula);
  }

  carregarEventoDia(diaSelecionadoStr);
}

function carregarEventoDia(dataStr) {
  const [ano, mes, dia] = dataStr.split("-");
  document.getElementById("data-selecionada-label").textContent = `${dia}/${mes}/${ano}`;
  document.getElementById("texto-evento-dia").value = dados.eventos[dataStr] || "";
}

document.getElementById("btn-salvar-evento").addEventListener("click", () => {
  const texto = document.getElementById("texto-evento-dia").value.trim();
  if (texto) {
    dados.eventos[diaSelecionadoStr] = texto;
  } else {
    delete dados.eventos[diaSelecionadoStr];
  }
  salvarEstado(dados);
  renderizarCalendario();
  alert("Anotação salva para " + diaSelecionadoStr.split("-").reverse().join("/"));
});

document.getElementById("btn-mes-ant").addEventListener("click", () => {
  dataAtualCal.setMonth(dataAtualCal.getMonth() - 1);
  renderizarCalendario();
});

document.getElementById("btn-mes-prox").addEventListener("click", () => {
  dataAtualCal.setMonth(dataAtualCal.getMonth() + 1);
  renderizarCalendario();
});

// ================= CONFIGURAÇÕES =================
function aplicarTemaInterface(nomeTema) {
  document.body.className = nomeTema;
  dados.tema = nomeTema;
  salvarEstado(dados);
}

document.querySelectorAll(".tema-card").forEach((btn) => {
  btn.addEventListener("click", () => aplicarTemaInterface(btn.dataset.tema));
});

function atualizarStatusSenha() {
  const statusEl = document.getElementById("status-senha-config");
  const btnLock = document.getElementById("btn-bloquear-agora");
  if (dados.senha) {
    statusEl.textContent = "Status: Senha Ativada 🔒";
    btnLock.classList.remove("escondido");
  } else {
    statusEl.textContent = "Status: Desativada 🔓";
    btnLock.classList.add("escondido");
  }
}

document.getElementById("btn-definir-senha").addEventListener("click", () => {
  const nova = document.getElementById("nova-senha-input").value.trim();
  if (!nova) return alert("Digite uma senha antes de salvar.");
  dados.senha = nova;
  salvarEstado(dados);
  document.getElementById("nova-senha-input").value = "";
  atualizarStatusSenha();
  alert("Senha salva! Ela será exigida sempre que você abrir o ChronoPad.");
});

