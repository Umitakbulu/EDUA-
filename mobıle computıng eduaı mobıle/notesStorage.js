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

export async function deleteNote(id) {
  const notes = await getNotes();
  const filtered = notes.filter((n) => n.id !== id);
  await AsyncStorage.setItem(KEY, JSON.stringify(filtered));
}