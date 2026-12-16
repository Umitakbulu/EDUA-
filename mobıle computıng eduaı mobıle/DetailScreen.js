import { useState } from 'react';
import { View, Text, Button, TextInput, ScrollView, StyleSheet } from 'react-native';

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

export default function DetailScreen({ note, onBack }) {
  const [quiz, setQuiz] = useState(null);
  const [guess, setGuess] = useState('');
  const [result, setResult] = useState('');

  const startQuiz = () => {
    const q = makeQuestion(note.text || '');
    setQuiz(q || { question: 'Quiz için notta yeterli cümle yok.', answer: '' });
    setGuess('');
    setResult('');
  };

  const check = () => {
    if (guess.trim().toLowerCase() === quiz.answer.toLowerCase()) {
      setResult('✅ Doğru!');
    } else {
      setResult('❌ Yanlış. Cevap: ' + quiz.answer);
    }
  };

  return (
    <ScrollView style={{ padding: 16 }}>
      <Button title="← Geri" onPress={onBack} />
      <Text style={styles.title}>{note.title}</Text>
      <Text style={styles.course}>{note.course}</Text>
      {note.fileName ? <Text>📎 {note.fileName}</Text> : null}
      <Text style={styles.body}>{note.text || '(Metin yok)'}</Text>

      <Button title="Kendini Sına" onPress={startQuiz} />

      {quiz ? (
        <View style={{ marginTop: 16 }}>
          <Text style={styles.question}>{quiz.question}</Text>
          {quiz.answer ? (
            <>
              <TextInput
                style={styles.input}
                placeholder="Boşluğu doldur"
                value={guess}
                onChangeText={setGuess}
              />
              <Button title="Kontrol Et" onPress={check} />
              <Text style={{ marginTop: 8, fontSize: 16 }}>{result}</Text>
            </>
          ) : null}
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: 'bold', marginTop: 12 },
  course: { color: 'gray', marginBottom: 8 },
  body: { marginVertical: 12, fontSize: 16 },
  question: { fontSize: 16, marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: '#999',
    borderRadius: 6,
    padding: 8,
    marginBottom: 10,
  },
});
