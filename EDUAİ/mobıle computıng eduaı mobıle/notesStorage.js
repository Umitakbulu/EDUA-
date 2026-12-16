import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'notes';

export async function getNotes() {
  const raw = await AsyncStorage.getItem(KEY);
  return raw ? JSON.parse(raw) : [];
}

export async function addNote(note) {
  const notes = await getNotes();
  notes.push({ id: Date.now().toString(), ...note });
  await AsyncStorage.setItem(KEY, JSON.stringify(notes));
}

// Var olan notun bazı alanlarını günceller (örn. { summary: '...' }).
export async function updateNote(id, patch) {
  const notes = await getNotes();
  const updated = notes.map((n) => (n.id === id ? { ...n, ...patch } : n));
  await AsyncStorage.setItem(KEY, JSON.stringify(updated));
}

export async function deleteNote(id) {
  const notes = await getNotes();
  const filtered = notes.filter((n) => n.id !== id);
  await AsyncStorage.setItem(KEY, JSON.stringify(filtered));
}
