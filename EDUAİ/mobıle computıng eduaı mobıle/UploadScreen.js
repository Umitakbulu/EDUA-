import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Alert,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import AppButton from './AppButton';
import { addNote } from './notesStorage';
import { uploadFile } from './api';
import { colors, shadow } from './theme';

const FILE_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'image/*',
  'text/plain',
];

export default function UploadScreen({ onSaved }) {
  const [title, setTitle] = useState('');
  const [course, setCourse] = useState('');
  const [text, setText] = useState('');
  const [fileName, setFileName] = useState('');
  const [loading, setLoading] = useState(false);
  const [info, setInfo] = useState('');

  const pickFile = async () => {
    let picked;
    try {
      picked = await DocumentPicker.getDocumentAsync({
        type: FILE_TYPES,
        copyToCacheDirectory: true,
      });
    } catch (e) {
      Alert.alert('Dosya seçilemedi', String(e.message || e));
      return;
    }
    if (picked.canceled || !picked.assets || picked.assets.length === 0) return;
    const file = picked.assets[0];

    setLoading(true);
    setInfo('');
    try {
      const data = await uploadFile(file);
      const extracted = data.sayfalar
        .map((s) => s.metin)
        .filter(Boolean)
        .join('\n\n');
      const ocrCount = data.sayfalar.filter((s) => s.kaynak === 'ocr').length;

      setText(extracted);
      setFileName(data.dosya_adı || file.name);
      if (!title.trim()) setTitle((file.name || '').replace(/\.[^.]+$/, ''));
      setInfo(
        `${data.sayfa_sayısı} sayfa/slayt okundu` +
          (ocrCount ? ` (${ocrCount} tanesi OCR ile)` : '') +
          '. Metni kaydetmeden önce düzenleyebilirsin.'
      );
    } catch (e) {
      Alert.alert('Dosya işlenemedi', e.message);
    } finally {
      setLoading(false);
    }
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
    setInfo('');
    onSaved();
  };

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }}>
      <View style={styles.card}>
        <Text style={styles.heading}>Yeni Not Yükle</Text>

        <AppButton
          title={loading ? 'Okunuyor…' : '📎 Dosyadan Oku (PDF, PPTX, fotoğraf, TXT)'}
          variant="ghost"
          onPress={loading ? undefined : pickFile}
        />
        {loading ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator color={colors.primary} />
            <Text style={styles.loadingText}>Dosya sunucuda işleniyor, taranmış sayfalar biraz sürebilir.</Text>
          </View>
        ) : null}
        {info ? <Text style={styles.info}>{info}</Text> : null}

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
          style={[styles.input, { height: 160, textAlignVertical: 'top' }]}
          placeholder="Notunu yaz ya da bir dosyadan oku"
          value={text}
          onChangeText={setText}
          multiline
        />

        <Text style={styles.label}>Dosya adı</Text>
        <TextInput
          style={styles.input}
          placeholder="ornek.pdf"
          value={fileName}
          onChangeText={setFileName}
        />

        <AppButton title="Kaydet" onPress={save} style={{ marginTop: 12 }} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: 14, padding: 16, ...shadow },
  heading: { fontSize: 20, fontWeight: 'bold', color: colors.text, marginBottom: 12 },
  label: { color: colors.gray, marginTop: 10, marginBottom: 4, fontSize: 13 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 10,
    backgroundColor: '#FAFAFA',
    marginBottom: 4,
  },
  loadingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  loadingText: { marginLeft: 10, color: colors.gray, flex: 1 },
  info: { marginTop: 10, color: colors.success },
});
