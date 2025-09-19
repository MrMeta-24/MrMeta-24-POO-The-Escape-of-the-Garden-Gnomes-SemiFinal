// Algoritmo A* para pathfinding no labirinto
export class Pathfinding {
  constructor(maze) {
    if (!maze || !maze.grid || !maze.width || !maze.height) {
      throw new Error("Pathfinding: Maze inválido ou não inicializado.");
    }
    this.maze = maze;
    this.width = maze.width;
    this.height = maze.height;
  }

  heuristic(a, b) {
    return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  }

  getNeighbors(pos) {
    const neighbors = [];
    const directions = [
      { x: 0, y: -1 },
      { x: 1, y: 0 },
      { x: 0, y: 1 },
      { x: -1, y: 0 },
    ];

    for (const dir of directions) {
      const newX = pos.x + dir.x;
      const newY = pos.y + dir.y;

      if (
        newX >= 0 &&
        newX < this.width &&
        newY >= 0 &&
        newY < this.height &&
        this.maze.grid[newY][newX] === " "
      ) {
        neighbors.push({ x: newX, y: newY });
      }
    }

    return neighbors;
  }

  findPath(start, goal) {
    if (
      !start ||
      !goal ||
      typeof start.x === "undefined" ||
      typeof start.y === "undefined" ||
      typeof goal.x === "undefined" ||
      typeof goal.y === "undefined"
    ) {
      console.warn("Pathfinding: Start ou Goal inválidos", start, goal);
      return [];
    }

    const openSet = [start];
    const closedSet = new Set();
    const cameFrom = new Map();
    const gScore = new Map();
    const fScore = new Map();

    const startKey = `${start.x},${start.y}`;
    gScore.set(startKey, 0);
    fScore.set(startKey, this.heuristic(start, goal));

    while (openSet.length > 0) {
      let current = openSet[0];
      let currentIndex = 0;

      for (let i = 1; i < openSet.length; i++) {
        const currentKey = `${openSet[i].x},${openSet[i].y}`;
        const bestKey = `${current.x},${current.y}`;
        if (
          (fScore.get(currentKey) || Infinity) <
          (fScore.get(bestKey) || Infinity)
        ) {
          current = openSet[i];
          currentIndex = i;
        }
      }

      openSet.splice(currentIndex, 1);
      const currentKey = `${current.x},${current.y}`;
      closedSet.add(currentKey);

      if (current.x === goal.x && current.y === goal.y) {
        return this.reconstructPath(cameFrom, current);
      }

      const neighbors = this.getNeighbors(current);
      for (const neighbor of neighbors) {
        const neighborKey = `${neighbor.x},${neighbor.y}`;
        if (closedSet.has(neighborKey)) continue;

        const tentativeGScore = (gScore.get(currentKey) || Infinity) + 1;

        if (
          !openSet.some(
            (node) => node.x === neighbor.x && node.y === neighbor.y
          )
        ) {
          openSet.push(neighbor);
        } else if (tentativeGScore >= (gScore.get(neighborKey) || Infinity)) {
          continue;
        }

        cameFrom.set(neighborKey, current);
        gScore.set(neighborKey, tentativeGScore);
        fScore.set(
          neighborKey,
          tentativeGScore + this.heuristic(neighbor, goal)
        );
      }
    }

    return [];
  }

  reconstructPath(cameFrom, current) {
    const path = [current];
    let currentKey = `${current.x},${current.y}`;
    while (cameFrom.has(currentKey)) {
      current = cameFrom.get(currentKey);
      path.unshift(current);
      currentKey = `${current.x},${current.y}`;
    }
    return path;
  }

  getNextMove(start, goal) {
    const path = this.findPath(start, goal);
    return path.length > 1 ? path[1] : start;
  }

  findNearestItem(start, items, color) {
    if (!items || items.length === 0) return null;

    const availableItems = items.filter(
      (item) => item.cor.toLowerCase() === color.toLowerCase() && !item.coletado
    );

    if (availableItems.length === 0) return null;

    let nearestItem = availableItems[0];
    let shortestDistance = this.heuristic(start, nearestItem.posicao);

    for (const item of availableItems) {
      const distance = this.heuristic(start, item.posicao);
      if (distance < shortestDistance) {
        shortestDistance = distance;
        nearestItem = item;
      }
    }

    return nearestItem;
  }

  getSmartMove(gnomo, items, linhaDeChegada) {
    if (!gnomo || !gnomo.posicao) return { x: 0, y: 0 };
    const start = gnomo.posicao;

    if (gnomo.itensColetados >= gnomo.itensNecessarios) {
      return this.getNextMove(start, linhaDeChegada);
    }

    const nearestItem = this.findNearestItem(start, items, gnomo.cor);
    if (nearestItem) return this.getNextMove(start, nearestItem.posicao);

    const neighbors = this.getNeighbors(start);
    return neighbors.length > 0
      ? neighbors[Math.floor(Math.random() * neighbors.length)]
      : start;
  }
}
