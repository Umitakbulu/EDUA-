import { useState } from 'react';
import { View, Text, TextInput, Alert, ScrollView, StyleSheet } from 'react-native';
import AppButton from './AppButton';
import { addNote } from './notesStorage';
import { colors, shadow } from './theme';

export default function UploadScreen({ onSaved }) {
  const [title, setTitle] = useState('');
  const [course, setCourse] = useState('');
  const [text, setText] = useState('');
  const [fileName, setFileName] = useState('');

  const pickFile = async () => {
    Alert.alert('Dosya seçme şimdilik kapalı');
  };

  const save = async () => {
    if (!title.trim()) {
      Alert.alert('Başlık gerekli');
      return;
    }
    await addNote({ title, course, text, fileName, fileUri: '' });
    setTitle('');
    setCourse('');
    setText('');
    setFileName('');
    onSaved();
  };

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }}>
      <View style={styles.card}>
        <Text style={styles.heading}>Yeni Not Yükle</Text>

        <Text style={styles.label}>Başlık</Text>
        <TextInput
          style={styles.input}
          placeholder="Örn: GSM Mimarisi"
          value={title}
          onChangeText={setTitle}
        />

        <Text style={styles.label}>Ders</Text>
        <TextInput
          style={styles.input}
          placeholder="Örn: Mobile Computing"
          value={course}
          onChangeText={setCourse}
        />

        <Text style={styles.label}>Not metni</Text>
        <TextInput
          style={[styles.input, { height: 110, textAlignVertical: 'top' }]}
          placeholder="Notunu buraya yaz"
          value={text}
          onChangeText={setText}
          multiline
        />

        <Text style={styles.label}>Dosya adı (isteğe bağlı)</Text>
        <TextInput
          style={styles.input}
          placeholder="ornek.pdf"
          value={fileName}
          onChangeText={setFileName}
        />

        <AppButton title="📎 Dosya Seç" variant="ghost" onPress={pickFile} />
        <AppButton title="Kaydet" onPress={save} style={{ marginTop: 12 }} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: 14, padding: 16, ...shadow },
  heading: { fontSize: 20, fontWeight: 'bold', color: colors.text, marginBottom: 8 },
  label: { color: colors.gray, marginTop: 10, marginBottom: 4, fontSize: 13 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 10,
    backgroundColor: '#FAFAFA',
    marginBottom: 4,
  },
});