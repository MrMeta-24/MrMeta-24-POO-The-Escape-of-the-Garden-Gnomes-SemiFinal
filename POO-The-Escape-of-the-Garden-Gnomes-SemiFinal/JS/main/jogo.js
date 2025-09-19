import { GnomoFactory } from "../classes/gnomoFactory.js";
import { PocaoTeletransporte, PocaoCongelamento } from "../classes/pocoes.js";
import { Pathfinding } from "../utils/pathfinding.js";
import { Maze } from "../utils/map.js";
// Importa as funções de melhoria
import {
  ajustarTamanhoLabirinto,
  melhorarFeedbackVisual,
  adicionarSonsEfeitos,
  adicionarIndicadores,
  melhorarBalanceamento,
  melhorarPerformance,
} from "../utils/melhorias.js";

class Jogo {
  constructor() {
    this.canvas = null;
    this.ctx = null;
    this.maze = null;
    this.pathfinding = null;
    this.gnomos = []; // Inclui inimigos
    this.jogador = null;
    this.itens = [];
    this.pocoes = [];
    this.linhaDeChegada = { x: 45, y: 45 }; // Posição padrão, será ajustada pela melhoria
    this.cellSize = 12; // Tamanho da célula, será ajustado pela melhoria
    this.gameRunning = false;
    this.gameWon = false;
    this.keys = {}; // Objeto para rastrear teclas pressionadas
    this.cores = {
      vermelho: "red",
      azul: "blue",
      verde: "green",
      amarelo: "yellow",
    };
    this.coresDisponiveis = ["vermelho", "azul", "verde", "amarelo"]; // Adiciona a cor do jogador se ela não estiver já na lista

    console.log("Jogo: Construtor iniciado.");
    this.initCanvas();
    this.bindEvents();
    console.log("Jogo: Canvas e eventos de teclado inicializados.");
  }

  initCanvas() {
    // VERIFIQUE: O ID 'gameCanvas' está correto no seu index.html?
    this.canvas = document.getElementById("gameCanvas");
    if (!this.canvas) {
      console.error(
        "Jogo: ERRO CRÍTICO: Elemento 'gameCanvas' não encontrado no DOM. Verifique seu index.html."
      ); // Lança um erro para parar a execução se o canvas não for encontrado
      throw new Error("Canvas element not found.");
    }
    this.ctx = this.canvas.getContext("2d");
    if (!this.ctx) {
      console.error(
        "Jogo: ERRO CRÍTICO: Não foi possível obter o contexto 2D do canvas."
      );
      throw new Error("Could not get 2D context from canvas.");
    }
    this.canvas.width = 600;
    this.canvas.height = 600;
    console.log("Jogo: Canvas e contexto 2D configurados com sucesso.");
  }

  bindEvents() {
    // Adiciona listeners para keydown e keyup no documento
    document.addEventListener("keydown", (e) => {
      this.keys[e.key] = true; // console.log("Jogo: KeyDown:", e.key, "Current keys:", this.keys); // Para depuração de teclado
    });

    document.addEventListener("keyup", (e) => {
      this.keys[e.key] = false; // console.log("Jogo: KeyUp:", e.key, "Current keys:", this.keys); // Para depuração de teclado
    });
    console.log("Jogo: Event listeners de teclado configurados.");
  }

  criarMaze() {
    // As dimensões do maze serão ajustadas pela função de melhoria
    // VERIFIQUE: A classe Maze está corretamente importada e exportada?
    this.maze = new Maze(50, 50); // Dimensões iniciais, serão sobrescritas pela melhoria
    this.maze.generate(); // VERIFIQUE: A classe Pathfinding está corretamente importada e exportada?
    this.pathfinding = new Pathfinding(this.maze);
    console.log("Jogo: Labirinto gerado e Pathfinding inicializado.");
  }

  iniciarJogo(tipoGnomo, nomeJogador, corChapeu) {
    console.log("Jogo: Iniciando jogo com dados do jogador:", {
      tipoGnomo,
      nomeJogador,
      corChapeu,
    });

    this.criarMaze(); // Gera o labirinto // Aplica as melhorias no jogo // VERIFIQUE: As funções de melhoria estão corretamente importadas de 'melhorias.js'?

    ajustarTamanhoLabirinto(this); // Ajusta tamanho do maze e cellSize
    melhorarFeedbackVisual(this); // Adiciona efeito de coleta
    adicionarSonsEfeitos(this); // Adiciona sons
    adicionarIndicadores(this); // Adiciona indicador de direção
    melhorarPerformance(this); // Limita FPS
    console.log("Jogo: Melhorias aplicadas."); // Criar jogador // VERIFIQUE: A classe GnomoFactory está corretamente importada e exportada?

    this.jogador = GnomoFactory.criarGnomo(
      tipoGnomo,
      nomeJogador,
      this.cores[corChapeu] || "gray" // garante cor válida
    );
    this.jogador.posicao = this.encontrarPosicaoLivre();
    this.jogador.cor = this.cores[corChapeu] || "gray";
    this.jogador.congelado = false;
    this.jogador.tempoCongelamento = 0;
    this.jogador.itensColetados = 0;
    this.jogador.itensNecessarios = 3; // Será ajustado pelo balanceamento // Adicionar método de congelamento ao jogador

    this.jogador.congelar = function (tempo) {
      this.congelado = true;
      this.tempoCongelamento = tempo;
      console.log(`${this.nome} foi congelado por ${tempo / 1000} segundos.`);
      setTimeout(() => {
        this.congelado = false;
        this.tempoCongelamento = 0;
        console.log(`${this.nome} descongelou.`);
      }, tempo);
    };
    console.log("Jogo: Jogador criado:", this.jogador);
    console.log("Cor do jogador: ", this.jogador.cor); // Criar gnomos inimigos
    console.log("Velocidade do jogador: ", this.jogador.velocidadeBase);

    this.gnomos = [];
    const tipos = ["Veloz", "Azarado", "Inteligente"];
    for (let i = 0; i < 3; i++) {
      const tipo = tipos[Math.floor(Math.random() * tipos.length)];
      let corInimigo;
      do {
        corInimigo =
          this.cores[
            this.coresDisponiveis[
              Math.floor(Math.random() * this.coresDisponiveis.length)
            ]
          ];
      } while (corInimigo === this.jogador.cor);

      const gnomo = GnomoFactory.criarGnomo(
        tipo,
        `Inimigo${i + 1}`,
        corInimigo
      );
      gnomo.posicao = this.encontrarPosicaoLivre(); // Posição inicial aleatória e livre
      gnomo.cor = corInimigo;
      gnomo.congelado = false;
      gnomo.tempoCongelamento = 0;
      gnomo.itensColetados = 0;
      gnomo.itensNecessarios = 3; // Será ajustado pelo balanceamento // Adicionar método de congelamento ao inimigo
      gnomo.congelar = function (tempo) {
        this.congelado = true;
        this.tempoCongelamento = tempo;
        console.log(`${this.nome} foi congelado por ${tempo / 1000} segundos!`);
        setTimeout(() => {
          this.congelado = false;
          this.tempoCongelamento = 0;
          console.log(`${this.nome} descongelou.`);
        }, tempo);
      };
      this.gnomos.push(gnomo);
      console.log(`Jogo: Inimigo ${i + 1} criado:`, gnomo);
    } // Criar itens espalhados pelo mapa

    this.criarItens();
    console.log("Jogo: Itens criados:", this.itens); // Criar poções
    this.criarPocoes();
    console.log("Jogo: Poções criadas:", this.pocoes); // Aplica o balanceamento após criar todos os gnomos

    melhorarBalanceamento(this);
    console.log("Jogo: Balanceamento aplicado.");

    this.gameRunning = true;
    this.gameWon = false;
    console.log("Jogo: Game loop iniciado.");
    this.gameLoop(); // Inicia o loop do jogo
  } // Encontra uma posição livre (caminho) no labirinto

  encontrarPosicaoLivre() {
    let x, y;
    let attempts = 0;
    const maxAttempts = 1000; // Limite de tentativas para evitar loop infinito

    do {
      // Gera coordenadas aleatórias dentro dos limites do labirinto, evitando as bordas (paredes)
      x = Math.floor(Math.random() * (this.maze.width - 2)) + 1;
      y = Math.floor(Math.random() * (this.maze.height - 2)) + 1;
      attempts++;
      if (attempts > maxAttempts) {
        console.warn(
          "Jogo: Não foi possível encontrar uma posição livre após muitas tentativas. Retornando posição padrão (1,1)."
        ); // Fallback: Retorna uma posição padrão se não encontrar uma livre
        return { x: 1, y: 1 };
      }
    } while (this.maze.grid[y][x] !== " "); // Continua enquanto a posição não for um caminho livre // console.log("Jogo: Posição livre encontrada:", { x, y }); // Descomente para depurar posições

    return { x, y };
  }

  criarItens() {
    this.itens = [];

    // garante que a cor do jogador também entra na lista de itens possíveis
    const corJogador = Object.keys(this.cores).find(
      (nome) => this.cores[nome] === this.jogador.cor
    );

    if (corJogador && !this.coresDisponiveis.includes(corJogador)) {
      this.coresDisponiveis.push(corJogador);
    }

    // loop para criar itens de cada cor
    for (let corNome of this.coresDisponiveis) {
      for (let i = 0; i < 3; i++) {
        const posicao = this.encontrarPosicaoLivre();
        this.itens.push({
          posicao: { x: posicao.x, y: posicao.y },
          cor: this.cores[corNome] || "gray",
          coletado: false,
        });
      }
    }
  }

  criarPocoes() {
    this.pocoes = []; // Criar 2 poções de teletransporte
    for (let i = 0; i < 2; i++) {
      const posicao = this.encontrarPosicaoLivre();
      const tipo = Math.random() < 0.5 ? "buf" : "debuf"; // 50% de chance de ser buf ou debuf // VERIFIQUE: A classe PocaoTeletransporte está corretamente importada e exportada?
      this.pocoes.push({
        x: posicao.x,
        y: posicao.y,
        tipo: "teletransporte",
        efeito: tipo,
        usado: false,
        pocao: new PocaoTeletransporte(tipo), // Instância da classe PocaoTeletransporte
      });
    } // Criar 2 poções de congelamento

    for (let i = 0; i < 2; i++) {
      const posicao = this.encontrarPosicaoLivre();
      const tipo = Math.random() < 0.5 ? "buf" : "debuf"; // 50% de chance de ser buf ou debuf // VERIFIQUE: A classe PocaoCongelamento está corretamente importada e exportada?
      this.pocoes.push({
        x: posicao.x,
        y: posicao.y,
        tipo: "congelamento",
        efeito: tipo,
        usado: false,
        pocao: new PocaoCongelamento(tipo), // Instância da classe PocaoCongelamento
      });
    }
  }

  moverJogador() {
    if (!this.jogador || this.jogador.congelado) return;

    let novaX = this.jogador.posicao.x;
    let novaY = this.jogador.posicao.y; // Verifica as teclas pressionadas

    if (this.keys["ArrowUp"] || this.keys["w"]) novaY--;
    if (this.keys["ArrowDown"] || this.keys["s"]) novaY++;
    if (this.keys["ArrowLeft"] || this.keys["a"]) novaX--;
    if (this.keys["ArrowRight"] || this.keys["d"]) novaX++; // Garante que a nova posição está dentro dos limites do labirinto // e que não é uma parede

    if (
      novaX >= 0 &&
      novaX < this.maze.width &&
      novaY >= 0 &&
      novaY < this.maze.height &&
      this.maze.grid[novaY][novaX] === " "
    ) {
      this.jogador.posicao.x = novaX;
      this.jogador.posicao.y = novaY;
    } // Verificar colisões com itens e poções

    this.verificarColisaoItens(this.jogador);
    this.verificarColisaoPocoes(this.jogador);
  }

  moverInimigos() {
    this.gnomos.forEach((gnomo) => {
      if (!gnomo || gnomo.congelado) return;

      // IA inteligente usando pathfinding A*
      const novaPosicao = this.pathfinding.getSmartMove(
        gnomo,
        this.itens,
        this.linhaDeChegada
      );

      const shouldMove = this.shouldGnomoMove(gnomo);

      if (
        novaPosicao &&
        shouldMove &&
        (novaPosicao.x !== gnomo.posicao.x ||
          novaPosicao.y !== gnomo.posicao.y) &&
        novaPosicao.x >= 0 &&
        novaPosicao.x < this.maze.width &&
        novaPosicao.y >= 0 &&
        novaPosicao.y < this.maze.height &&
        this.maze.grid[novaPosicao.y][novaPosicao.x] === " "
      ) {
        gnomo.posicao.x = novaPosicao.x;
        gnomo.posicao.y = novaPosicao.y;
      }
    });
  }

  shouldGnomoMove(gnomo) {
    // Gnomos Velozes se movem mais frequentemente
    if (gnomo.constructor.name === "GnomoVeloz") {
      return Math.random() < 0.9; // 90% de chance
    } // Gnomos Azarados se movem menos frequentemente
    if (gnomo.constructor.name === "GnomoAzarado") {
      return Math.random() < 0.6; // 60% de chance
    } // Gnomos Inteligentes se movem de forma equilibrada
    if (gnomo.constructor.name === "GnomoInteligente") {
      return Math.random() < 0.8; // 80% de chance
    } // Outros tipos de gnomo (padrão)
    return Math.random() < 0.75;
  }

  verificarColisaoItens(gnomo) {
    this.itens.forEach((item) => {
      // Verifica se o item não foi coletado e se o gnomo está na mesma posição
      if (
        !item.coletado &&
        item.posicao.x === gnomo.posicao.x &&
        item.posicao.y === gnomo.posicao.y
      ) {
        // Verifica se a cor do item corresponde à cor do gnomo
        if (item.cor === gnomo.cor) {
          item.coletado = true;
          gnomo.itensColetados++;
          console.log(
            `${gnomo.nome} coletou um item ${item.cor}. Total: ${gnomo.itensColetados}`
          );

          // Se for o jogador, atualiza a UI e toca som
          if (gnomo === this.jogador) {
            const itensColetadosEl = document.getElementById("itensColetados");
            if (itensColetadosEl) {
              itensColetadosEl.textContent = `${gnomo.itensColetados}/${gnomo.itensNecessarios}`;
            }
            if (this.tocarSomColeta) this.tocarSomColeta(); // Toca som de coleta (função de melhorias.js)
            if (this.mostrarEfeitoColeta) {
              this.mostrarEfeitoColeta(
                item.posicao.x,
                item.posicao.y,
                item.cor
              );
            }
          }
        }
      }
    });
  }

  verificarColisaoPocoes(gnomo) {
    this.pocoes.forEach((pocao) => {
      // Verifica se a poção não foi usada e se o gnomo está na mesma posição
      if (
        !pocao.usado &&
        pocao.x === gnomo.posicao.x &&
        pocao.y === gnomo.posicao.y
      ) {
        pocao.usado = true;
        console.log(
          `${gnomo.nome} pegou uma poção ${pocao.tipo} (${pocao.efeito}).`
        ); // Filtra outros gnomos para aplicar o efeito (exclui o gnomo que pegou a poção)
        let outrosGnomosParaEfeito = [];
        if (gnomo === this.jogador) {
          outrosGnomosParaEfeito = this.gnomos; // Se o jogador pegou, afeta todos os inimigos
        } else {
          // Se um inimigo pegou, afeta o jogador e os outros inimigos
          outrosGnomosParaEfeito.push(this.jogador);
          outrosGnomosParaEfeito = outrosGnomosParaEfeito.concat(
            this.gnomos.filter((g) => g !== gnomo)
          );
        } // Itens disponíveis da cor do gnomo que pegou a poção
        const itensDisponiveis = this.itens.filter(
          (item) => item.cor === gnomo.cor && !item.coletado
        ); // Aplica o efeito da poção
        pocao.pocao.aplicarEfeito(
          gnomo,
          itensDisponiveis,
          this.linhaDeChegada,
          outrosGnomosParaEfeito
        );
      }
    });
  }

  verificarVitoria() {
    // Verificar se o jogador ganhou
    if (
      this.jogador &&
      this.jogador.itensColetados >= this.jogador.itensNecessarios &&
      this.jogador.posicao.x >= this.linhaDeChegada.x &&
      this.jogador.posicao.y >= this.linhaDeChegada.y
    ) {
      this.gameWon = true;
      this.gameRunning = false;
      const statusEl = document.getElementById("status");
      if (statusEl) {
        statusEl.textContent = "Você venceu!";
        statusEl.style.color = "green";
      }
      if (this.tocarSomVitoria) this.tocarSomVitoria(); // Toca som de vitória (função de melhorias.js)
      console.log("Jogo: Jogador venceu!");
      return;
    } // Verificar se algum inimigo ganhou

    this.gnomos.forEach((gnomo) => {
      if (
        gnomo &&
        gnomo.itensColetados >= gnomo.itensNecessarios &&
        gnomo.posicao.x >= this.linhaDeChegada.x &&
        gnomo.posicao.y >= this.linhaDeChegada.y
      ) {
        this.gameWon = true;
        this.gameRunning = false;
        const statusEl = document.getElementById("status");
        if (statusEl) {
          statusEl.textContent = `${gnomo.nome} venceu!`;
          statusEl.style.color = "red";
        }
        console.log(`Jogo: ${gnomo.nome} venceu!`);
      }
    });
  }

  desenhar() {
    if (!this.ctx || !this.canvas) {
      console.error(
        "Jogo: Não é possível desenhar, canvas ou contexto não inicializados."
      );
      return;
    }
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height); // Desenhar maze

    if (this.maze && this.maze.grid) {
      for (let y = 0; y < this.maze.height; y++) {
        for (let x = 0; x < this.maze.width; x++) {
          this.ctx.fillStyle = this.maze.grid[y][x] === " " ? "white" : "black";
          this.ctx.fillRect(
            x * this.cellSize,
            y * this.cellSize,
            this.cellSize,
            this.cellSize
          );
        }
      }
    } else {
      console.warn("Jogo: Labirinto não está pronto para ser desenhado.");
    } // Desenhar linha de chegada

    this.ctx.fillStyle = "gold";
    this.ctx.fillRect(
      this.linhaDeChegada.x * this.cellSize,
      this.linhaDeChegada.y * this.cellSize,
      (this.maze.width - this.linhaDeChegada.x) * this.cellSize, // Largura até o final do maze
      (this.maze.height - this.linhaDeChegada.y) * this.cellSize // Altura até o final do maze
    ); // Desenhar itens

    this.itens.forEach((item) => {
      if (!item.coletado) {
        // só desenha itens não coletados
        this.ctx.fillStyle = item.cor;
        this.ctx.beginPath();
        this.ctx.arc(
          item.posicao.x * this.cellSize + this.cellSize / 2,
          item.posicao.y * this.cellSize + this.cellSize / 2,
          this.cellSize / 3,
          0,
          2 * Math.PI
        );
        this.ctx.fill();
      }
    });

    this.pocoes.forEach((pocao) => {
      if (!pocao.usado) {
        this.ctx.fillStyle =
          pocao.efeito === "buf" ? "lightgreen" : "lightcoral";
        this.ctx.fillRect(
          pocao.x * this.cellSize,
          pocao.y * this.cellSize,
          this.cellSize,
          this.cellSize
        );
      }
    }); // Desenhar jogador

    if (this.jogador && this.jogador.posicao) {
      this.ctx.fillStyle = this.jogador.congelado
        ? "lightblue"
        : this.jogador.cor;
      this.ctx.fillRect(
        this.jogador.posicao.x * this.cellSize,
        this.jogador.posicao.y * this.cellSize,
        this.cellSize, // Tamanho do gnomo ajustado para 1 célula
        this.cellSize
      );
    } else {
      console.warn(
        "Jogo: Jogador não está pronto para ser desenhado ou não tem posição."
      );
    } // Desenhar inimigos

    this.gnomos.forEach((gnomo) => {
      if (gnomo && gnomo.posicao) {
        this.ctx.fillStyle = gnomo.congelado ? "lightblue" : gnomo.cor;
        this.ctx.fillRect(
          gnomo.posicao.x * this.cellSize,
          gnomo.posicao.y * this.cellSize,
          this.cellSize, // Tamanho do gnomo ajustado para 1 célula
          this.cellSize
        );
      } else {
        console.warn(
          `Jogo: Inimigo ${
            gnomo ? gnomo.nome : "desconhecido"
          } não está pronto para ser desenhado ou não tem posição.`
        );
      }
    }); // Desenhar indicador de direção (se a função existir e estiver ativa)

    if (this.desenharIndicadorDirecao) {
      this.desenharIndicadorDirecao();
    }
  }

  gameLoop() {
    // console.log("Jogo: Game Loop: Executando..."); // Descomente para depurar o loop
    if (!this.gameRunning) {
      console.log("Jogo: Game Loop: Parado (gameRunning é false).");
      return;
    }

    this.moverJogador();
    this.moverInimigos();
    this.verificarVitoria();
    this.desenhar(); // Usa requestAnimationFrame para otimizar a renderização // O limite de FPS é controlado pela função melhorarPerformance em melhorias.js

    requestAnimationFrame(() => this.gameLoop());
  }
}

// VERIFIQUE: A classe Jogo é exportada como default
export default Jogo;
