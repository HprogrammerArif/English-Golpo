import React, { useEffect, useMemo, useState } from "react";
import { View, Text, TouchableOpacity, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { ScreenHeader } from "@/components/ScreenHeader";
import { useAddGemsMutation } from "@/redux/api/gamificationApi";
import {
  Difficulty,
  Grid,
  SudokuPuzzle,
  REWARD_BY_DIFFICULTY,
  generatePuzzle,
  getConflictCells,
  isBoardComplete,
} from "@/lib/sudoku";

const DIFFICULTY_OPTIONS: {
  value: Difficulty;
  label: string;
  sublabel: string;
  color: string;
}[] = [
  { value: "EASY", label: "Easy", sublabel: "সহজ • নতুনদের জন্য", color: "#059669" },
  { value: "MEDIUM", label: "Medium", sublabel: "মাঝারি • একটু চ্যালেঞ্জিং", color: "#D97706" },
  { value: "HARD", label: "Hard", sublabel: "কঠিন • মাথা খাটাতে হবে", color: "#DC2626" },
];

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function SudokuGameScreen() {
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [generated, setGenerated] = useState<SudokuPuzzle | null>(null);
  const [selectedCell, setSelectedCell] = useState<{ r: number; c: number } | null>(null);
  const [board, setBoard] = useState<Grid | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [won, setWon] = useState(false);
  const [addGems] = useAddGemsMutation();
  const { width } = useWindowDimensions();

  const beginGame = (value: Difficulty) => {
    const puzzle = generatePuzzle(value);
    setDifficulty(value);
    setGenerated(puzzle);
    setBoard(puzzle.puzzle.map((row) => [...row]));
    setSelectedCell(null);
    setMistakes(0);
    setSeconds(0);
    setWon(false);
  };

  useEffect(() => {
    if (!difficulty || won) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [difficulty, won]);

  const conflicts = useMemo(() => (board ? getConflictCells(board) : new Set<string>()), [board]);

  useEffect(() => {
    if (!won || !difficulty) return;
    const amount = REWARD_BY_DIFFICULTY[difficulty];
    addGems(`SUDOKU_${difficulty}`)
      .unwrap()
      .then(() => {
        Toast.show({
          type: "success",
          text1: "Puzzle Solved! 🎉",
          text2: `You earned ${amount} Gems!`,
        });
      })
      .catch(() => {
        Toast.show({
          type: "success",
          text1: "Puzzle Solved! 🎉",
          text2: "Great job completing the puzzle!",
        });
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [won]);

  const handleCellPress = (r: number, c: number) => {
    if (!generated || won) return;
    if (generated.puzzle[r][c] !== 0) return; // given cells aren't editable
    setSelectedCell({ r, c });
  };

  const handleNumberPress = (value: number) => {
    if (!selectedCell || !board || won) return;
    const { r, c } = selectedCell;
    const wasEmpty = board[r][c] === 0;
    const next = board.map((row) => [...row]);
    next[r][c] = value;
    const nextConflicts = getConflictCells(next);

    if (value !== 0 && wasEmpty && nextConflicts.has(`${r},${c}`)) {
      setMistakes((m) => m + 1);
    }
    setBoard(next);
    if (isBoardComplete(next) && nextConflicts.size === 0) {
      setWon(true);
    }
  };

  const startDifficulty = (value: Difficulty) => beginGame(value);
  const newGame = () => difficulty && beginGame(difficulty);
  const changeDifficulty = () => {
    setDifficulty(null);
    setGenerated(null);
    setBoard(null);
  };

  const gridSize = Math.min(width - 32, 360);
  const cellSize = gridSize / 9;

  if (!difficulty || !board || !generated) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
        <ScreenHeader title="Sudoku" />
        <View style={{ padding: 20 }}>
          <Text style={{ fontSize: 20, fontWeight: "800", color: "#111827", marginBottom: 4 }}>
            🧩 Brain Puzzle Time
          </Text>
          <Text style={{ fontSize: 14, color: "#6B7280", marginBottom: 24 }}>
            একটি স্তর বেছে নিন এবং শুরু করুন
          </Text>
          {DIFFICULTY_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.value}
              activeOpacity={0.85}
              onPress={() => startDifficulty(opt.value)}
              style={{
                backgroundColor: "#fff",
                borderWidth: 1,
                borderColor: "#F3F4F6",
                borderRadius: 20,
                padding: 18,
                marginBottom: 14,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                shadowColor: "#000",
                shadowOpacity: 0.04,
                shadowRadius: 6,
                shadowOffset: { width: 0, height: 2 },
              }}
            >
              <View>
                <Text style={{ fontSize: 17, fontWeight: "800", color: opt.color }}>{opt.label}</Text>
                <Text style={{ fontSize: 12, color: "#9CA3AF", marginTop: 2 }}>{opt.sublabel}</Text>
              </View>
              <Text style={{ fontSize: 13, fontWeight: "700", color: opt.color }}>
                +{REWARD_BY_DIFFICULTY[opt.value]} 💎
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
      <ScreenHeader title={`Sudoku · ${difficulty[0]}${difficulty.slice(1).toLowerCase()}`} />

      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-around",
          paddingVertical: 14,
          paddingHorizontal: 20,
        }}
      >
        <View style={{ alignItems: "center" }}>
          <Text style={{ fontSize: 11, color: "#9CA3AF", fontWeight: "700" }}>TIME</Text>
          <Text style={{ fontSize: 16, fontWeight: "800", color: "#111827" }}>{formatTime(seconds)}</Text>
        </View>
        <View style={{ alignItems: "center" }}>
          <Text style={{ fontSize: 11, color: "#9CA3AF", fontWeight: "700" }}>MISTAKES</Text>
          <Text style={{ fontSize: 16, fontWeight: "800", color: "#111827" }}>{mistakes}</Text>
        </View>
        <View style={{ alignItems: "center" }}>
          <Text style={{ fontSize: 11, color: "#9CA3AF", fontWeight: "700" }}>REWARD</Text>
          <Text style={{ fontSize: 16, fontWeight: "800", color: "#111827" }}>
            {REWARD_BY_DIFFICULTY[difficulty]} 💎
          </Text>
        </View>
      </View>

      <View style={{ alignItems: "center" }}>
        <View
          style={{
            width: gridSize,
            height: gridSize,
            borderWidth: 2,
            borderColor: "#111827",
            borderRadius: 8,
            overflow: "hidden",
          }}
        >
          {board.map((row, r) => (
            <View key={r} style={{ flexDirection: "row" }}>
              {row.map((value, c) => {
                const isGiven = generated.puzzle[r][c] !== 0;
                const isSelected = selectedCell?.r === r && selectedCell?.c === c;
                const hasConflict = conflicts.has(`${r},${c}`);

                let backgroundColor = "#fff";
                if (isSelected) backgroundColor = "#DBEAFE";
                else if (hasConflict) backgroundColor = "#FEE2E2";
                else if (isGiven) backgroundColor = "#F9FAFB";

                return (
                  <TouchableOpacity
                    key={c}
                    activeOpacity={isGiven ? 1 : 0.6}
                    onPress={() => handleCellPress(r, c)}
                    style={{
                      width: cellSize,
                      height: cellSize,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor,
                      borderRightWidth: (c + 1) % 3 === 0 && c !== 8 ? 2 : 0.5,
                      borderBottomWidth: (r + 1) % 3 === 0 && r !== 8 ? 2 : 0.5,
                      borderColor: "#D1D5DB",
                    }}
                  >
                    {value !== 0 && (
                      <Text
                        style={{
                          fontSize: cellSize * 0.45,
                          fontWeight: isGiven ? "800" : "600",
                          color: hasConflict ? "#DC2626" : isGiven ? "#111827" : "#2563EB",
                        }}
                      >
                        {value}
                      </Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </View>
      </View>

      {won ? (
        <View style={{ alignItems: "center", marginTop: 28, paddingHorizontal: 20 }}>
          <Text style={{ fontSize: 22, fontWeight: "800", color: "#111827", marginBottom: 6 }}>
            🎉 Solved in {formatTime(seconds)}!
          </Text>
          <Text style={{ fontSize: 14, color: "#6B7280", marginBottom: 20 }}>
            আপনি {REWARD_BY_DIFFICULTY[difficulty]} জেমস অর্জন করেছেন
          </Text>
          <View style={{ flexDirection: "row", gap: 12 }}>
            <TouchableOpacity
              onPress={newGame}
              style={{ backgroundColor: "#2563EB", paddingHorizontal: 24, paddingVertical: 12, borderRadius: 14 }}
            >
              <Text style={{ color: "#fff", fontWeight: "700" }}>Play Again</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={changeDifficulty}
              style={{ backgroundColor: "#F3F4F6", paddingHorizontal: 24, paddingVertical: 12, borderRadius: 14 }}
            >
              <Text style={{ color: "#374151", fontWeight: "700" }}>Change Difficulty</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: 8,
              paddingHorizontal: 20,
              marginTop: 24,
            }}
          >
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
              <TouchableOpacity
                key={n}
                onPress={() => handleNumberPress(n)}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  backgroundColor: "#EFF6FF",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ fontSize: 17, fontWeight: "700", color: "#2563EB" }}>{n}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              onPress={() => handleNumberPress(0)}
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                backgroundColor: "#F3F4F6",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 15 }}>⌫</Text>
            </TouchableOpacity>
          </View>

          <View style={{ flexDirection: "row", justifyContent: "center", gap: 12, marginTop: 20 }}>
            <TouchableOpacity onPress={newGame}>
              <Text style={{ color: "#2563EB", fontWeight: "700", fontSize: 13 }}>New Puzzle</Text>
            </TouchableOpacity>
            <Text style={{ color: "#D1D5DB" }}>|</Text>
            <TouchableOpacity onPress={changeDifficulty}>
              <Text style={{ color: "#6B7280", fontWeight: "700", fontSize: 13 }}>Change Difficulty</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}
