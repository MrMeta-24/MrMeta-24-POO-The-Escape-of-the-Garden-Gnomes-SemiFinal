// Exporta a classe Maze para que ela possa ser usada em outros arquivos
export class Maze {
  // Construtor da classe recebe largura e altura do labirinto
  constructor(width, height) {
    this.width = width;      // Define a largura do labirinto
    this.height = height;    // Define a altura do labirinto
    this.grid = this.createGrid('X');       // Cria a grade do labirinto preenchida com 'X' (paredes)
    this.visited = this.createGrid(false);  // Cria uma grade paralela para marcar as células visitadas
  }

  // Função auxiliar que cria uma matriz (grade) preenchida com um valor inicial
  createGrid(fillValue = false) {
    let grid = [];
    for (let y = 0; y < this.height; y++) {
      grid.push([]); // Adiciona uma nova linha
      for (let x = 0; x < this.width; x++) {
        grid[y].push(fillValue); // Preenche cada célula da linha com o valor fornecido
      }
    }
    return grid; // Retorna a matriz criada
  }

  // Função principal que gera o labirinto usando algoritmo de busca em profundidade (DFS)
  // Começa por padrão na posição (1,1)
  generate(x = 1, y = 1) {
    // Define as quatro direções possíveis de movimento: baixo, direita, cima, esquerda
    const directions = [
      [0, 1],   // baixo
      [1, 0],   // direita
      [0, -1],  // cima
      [-1, 0],  // esquerda
    ];

    // Embaralha as direções aleatoriamente para gerar labirintos únicos
    directions.sort(() => Math.random() - 0.5);

    // Marca a célula atual como visitada
    this.visited[y][x] = true;

    // Define essa posição como caminho (espaço em branco)
    this.grid[y][x] = ' ';

    // Para cada direção, tenta avançar duas posições (para pular paredes)
    for (let i = 0; i < directions.length; i++) {
      const nx = x + directions[i][0] * 2; // Próxima posição x (duas células adiante)
      const ny = y + directions[i][1] * 2; // Próxima posição y

      // Verifica se a nova posição está dentro dos limites e ainda não foi visitada
      if (
        nx > 0 &&
        ny > 0 &&
        nx < this.width - 1 &&
        ny < this.height - 1 &&
        !this.visited[ny][nx]
      ) {
        // Remove a parede entre a célula atual e a próxima
        this.grid[ny][nx] = ' '; // Marca a nova posição como caminho
        this.grid[y + directions[i][1]][x + directions[i][0]] = ' '; // Remove parede intermediária

        // Chamada recursiva para continuar a geração a partir da nova posição
        this.generate(nx, ny);
      }
    }
  }
}
