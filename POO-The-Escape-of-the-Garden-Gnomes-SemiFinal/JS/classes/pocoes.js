export class Pocao {
  constructor(tipo) {
    this.tipo = tipo; // 'buf' ou 'debuf'
  }

  aplicarEfeito(gnomo, itens, linhaDeChegada, outrosGnomos) {
    // Lógica para aplicar o efeito da poção
    // Implementar teletransporte, congelamento, etc.
    // Isso será feito na fase de integração.
    console.warn("Pocao base: aplicarEfeito deve ser sobrescrito.");
  }
}

export class PocaoTeletransporte extends Pocao {
  constructor(tipo) {
    super(tipo);
  }

  aplicarEfeito(gnomo, itens, linhaDeChegada, outrosGnomos) {
    if (this.tipo === 'buf') {
      // Teletransporta o gnomo para perto de um dos itens da sua cor
      if (itens.length > 0) {
        // Encontra o item mais próximo (ou apenas o primeiro disponível)
        const itemAlvo = itens[0]; // Simplificado para pegar o primeiro item disponível
        gnomo.posicao = { x: itemAlvo.x, y: itemAlvo.y };
        console.log(`${gnomo.nome} foi teletransportado para perto de um item em (${itemAlvo.x}, ${itemAlvo.y})!`);
      } else {
        console.log(`${gnomo.nome} tentou teletransportar para item, mas não há itens disponíveis.`);
      }
    } else { // debuf
      // Teletransporta o gnomo para uma posição aleatória distante
      // Gera uma posição aleatória dentro do labirinto, mas longe da linha de chegada
      const newX = Math.floor(Math.random() * (gnomo.maze ? gnomo.maze.width / 2 : 25));
      const newY = Math.floor(Math.random() * (gnomo.maze ? gnomo.maze.height / 2 : 25));
      gnomo.posicao = { x: newX, y: newY }; // Exemplo: Teletransporta para a primeira metade do labirinto
      console.log(`${gnomo.nome} foi teletransportado para longe dos itens em (${newX}, ${newY})!`);
    }
  }
}

export class PocaoCongelamento extends Pocao {
  constructor(tipo) {
    super(tipo);
  }

  aplicarEfeito(gnomo, itens, linhaDeChegada, outrosGnomos) {
    const tempoCongelamento = 7000; // 7 segundos
    if (this.tipo === 'buf') {
      // Congela todos os outros gnomos por 7 segundos
      outrosGnomos.forEach(outroGnomo => {
        outroGnomo.congelar(tempoCongelamento);
        console.log(`${outroGnomo.nome} foi congelado por ${tempoCongelamento / 1000} segundos!`);
      });
    } else { // debuf
      // Congela o gnomo que pegou a poção por 7 segundos
      gnomo.congelar(tempoCongelamento);
      console.log(`${gnomo.nome} foi congelado por ${tempoCongelamento / 1000} segundos!`);
    }
  }
}