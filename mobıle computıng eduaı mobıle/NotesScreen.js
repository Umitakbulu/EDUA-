import { useState, useEffect } from 'react';
import { View, FlatList, Text, Alert, StyleSheet } from 'react-native';
import NoteItem from './NoteItem';
import { getNotes, deleteNote } from './notesStorage';
import { colors } from './theme';

export default function NotesScreen({ refreshKey, onOpen }) {
  const [notes, setNotes] = useState([]);

  const load = async () => {
    setNotes(await getNotes());
  };

  useEffect(() => {
    load();
  }, [refreshKey]);

  const handleDelete = (id) => {
    Alert.alert('Silinsin mi?', 'Bu not silinecek.', [
      { text: 'Vazgeç' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: async () => {
          await deleteNote(id);
          load();
        },
      },
    ]);
  };

  return (
    <View style={styles.box}>
      <Text style={styles.heading}>Notlarım ({notes.length})</Text>
      <FlatList
        data={notes}
        keyExtractor={(n) => n.id}
        renderItem={({ item }) => (
          <NoteItem note={item} onOpen={onOpen} onDelete={handleDelete} />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={{ fontSize: 48 }}>📝</Text>
            <Text style={styles.emptyText}>Henüz not yok.</Text>
            <Text style={styles.emptySub}>"Yükle" sekmesinden ilk notunu ekle.</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flex: 1, padding: 16 },
  heading: { fontSize: 20, fontWeight: 'bold', color: colors.text, marginBottom: 12 },
  empty: { alignItems: 'center', marginTop: 60 },
  emptyText: { fontSize: 18, fontWeight: 'bold', color: colors.text, marginTop: 8 },
  emptySub: { color: colors.gray, marginTop: 4 },
});