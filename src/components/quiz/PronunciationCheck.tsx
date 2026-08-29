// src/components/quiz/PronunciationCheck.tsx
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSpeechToText } from '@/hooks/useSpeechToText';

interface PronunciationCheckProps {
  phrase: string;
  onSuccess: (score: number) => void;
  onSkip?: () => void;
}

export const PronunciationCheck: React.FC<PronunciationCheckProps> = ({
  phrase,
  onSuccess,
  onSkip,
}) => {
  const { isRecording, startRecording, stopRecording } = useSpeechToText();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [score, setScore] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleStartRecording = async () => {
    setScore(null);
    setFeedback(null);
    const success = await startRecording();
    if (!success) {
      Alert.alert('Microphone Error', 'Failed to acquire audio recording permissions.');
    }
  };

  const handleStopRecording = async () => {
    setIsAnalyzing(true);
    const uri = await stopRecording();
    if (uri) {
      await uploadAndEvaluate(uri);
    } else {
      setIsAnalyzing(false);
    }
  };

  const uploadAndEvaluate = async (_localUri: string) => {
    // Pronunciation scoring isn't implemented on the backend yet — don't
    // fabricate a random score, tell the user honestly instead.
    setIsAnalyzing(false);
    Alert.alert(
      'Coming Soon',
      'AI pronunciation scoring is still in development. Keep practicing — this will be graded soon!',
    );
    onSuccess(0);
  };

  return (
    <View className="bg-white border border-gray-100 p-6 rounded-3xl items-center shadow-sm w-full">
      <Text className="text-xs uppercase tracking-wider text-emerald-600 font-bold mb-2">Speak this phrase</Text>
      <Text className="text-2xl font-black text-gray-800 text-center mb-6 leading-tight">
        "{phrase}"
      </Text>

      {isAnalyzing ? (
        <View className="items-center justify-center h-24">
          <ActivityIndicator size="large" color="#10B981" />
          <Text className="text-xs text-gray-400 font-semibold mt-2.5">Analyzing speech accuracy...</Text>
        </View>
      ) : score !== null ? (
        <View className="items-center justify-center p-2 mb-4">
          <View className={`w-14 h-14 rounded-full items-center justify-center mb-2 ${score >= 75 ? 'bg-emerald-50' : 'bg-amber-50'}`}>
            <Text className={`text-lg font-black ${score >= 75 ? 'text-emerald-600' : 'text-amber-600'}`}>{score}%</Text>
          </View>
          <Text className="text-xs font-semibold text-gray-500 text-center px-4">{feedback}</Text>
        </View>
      ) : (
        <TouchableOpacity
          onPressIn={handleStartRecording}
          onPressOut={handleStopRecording}
          activeOpacity={0.9}
          className={`w-20 h-20 rounded-full items-center justify-center border-4 ${
            isRecording ? 'bg-red-500 border-red-200 shadow-lg shadow-red-200/50' : 'bg-emerald-500 border-emerald-100 shadow-lg shadow-emerald-500/20'
          }`}
        >
          <Ionicons name={isRecording ? 'mic' : 'mic-outline'} size={32} color="white" />
        </TouchableOpacity>
      )}

      {!isAnalyzing && score === null && (
        <Text className="text-xs text-gray-400 font-bold mt-4">
          {isRecording ? 'Release to check result' : 'Hold microphone button to speak'}
        </Text>
      )}

      {onSkip && score === null && !isAnalyzing && (
        <TouchableOpacity onPress={onSkip} className="mt-5">
          <Text className="text-xs text-gray-400 font-bold underline">Skip for now</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};
