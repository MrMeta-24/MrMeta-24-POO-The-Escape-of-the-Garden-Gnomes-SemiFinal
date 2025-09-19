// Importa a classe Jogo de outro arquivo (mecânica principal do jogo)
import Jogo from "./jogo.js";

// Classe principal da aplicação
class App {
  constructor() {
    // Inicializa variáveis do jogo
    this.jogo = null;
    this.gameRunning = false;
    this.gamePaused = false;

    // Inicializa os ouvintes de eventos (botões, formulário etc.)
    this.initEventListeners();
    console.log("App: Construtor iniciado. Aguardando interação do usuário.");
  }

  // Define todos os ouvintes de eventos (interações com o DOM)
  initEventListeners() {
    // Formulário de configuração do jogo
    const setupForm = document.getElementById("setupForm");
    if (setupForm) {
      setupForm.addEventListener("submit", (e) => {
        e.preventDefault(); // Impede recarregamento da página
        this.iniciarJogo(); // Inicia o jogo com os dados do formulário
      });
    } else {
      console.error(
        "App: ERRO: Elemento 'setupForm' (formulário de configuração) não encontrado no HTML."
      );
    }

    // Botão de pausar/continuar
    const pauseBtn = document.getElementById("pauseBtn");
    if (pauseBtn) {
      pauseBtn.addEventListener("click", () => {
        this.pausarJogo();
      });
    } else {
      console.warn("App: Aviso: Elemento 'pauseBtn' não encontrado no HTML.");
    }

    // Botão de reiniciar jogo
    const restartBtn = document.getElementById("restartBtn");
    if (restartBtn) {
      restartBtn.addEventListener("click", () => {
        this.reiniciarJogo();
      });
    } else {
      console.warn("App: Aviso: Elemento 'restartBtn' não encontrado no HTML.");
    }

    // Botão de novo jogo (voltar à configuração)
    const newGameBtn = document.getElementById("newGameBtn");
    if (newGameBtn) {
      newGameBtn.addEventListener("click", () => {
        this.novoJogo();
      });
    } else {
      console.warn("App: Aviso: Elemento 'newGameBtn' não encontrado no HTML.");
    }

    // Validação em tempo real do formulário (para ativar ou desativar botão de iniciar)
    this.setupFormValidation();
  }

  // Valida se o formulário está completo para ativar o botão de "Começar Jogo"
  setupFormValidation() {
    const nomeInput = document.getElementById("nomeJogador");
    const tipoSelect = document.getElementById("tipoGnomo");
    const corRadios = document.querySelectorAll('input[name="corChapeu"]');
    const startBtn = document.querySelector(".start-btn");

    if (!nomeInput || !tipoSelect || corRadios.length === 0 || !startBtn) {
      console.warn(
        "App: Aviso: Um ou mais elementos do formulário de setup não foram encontrados. A validação do formulário pode não funcionar corretamente."
      );
      // Se não encontrar os elementos, desabilita o botão para evitar erros
      if (startBtn) {
        startBtn.disabled = true;
        startBtn.style.opacity = "0.6";
        startBtn.style.cursor = "not-allowed";
      }
      return;
    }

    // Função de validação
    const validateForm = () => {
      const nome = nomeInput.value.trim();
      const tipo = tipoSelect.value;
      const cor = document.querySelector('input[name="corChapeu"]:checked');

      // Habilita botão apenas se todos os campos estiverem preenchidos
      const isValid = nome.length > 0 && tipo && cor;
      startBtn.disabled = !isValid;
      startBtn.style.opacity = isValid ? "1" : "0.6";
      startBtn.style.cursor = isValid ? "pointer" : "not-allowed";
    };

    // Ouvintes para validar sempre que o usuário interagir
    nomeInput.addEventListener("input", validateForm);
    tipoSelect.addEventListener("change", validateForm);
    corRadios.forEach((radio) => {
      radio.addEventListener("change", validateForm);
    });

    // Validação inicial ao carregar a página
    validateForm();
  }

  // Inicia o jogo com os dados fornecidos
  iniciarJogo() {
    console.log("App: Iniciando processo de jogo...");
    const setupForm = document.getElementById("setupForm");
    if (!setupForm) {
      this.showMessage(
        "Erro: Formulário de configuração não encontrado no HTML.",
        "error"
      );
      console.error("App: ERRO CRÍTICO: 'setupForm' é null.");
      return;
    }

    const formData = new FormData(setupForm);
    const nomeJogador = formData.get("nomeJogador")
      ? formData.get("nomeJogador").trim()
      : "";
    const tipoGnomo = formData.get("tipoGnomo");
    const corChapeu = formData.get("corChapeu");

    // Validação básica
    if (!nomeJogador || !tipoGnomo || !corChapeu) {
      this.showMessage(
        "Por favor, preencha todos os campos antes de iniciar!",
        "error"
      );
      console.warn("App: Validação falhou: Campos do formulário incompletos.");
      return;
    }

    if (nomeJogador.length < 2) {
      this.showMessage("O nome deve ter pelo menos 2 caracteres!", "error");
      console.warn("App: Validação falhou: Nome do jogador muito curto.");
      return;
    }

    // Esconde o formulário e mostra a área do jogo
    const gameSetup = document.getElementById("gameSetup");
    const gameArea = document.getElementById("gameArea");
    if (gameSetup) gameSetup.style.display = "none";
    if (gameArea) gameArea.style.display = "grid";
    else {
      console.error(
        "App: ERRO CRÍTICO: Elemento 'gameArea' não encontrado no HTML. Não é possível exibir a área do jogo."
      );
      this.showMessage(
        "Erro interno: Área do jogo não encontrada. Verifique o console.",
        "error"
      );
      return;
    }

    // Preenche informações do jogador no UI
    const playerNameEl = document.getElementById("playerName");
    const playerTypeEl = document.getElementById("playerType");
    const playerColorEl = document.getElementById("playerColor");
    const itensColetadosEl = document.getElementById("itensColetados");
    const statusEl = document.getElementById("status");

    if (playerNameEl) playerNameEl.textContent = nomeJogador;
    if (playerTypeEl) playerTypeEl.textContent = tipoGnomo;
    if (playerColorEl) playerColorEl.textContent = corChapeu;
    if (itensColetadosEl) itensColetadosEl.textContent = "0";
    if (statusEl) {
      statusEl.textContent = "Jogando...";
      statusEl.style.color = "#4a5568";
    } else {
      console.warn(
        "App: Aviso: Um ou mais elementos de exibição de status do jogador não foram encontrados."
      );
    }

    // Cria uma nova instância do jogo e o inicia
    try {
      console.log("App: Tentando criar nova instância de Jogo...");
      this.jogo = new Jogo();
      console.log(
        "App: Instância de Jogo criada com sucesso. Chamando iniciarJogo..."
      );
      this.jogo.iniciarJogo(tipoGnomo, nomeJogador, corChapeu);
      this.gameRunning = true;
      this.gamePaused = false;

      this.showMessage(`Jogo iniciado! Boa sorte, ${nomeJogador}!`, "success");
      console.log("App: Jogo iniciado com sucesso.");
    } catch (error) {
      console.error("App: ERRO CRÍTICO ao iniciar o jogo:", error);
      this.showMessage(
        "Erro ao iniciar o jogo. Verifique o console para detalhes técnicos.",
        "error"
      );
      this.novoJogo(); // Volta para a tela de configuração em caso de erro
    }
  }

  // Alterna entre pausar e despausar o jogo
  pausarJogo() {
    if (!this.jogo || !this.gameRunning) {
      console.warn(
        "App: Não é possível pausar/despausar: Jogo não iniciado ou não rodando."
      );
      return;
    }

    const pauseBtn = document.getElementById("pauseBtn");

    if (this.gamePaused) {
      // Retoma o jogo
      this.jogo.gameRunning = true;
      this.jogo.gameLoop(); // Reinicia o loop do jogo
      this.gamePaused = false;
      if (pauseBtn) pauseBtn.textContent = "⏸️ Pausar";
      const statusEl = document.getElementById("status");
      if (statusEl) statusEl.textContent = "Jogando...";
      this.showMessage("Jogo despausado!", "info");
      console.log("App: Jogo despausado.");
    } else {
      // Pausa o jogo
      this.jogo.gameRunning = false;
      this.gamePaused = true;
      if (pauseBtn) pauseBtn.textContent = "▶️ Continuar";
      const statusEl = document.getElementById("status");
      if (statusEl) statusEl.textContent = "Pausado";
      this.showMessage("Jogo pausado!", "info");
      console.log("App: Jogo pausado.");
    }
  }

  // Reinicia o jogo atual com as mesmas configurações
  reiniciarJogo() {
    if (!this.jogo) return;

    const confirmRestart = confirm(
      "Tem certeza que deseja reiniciar o jogo? Todo o progresso será perdido."
    );
    if (!confirmRestart) return;

    console.log("App: Reiniciando jogo...");

    // Para o loop da instância anterior
    this.jogo.gameRunning = false;

    // Limpa o canvas antigo
    if (this.jogo.ctx && this.jogo.canvas) {
      this.jogo.ctx.clearRect(
        0,
        0,
        this.jogo.canvas.width,
        this.jogo.canvas.height
      );
    }

    // Cria nova instância
    const playerNameEl = document.getElementById("playerName");
    const playerTypeEl = document.getElementById("playerType");
    const playerColorEl = document.getElementById("playerColor");

    const nomeJogador = playerNameEl?.textContent || "";
    const tipoGnomo = playerTypeEl?.textContent || "";
    const corChapeu = playerColorEl?.textContent || "";

    this.jogo = new Jogo();
    this.jogo.iniciarJogo(tipoGnomo, nomeJogador, corChapeu);
    this.gameRunning = true;
    this.gamePaused = false;

    // Atualiza UI
    const itensColetadosEl = document.getElementById("itensColetados");
    const statusEl = document.getElementById("status");
    const pauseBtn = document.getElementById("pauseBtn");

    if (itensColetadosEl) itensColetadosEl.textContent = "0";
    if (statusEl) {
      statusEl.textContent = "Jogando...";
      statusEl.style.color = "#4a5568";
    }
    if (pauseBtn) pauseBtn.textContent = "⏸️ Pausar";

    this.showMessage("Jogo reiniciado!", "success");
    console.log("App: Jogo reiniciado com sucesso.");
  }

  // Volta para o menu inicial e reseta o jogo
  novoJogo() {
    const confirmNew = this.gameRunning
      ? confirm(
          "Tem certeza que deseja iniciar um novo jogo? Todo o progresso será perdido."
        )
      : true;

    if (confirmNew) {
      console.log("App: Iniciando novo jogo (voltando ao setup)...");
      // Para o jogo atual
      if (this.jogo) {
        this.jogo.gameRunning = false; // Garante que o gameLoop pare
        this.jogo = null; // Libera a instância do jogo
      }

      this.gameRunning = false;
      this.gamePaused = false;

      // Mostra a tela de configuração e esconde o jogo
      const gameSetup = document.getElementById("gameSetup");
      const gameArea = document.getElementById("gameArea");
      if (gameSetup) gameSetup.style.display = "grid";
      if (gameArea) gameArea.style.display = "none";

      // Limpa o formulário
      const setupForm = document.getElementById("setupForm");
      if (setupForm) setupForm.reset();

      // Desativa botão de início
      const startBtn = document.querySelector(".start-btn");
      if (startBtn) {
        startBtn.disabled = true;
        startBtn.style.opacity = "0.6";
        startBtn.style.cursor = "not-allowed";
      }

      this.showMessage("Pronto para um novo jogo!", "info");
      console.log("App: Retornou para a tela de configuração.");
    }
  }

  // Mostra mensagens de feedback (sucesso, erro, info etc.)
  showMessage(message, type = "info") {
    const messageEl = document.createElement("div");
    messageEl.className = `message message-${type}`;
    messageEl.textContent = message;

    // Estilos visuais da mensagem
    Object.assign(messageEl.style, {
      position: "fixed",
      top: "20px",
      right: "20px",
      padding: "15px 20px",
      borderRadius: "10px",
      color: "white",
      fontWeight: "600",
      zIndex: "10000",
      maxWidth: "300px",
      boxShadow: "0 5px 15px rgba(0, 0, 0, 0.2)",
      transform: "translateX(100%)",
      transition: "transform 0.3s ease",
    });

    // Define cores de fundo com base no tipo da mensagem
    const colors = {
      success: "#38a169", // Verde
      error: "#e53e3e", // Vermelho
      info: "#3182ce", // Azul
      warning: "#d69e2e", // Amarelo
    };

    // Aplica a cor correspondente
    messageEl.style.backgroundColor = colors[type] || colors.info;

    // Adiciona a mensagem ao DOM
    document.body.appendChild(messageEl);

    // Anima a entrada da mensagem (slide in)
    setTimeout(() => {
      messageEl.style.transform = "translateX(0)";
    }, 100);

    // Remove a mensagem após 3 segundos (com animação de saída)
    setTimeout(() => {
      messageEl.style.transform = "translateX(100%)";
      setTimeout(() => {
        if (messageEl.parentNode) {
          messageEl.parentNode.removeChild(messageEl);
        }
      }, 300); // Aguarda fim da animação
    }, 3000);
  }
}

// Inicializa o app quando o DOM estiver carregado
document.addEventListener("DOMContentLoaded", () => {
  console.log("App: DOM completamente carregado. Criando instância de App.");
  new App(); // Cria uma instância da aplicação
});

// Atalhos de teclado para facilitar interação do usuário
document.addEventListener("keydown", (e) => {
  // Previne o comportamento padrão de recarregar a página com Ctrl+R
  if ((e.ctrlKey || e.metaKey) && e.key === "r") {
    e.preventDefault();
    const restartBtn = document.getElementById("restartBtn");
    if (restartBtn && !restartBtn.disabled) {
      restartBtn.click();
      console.log("App: Atalho Ctrl+R acionado: Reiniciar Jogo.");
    }
  }
  // Previne o comportamento padrão de nova aba com Ctrl+N
  if ((e.ctrlKey || e.metaKey) && e.key === "n") {
    e.preventDefault();
    const newGameBtn = document.getElementById("newGameBtn");
    if (newGameBtn) {
      newGameBtn.click();
      console.log("App: Atalho Ctrl+N acionado: Novo Jogo.");
    }
  }

  const keysToPrevent = [
    "ArrowUp",
    "ArrowDown",
    "ArrowLeft",
    "ArrowRight",
    " ",
  ];
  if (keysToPrevent.includes(e.key) || keysToPrevent.includes(e.code)) {
    e.preventDefault();
  }

  // Movimento do jogador
  if (["ArrowUp", "w"].includes(e.key)) {
    this.jogo.keys["ArrowUp"] = true;
  }
  if (["ArrowDown", "s"].includes(e.key)) {
    this.jogo.keys["ArrowDown"] = true;
  }
  if (["ArrowLeft", "a"].includes(e.key)) {
    this.jogo.keys["ArrowLeft"] = true;
  }
  if (["ArrowRight", "d"].includes(e.key)) {
    this.jogo.keys["ArrowRight"] = true;
  }

  // Pausar/despausar com espaço
  if (e.code === "Space") {
    e.preventDefault();
    const pauseBtn = document.getElementById("pauseBtn");
    if (pauseBtn && !pauseBtn.disabled) {
      pauseBtn.click();
    }
  }
});

// Previne zoom do navegador ao usar Ctrl+Scroll
document.addEventListener(
  "wheel",
  (e) => {
    if (e.ctrlKey) {
      e.preventDefault(); // Impede zoom
    }
  },
  { passive: false }
);

// Mensagens de debug no console (instruções e status do jogo)
console.log("🧙‍♂️ A Fuga dos Gnomos de Jardim - Jogo carregado!");
console.log("Atalhos disponíveis:");
console.log("- Espaço: Pausar/Despausar");
console.log("- Ctrl+R: Reiniciar jogo");
console.log("- Ctrl+N: Novo jogo");
console.log("- WASD ou Setas: Mover gnomo");
