import { useState } from 'react';
import { View, Text, TextInput, ScrollView, ActivityIndicator, StyleSheet } from 'react-native';
import AppButton from './AppButton';
import { summarizeText } from './api';
import { updateNote } from './notesStorage';
import { colors, shadow } from './theme';

function makeQuestion(text) {
  const sentences = text
    .split(/[.!?\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.split(' ').length > 4);
  if (sentences.length === 0) return null;

  const sentence = sentences[Math.floor(Math.random() * sentences.length)];
  const words = sentence.split(' ');
  let idx = 0;
  words.forEach((w, i) => {
    if (w.length > words[idx].length) idx = i;
  });
  const answer = words[idx].replace(/[.,;:()]/g, '');
  words[idx] = '_____';
  return { question: words.join(' '), answer };
}

export default function DetailScreen({ note, onBack, onUpdate }) {
  const [quiz, setQuiz] = useState(null);
  const [guess, setGuess] = useState('');
  const [result, setResult] = useState('');
  const [correct, setCorrect] = useState(null);
  const [summarizing, setSummarizing] = useState(false);
  const [summaryError, setSummaryError] = useState('');
  const [truncated, setTruncated] = useState(false);

  const startQuiz = () => {
    const q = makeQuestion(note.text || '');
    setQuiz(q || { question: 'Quiz için notta yeterli cümle yok.', answer: '' });
    setGuess('');
    setResult('');
    setCorrect(null);
  };

  const summarize = async () => {
    if (!(note.text || '').trim()) {
      setSummaryError('Özetlemek için notta metin olmalı.');
      return;
    }
    setSummarizing(true);
    setSummaryError('');
    try {
      const data = await summarizeText(note.text);
      await updateNote(note.id, { summary: data['özet'] });
      setTruncated(Boolean(data.kesildi));
      if (onUpdate) onUpdate({ ...note, summary: data['özet'] });
    } catch (e) {
      setSummaryError(e.message);
    } finally {
      setSummarizing(false);
    }
  };

  const check = () => {
    if (guess.trim().toLowerCase() === quiz.answer.toLowerCase()) {
      setResult('✅ Doğru!');
      setCorrect(true);
    } else {
      setResult('❌ Yanlış. Cevap: ' + quiz.answer);
      setCorrect(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }}>
      <AppButton title="← Geri" variant="ghost" onPress={onBack} style={{ alignSelf: 'flex-start' }} />

      <View style={[styles.card, { marginTop: 12 }]}>
        <Text style={styles.title}>{note.title}</Text>
        {note.course ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{note.course}</Text>
          </View>
        ) : null}
        {note.fileName ? <Text style={styles.file}>📎 {note.fileName}</Text> : null}
        <Text style={styles.body}>{note.text || '(Metin yok)'}</Text>
      </View>

      <AppButton
        title={note.summary ? '✨ Yeniden Özetle' : '✨ Özetle'}
        onPress={summarizing ? undefined : summarize}
        style={{ marginTop: 16 }}
      />
      {summarizing ? (
        <View style={styles.loadingRow}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.loadingText}>Yapay zeka özetliyor, uzun notlarda dakikalar sürebilir.</Text>
        </View>
      ) : null}
      {summaryError ? <Text style={styles.error}>{summaryError}</Text> : null}

      {note.summary ? (
        <View style={[styles.card, { marginTop: 16 }]}>
          <Text style={styles.sectionTitle}>Özet</Text>
          <Text style={styles.body}>{note.summary}</Text>
          {truncated ? (
            <Text style={styles.warn}>Not çok uzun olduğu için yalnızca ilk bölümleri özetlendi.</Text>
          ) : null}
        </View>
      ) : null}

      <AppButton title="🧠 Kendini Sına" variant="ghost" onPress={startQuiz} style={{ marginTop: 16 }} />

      {quiz ? (
        <View style={[styles.card, { marginTop: 16 }]}>
          <Text style={styles.question}>{quiz.question}</Text>
          {quiz.answer ? (
            <>
              <TextInput
                style={styles.input}
                placeholder="Boşluğu doldur"
                value={guess}
                onChangeText={setGuess}
              />
              <AppButton title="Kontrol Et" onPress={check} />
              {result ? (
                <Text
                  style={[
                    styles.result,
                    { color: correct ? colors.success : colors.danger },
                  ]}
                >
                  {result}
                </Text>
              ) : null}
            </>
          ) : null}
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: 14, padding: 16, ...shadow },
  title: { fontSize: 22, fontWeight: 'bold', color: colors.text },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
    marginTop: 8,
  },
  badgeText: { color: colors.primary, fontSize: 12, fontWeight: '600' },
  file: { color: colors.gray, marginTop: 8 },
  body: { marginTop: 14, fontSize: 16, lineHeight: 24, color: colors.text },
  question: { fontSize: 17, color: colors.text, marginBottom: 12, lineHeight: 24 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
    backgroundColor: '#FAFAFA',
  },
  result: { marginTop: 12, fontSize: 16, fontWeight: 'bold' },
  sectionTitle: { fontSize: 17, fontWeight: 'bold', color: colors.text },
  loadingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  loadingText: { marginLeft: 10, color: colors.gray, flex: 1 },
  error: { marginTop: 12, color: colors.danger, lineHeight: 20 },
  warn: { marginTop: 10, color: colors.gray, fontSize: 13 },
});