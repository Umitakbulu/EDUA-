import { useState } from 'react';
import { SafeAreaView, View, Text, Pressable, StyleSheet } from 'react-native';
import NotesScreen from './NotesScreen';
import UploadScreen from './UploadScreen';
import DetailScreen from './DetailScreen';
import StatusScreen from './StatusScreen';
import { colors } from './theme';

const TABS = [
  { key: 'notes', label: 'Notlarım', icon: '📚' },
  { key: 'upload', label: 'Yükle', icon: '⬆️' },
  { key: 'status', label: 'Durum', icon: '📶' },
];

export default function App() {
  const [tab, setTab] = useState('notes');
  const [refreshKey, setRefreshKey] = useState(0);
  const [selected, setSelected] = useState(null);

  const openNote = (note) => {
    setSelected(note);
    setTab('detail');
  };

  const saved = () => {
    setRefreshKey((k) => k + 1);
    setTab('notes');
  };

  let screen;
  if (tab === 'notes') screen = <NotesScreen refreshKey={refreshKey} onOpen={openNote} />;
  else if (tab === 'upload') screen = <UploadScreen onSaved={saved} />;
  else if (tab === 'status') screen = <StatusScreen />;
  else screen = <DetailScreen note={selected} onBack={() => setTab('notes')} onUpdate={setSelected} />;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>UBİS Not Asistanı</Text>
        <Text style={styles.headerSub}>Ders notların tek yerde</Text>
      </View>

      <View style={{ flex: 1 }}>{screen}</View>

      <View style={styles.tabBar}>
        {TABS.map((t) => {
          const active = tab === t.key || (tab === 'detail' && t.key === 'notes');
          return (
            <Pressable key={t.key} style={styles.tab} onPress={() => setTab(t.key)}>
              <Text style={{ fontSize: 20 }}>{t.icon}</Text>
              <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
                {t.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: {
    backgroundColor: colors.primary,
    paddingTop: 40,
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  headerTitle: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
  headerSub: { color: '#C7D2FE', marginTop: 2 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingVertical: 8,
  },
  tab: { flex: 1, alignItems: 'center' },
  tabLabel: { fontSize: 12, color: colors.gray, marginTop: 2 },
  tabLabelActive: { color: colors.primary, fontWeight: 'bold' },
});