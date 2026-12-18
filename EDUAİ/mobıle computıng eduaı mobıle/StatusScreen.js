import { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import * as Battery from 'expo-battery';
import * as Network from 'expo-network';
import { checkHealth, getApiUrl } from './api';
import { colors, shadow } from './theme';

function Row({ icon, label, value }) {
  return (
    <View style={styles.row}>
      <Text style={styles.icon}>{icon}</Text>
      <View style={{ flex: 1 }}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{value}</Text>
      </View>
    </View>
  );
}

export default function StatusScreen() {
  const [online, setOnline] = useState(null);
  const [type, setType] = useState('');
  const [battery, setBattery] = useState(null);
  const [server, setServer] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const net = await Network.getNetworkStateAsync();
        setOnline(net.isConnected && net.isInternetReachable);
        setType(net.type);
      } catch (e) {
        setOnline(false);
      }
      try {
        const level = await Battery.getBatteryLevelAsync();
        setBattery(level);
      } catch (e) {}
    };
    load();
    checkHealth().then(setServer);
  }, []);

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Text style={styles.heading}>Cihaz Durumu</Text>
      <View style={styles.card}>
        <Row
          icon={online ? '🟢' : '🔴'}
          label="Bağlantı"
          value={online === null ? '...' : online ? 'Çevrimiçi' : 'Çevrimdışı'}
        />
        <Row icon="📡" label="Bağlantı türü" value={type || '-'} />
        <Row
          icon={server === null ? '⏳' : server ? '🟢' : '🔴'}
          label="Not sunucusu"
          value={
            server === null
              ? 'Kontrol ediliyor…'
              : (server ? 'Ulaşılabilir' : 'Ulaşılamıyor') + ' (' + getApiUrl() + ')'
          }
        />
        <Row
          icon="🔋"
          label="Pil"
          value={battery === null || battery < 0 ? '-' : Math.round(battery * 100) + '%'}
        />
      </View>
      <Text style={styles.note}>
        Notlar telefonun yerel deposunda tutulduğu için internet olmasa da açılır. Dosyadan okuma ve özetleme için sunucuya erişim gerekir.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { fontSize: 20, fontWeight: 'bold', color: colors.text, marginBottom: 12 },
  card: { backgroundColor: colors.card, borderRadius: 14, padding: 8, ...shadow },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  icon: { fontSize: 26, marginRight: 14 },
  label: { color: colors.gray, fontSize: 13 },
  value: { color: colors.text, fontSize: 17, fontWeight: '600' },
  note: { marginTop: 16, color: colors.gray, lineHeight: 20 },
});