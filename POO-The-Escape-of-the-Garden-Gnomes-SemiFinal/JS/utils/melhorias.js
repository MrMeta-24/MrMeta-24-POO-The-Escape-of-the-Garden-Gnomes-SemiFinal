// Importa as classes necessárias para as melhorias
import { Maze } from './map.js';
import { Pathfinding } from './pathfinding.js';

// 1. Ajustar tamanho do labirinto para melhor jogabilidade
export function ajustarTamanhoLabirinto(jogo) {
  // Reduzir o tamanho do labirinto para 50x50 para melhor performance e jogabilidade
  // O construtor do Maze já foi chamado em jogo.js, aqui apenas reconfiguramos
  jogo.maze = new Maze(50, 50);
  jogo.maze.generate();
  jogo.pathfinding = new Pathfinding(jogo.maze);
  
  // Ajustar linha de chegada para o final do labirinto 50x50
  jogo.linhaDeChegada = { x: 45, y: 45 }; // Exemplo: Começa em (45,45) e vai até o final
  
  // Ajustar tamanho das células para melhor visualização no canvas de 800x800
  // 800 / 50 = 16. Mas 12 é um bom tamanho para deixar margem.
  jogo.cellSize = 12; 
  console.log("Melhorias: Tamanho do labirinto e cellSize ajustados para 50x50 e 12px.");
}

// 2. Melhorar feedback visual
export function melhorarFeedbackVisual(jogo) {
  // Adicionar efeitos visuais quando itens são coletados
  jogo.mostrarEfeitoColeta = function(x, y, cor) {
    const ctx = this.ctx;
    if (!ctx) return; // Garante que o contexto existe
    ctx.save();
    
    // Efeito de brilho
    ctx.globalAlpha = 0.7;
    ctx.fillStyle = cor;
    ctx.beginPath();
    ctx.arc(
      x * this.cellSize + this.cellSize/2, 
      y * this.cellSize + this.cellSize/2, 
      this.cellSize * 2, 
      0, 
      2 * Math.PI
    );
    ctx.fill();
    
    ctx.restore();
    
    // Remover efeito após 500ms (redesenha o canvas)
    setTimeout(() => {
      this.desenhar(); // Chama o método desenhar do objeto jogo
    }, 500);
    console.log(`Melhorias: Efeito de coleta para item ${cor} em (${x},${y}).`);
  };
}

// 3. Adicionar sons e efeitos
export function adicionarSonsEfeitos(jogo) {
  // Criar contexto de áudio
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  
  // Som de coleta de item
  jogo.tocarSomColeta = function() {
    try {
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(1200, audioContext.currentTime + 0.1);
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.1);
      console.log("Melhorias: Som de coleta tocado.");
    } catch (e) {
      console.warn("Melhorias: Erro ao tocar som de coleta:", e);
    }
  };
  
  // Som de vitória
  jogo.tocarSomVitoria = function() {
    try {
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.setValueAtTime(523, audioContext.currentTime); // C5
      oscillator.frequency.setValueAtTime(659, audioContext.currentTime + 0.1); // E5
      oscillator.frequency.setValueAtTime(784, audioContext.currentTime + 0.2); // G5
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.3);
      console.log("Melhorias: Som de vitória tocado.");
    } catch (e) {
      console.warn("Melhorias: Erro ao tocar som de vitória:", e);
    }
  };
  console.log("Melhorias: Funções de som adicionadas.");
}

// 4. Melhorar balanceamento do jogo
export function melhorarBalanceamento(jogo) {
  // Ajustar número de itens necessários baseado no tamanho do labirinto
  // Garante que o jogador e os gnomos precisam coletar itens
  const itensNecessarios = Math.max(3, Math.floor(jogo.maze.width / 15)); // Mínimo de 3 itens
  
  if (jogo.jogador) {
    jogo.jogador.itensNecessarios = itensNecessarios;
  }
  jogo.gnomos.forEach(gnomo => {
    gnomo.itensNecessarios = itensNecessarios;
  });
  
  // Atualizar UI se o elemento existir
  const itensColetadosEl = document.getElementById('itensColetados');
  if (itensColetadosEl) {
    itensColetadosEl.textContent = `0/${itensNecessarios}`;
  }
  console.log(`Melhorias: Balanceamento ajustado. Itens necessários: ${itensNecessarios}.`);
}

// 5. Adicionar indicadores visuais
export function adicionarIndicadores(jogo) {
  // Indicador de direção para o item mais próximo
  jogo.desenharIndicadorDirecao = function() {
    if (!this.jogador || !this.ctx || !this.pathfinding) return;

    const itensDisponiveis = this.itens.filter(item => 
      item.cor === this.jogador.cor && !item.coletado
    );
    
    if (itensDisponiveis.length > 0) {
      const itemMaisProximo = this.pathfinding.findNearestItem(
        this.jogador.posicao, 
        this.itens, 
        this.jogador.cor
      );
      
      if (itemMaisProximo) {
        const dx = itemMaisProximo.x - this.jogador.posicao.x;
        const dy = itemMaisProximo.y - this.jogador.posicao.y;
        const angle = Math.atan2(dy, dx); // Calcula o ângulo em radianos
        
        const centerX = this.jogador.posicao.x * this.cellSize + this.cellSize/2;
        const centerY = this.jogador.posicao.y * this.cellSize + this.cellSize/2;
        
        this.ctx.save();
        this.ctx.strokeStyle = this.jogador.cor; // Cor do indicador é a cor do jogador
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([5, 5]); // Linha tracejada
        
        this.ctx.beginPath();
        this.ctx.moveTo(centerX, centerY);
        // Desenha uma linha curta na direção do item
        this.ctx.lineTo(
          centerX + Math.cos(angle) * this.cellSize * 2, // Multiplica por 2 para ser um pouco maior que a célula
          centerY + Math.sin(angle) * this.cellSize * 2
        );
        this.ctx.stroke();
        
        this.ctx.restore();
      }
    }
  };
  console.log("Melhorias: Indicador de direção adicionado.");
}

// 6. Melhorar performance
export function melhorarPerformance(jogo) {
  // Limitar FPS para melhor performance
  let lastTime = 0;
  const targetFPS = 30; // Alvo de 30 frames por segundo
  const frameTime = 1000 / targetFPS; // Tempo em ms por frame

  // Guarda a referência ao gameLoop original para não perdê-la
  const originalGameLoop = jogo.gameLoop.bind(jogo);
  
  jogo.gameLoop = function() {
    if (!this.gameRunning) return;
    
    const currentTime = performance.now();
    const deltaTime = currentTime - lastTime;
    
    if (deltaTime >= frameTime) {
      // Executa a lógica do jogo apenas se o tempo do frame passou
      originalGameLoop(); // Chama o gameLoop original
      lastTime = currentTime - (deltaTime % frameTime); // Ajusta lastTime para manter a precisão
    }
    
    // Continua chamando requestAnimationFrame para o próximo frame
    requestAnimationFrame(() => jogo.gameLoop());
  };
  console.log(`Melhorias: Performance otimizada para ${targetFPS} FPS.`);
}