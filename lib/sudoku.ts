export type Grid = number[][]; // 9x9, 0 = empty
export type Difficulty = "EASY" | "MEDIUM" | "HARD";

export interface SudokuPuzzle {
  puzzle: Grid;
  solution: Grid;
}

const CLUES_BY_DIFFICULTY: Record<Difficulty, number> = {
  EASY: 40,
  MEDIUM: 32,
  HARD: 26,
};

export const REWARD_BY_DIFFICULTY: Record<Difficulty, number> = {
  EASY: 5,
  MEDIUM: 10,
  HARD: 15,
};

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function isSafe(grid: Grid, row: number, col: number, num: number): boolean {
  for (let i = 0; i < 9; i++) {
    if (grid[row][i] === num || grid[i][col] === num) return false;
  }
  const boxRow = row - (row % 3);
  const boxCol = col - (col % 3);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      if (grid[boxRow + r][boxCol + c] === num) return false;
    }
  }
  return true;
}

function fillGrid(grid: Grid, pos: number): boolean {
  if (pos === 81) return true;
  const row = Math.floor(pos / 9);
  const col = pos % 9;

  for (const num of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])) {
    if (isSafe(grid, row, col, num)) {
      grid[row][col] = num;
      if (fillGrid(grid, pos + 1)) return true;
      grid[row][col] = 0;
    }
  }
  return false;
}

function generateFullGrid(): Grid {
  const grid: Grid = Array.from({ length: 9 }, () => Array(9).fill(0));
  fillGrid(grid, 0);
  return grid;
}

function makePuzzleFromSolution(solution: Grid, clueCount: number): Grid {
  const puzzle = solution.map((row) => [...row]);
  const positions = shuffle(
    Array.from({ length: 81 }, (_, i) => [Math.floor(i / 9), i % 9] as const)
  );
  let toRemove = 81 - clueCount;
  for (const [r, c] of positions) {
    if (toRemove <= 0) break;
    puzzle[r][c] = 0;
    toRemove--;
  }
  return puzzle;
}

export function generatePuzzle(difficulty: Difficulty): SudokuPuzzle {
  const solution = generateFullGrid();
  const puzzle = makePuzzleFromSolution(solution, CLUES_BY_DIFFICULTY[difficulty]);
  return { puzzle, solution };
}

/** Returns "row,col" keys of every filled cell that conflicts with another cell in its row/column/box. */
export function getConflictCells(board: Grid): Set<string> {
  const conflicts = new Set<string>();

  const markIfDuplicate = (cells: [number, number][]) => {
    const seen = new Map<number, [number, number]>();
    for (const [r, c] of cells) {
      const val = board[r][c];
      if (val === 0) continue;
      const prev = seen.get(val);
      if (prev) {
        conflicts.add(`${r},${c}`);
        conflicts.add(`${prev[0]},${prev[1]}`);
      } else {
        seen.set(val, [r, c]);
      }
    }
  };

  for (let i = 0; i < 9; i++) {
    markIfDuplicate(Array.from({ length: 9 }, (_, j) => [i, j] as [number, number]));
    markIfDuplicate(Array.from({ length: 9 }, (_, j) => [j, i] as [number, number]));
  }

  for (let boxRow = 0; boxRow < 9; boxRow += 3) {
    for (let boxCol = 0; boxCol < 9; boxCol += 3) {
      const cells: [number, number][] = [];
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          cells.push([boxRow + r, boxCol + c]);
        }
      }
      markIfDuplicate(cells);
    }
  }

  return conflicts;
}

export function isBoardComplete(board: Grid): boolean {
  return board.every((row) => row.every((v) => v !== 0));
}
