import { View, Text, Pressable, StyleSheet } from 'react-native';
import AppButton from './AppButton';
import { colors, shadow } from './theme';

export default function NoteItem({ note, onOpen, onDelete }) {
  return (
    <View style={styles.card}>
      <Pressable style={{ flex: 1 }} onPress={() => onOpen(note)}>
        <Text style={styles.title}>{note.title}</Text>
        {note.course ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{note.course}</Text>
          </View>
        ) : null}
        {note.fileName ? <Text style={styles.file}>📎 {note.fileName}</Text> : null}
        {note.summary ? <Text style={styles.file}>✨ Özeti var</Text> : null}
      </Pressable>
      <AppButton
        title="Sil"
        variant="danger"
        onPress={() => onDelete(note.id)}
        style={{ paddingVertical: 8 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    marginBottom: 12,
    backgroundColor: colors.card,
    borderRadius: 14,
    ...shadow,
  },
  title: { fontSize: 17, fontWeight: 'bold', color: colors.text },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
    marginTop: 6,
  },
  badgeText: { color: colors.primary, fontSize: 12, fontWeight: '600' },
  file: { color: colors.gray, marginTop: 6, fontSize: 13 },
});