console.log("DB no main:", window.db);

// =============== CONFIGURAÇÕES ===============
const SENHA_PROF = "1234";

// ============ ABRIR TURMA =========== //
function abrirTurma(nomeArquivo) {
  window.location.href = nomeArquivo;
}

// ============ LOGIN =============== //
function fazerLogin() {
  const usuario = document.getElementById('usuario').value;
  const senha = document.getElementById('senha').value;

  if (usuario === 'admin' && senha === SENHA_PROF) {
    window.location.href = "menu.html";
  } else {
    alert("Usuário ou senha incorretos!");
  }
}

// =========================================================
// ===============   INÍCIO DO SISTEMA   ===================
// =========================================================
document.addEventListener("DOMContentLoaded", () => {

  // --- fallback seguro para o botão Selecionar Minha Matéria ---
  const btnSel = document.getElementById("btnSelecionarMateria") ||
                 document.querySelector('button[onclick="abrirPainelMateria()"]');

  if (btnSel) {
    btnSel.addEventListener("click", () => {
      const painel = document.getElementById("painelMateria");
      if (painel) painel.style.display = painel.style.display === "block" ? "none" : "block";
    });
  }

  let modoProfessor = false;
  let corSelecionada = null;

  const celulas = document.querySelectorAll(".editavel");
  const botoesPainel = document.querySelectorAll(".painel-botoes button");
  const mensagem = document.getElementById("mensagem");

  // ==================== SENHA ======================
  const senha = prompt("Digite a senha para editar (ou Cancelar para modo aluno):");

  if (senha === SENHA_PROF) {
    modoProfessor = true;
    if (mensagem) mensagem.innerText = "Modo Edição (PROFESSOR)";
    botoesPainel.forEach(b => b.disabled = false);
  } else {
    modoProfessor = false;
    if (mensagem) mensagem.innerText = "Modo Visualização (ALUNO)";
    botoesPainel.forEach(b => b.disabled = true);
  }

  // ==================== CARREGAR DO FIREBASE ======================
  celulas.forEach((cell) => {
    const id = cell.dataset.id;

    window.db.ref("horarios/" + id).on("value", snap => {
      const data = snap.val();
      if (!data) return;

      if (data.texto !== undefined) cell.textContent = data.texto;
      if (data.bg !== undefined) cell.style.backgroundColor = data.bg;
      if (data.txt !== undefined) cell.style.color = data.txt;
    });
  });

  // ==================== SELECIONAR COR ======================
  botoesPainel.forEach(btn => {
    btn.addEventListener("click", () => {
      if (!modoProfessor) return;
      corSelecionada = btn.getAttribute("data-cor");
    });
  });

  // ==================== PINTAR CÉLULAS ======================
  celulas.forEach(cell => {
    cell.addEventListener("click", () => {
      if (!modoProfessor) return;
      if (!corSelecionada) return;

      const id = cell.dataset.id;

      let bg = "";
      let txt = "";

      if (corSelecionada === "vermelho") {
        bg = "#ff6b6b";
        txt = "white";
      }
      else if (corSelecionada === "amarelo") {
        bg = "#ffe66d";
        txt = "black";
      }
      else if (corSelecionada === "nenhum") {
        bg = "";
        txt = "";
      }

      // aplica
      cell.style.backgroundColor = bg;
      cell.style.color = txt;

      // salva no Firebase
      window.db.ref("horarios/" + id).update({ bg: bg, txt: txt });
    });
  });

  // ==================== EDITAR TEXTO ======================
  celulas.forEach(cell => {
    cell.addEventListener("dblclick", () => {
      if (!modoProfessor) return;

      const id = cell.dataset.id;

      const original = cell.textContent;
      const input = document.createElement("input");
      input.type = "text";
      input.value = original;
      input.style.width = "100%";

      cell.textContent = "";
      cell.appendChild(input);
      input.focus();

      input.addEventListener("blur", () => {
        const novoTexto = input.value;
        cell.textContent = novoTexto;

        window.db.ref("horarios/" + id).update({
          texto: novoTexto
        });
      });

      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") input.blur();
      });
    });
  });

  // ==================== BLOQUEAR ALUNO ======================
  if (!modoProfessor) {
    celulas.forEach(cell => {
      cell.style.pointerEvents = "none";
    });
  }
});