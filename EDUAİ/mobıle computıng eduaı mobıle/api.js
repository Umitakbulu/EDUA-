import Constants from 'expo-constants';

// Sunucu adresi.
// Boş bırakırsan Expo'nun bilgisayarın IP'sinden otomatik bulunur (aynı Wi-Fi'de çalışır).
// Tunnel modu veya emülatör kullanıyorsan elle yaz, örn: 'http://192.168.1.20:8000'
const MANUAL_URL = '';
const PORT = 8000;

export function getApiUrl() {
  if (MANUAL_URL) return MANUAL_URL.replace(/\/$/, '');
  const hostUri = Constants.expoConfig?.hostUri || Constants.expoGoConfig?.debuggerHost;
  if (hostUri) return `http://${hostUri.split(':')[0]}:${PORT}`;
  return `http://localhost:${PORT}`;
}

async function request(path, options = {}, timeoutMs = 60000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let res;
  try {
    res = await fetch(getApiUrl() + path, { ...options, signal: controller.signal });
  } catch (e) {
    if (e.name === 'AbortError') {
      throw new Error('Sunucu zamanında yanıt vermedi. Biraz sonra tekrar dene.');
    }
    throw new Error(
      'Sunucuya ulaşılamadı. Sunucu açık mı ve telefon bilgisayarla aynı Wi-Fi ağında mı?'
    );
  } finally {
    clearTimeout(timer);
  }

  let data = null;
  try {
    data = await res.json();
  } catch (e) {}

  if (!res.ok) {
    const detail = data && data.detail;
    throw new Error(typeof detail === 'string' ? detail : `Sunucu hatası (${res.status})`);
  }
  return data;
}

const EXT_BY_MIME = {
  'application/pdf': '.pdf',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': '.pptx',
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'text/plain': '.txt',
};

// Sunucu dosya türünü uzantıdan da kontrol eder; adda uzantı yoksa MIME türünden üretilir.
function nameWithExtension(file) {
  const name = file.name || 'not';
  if (/\.[A-Za-z0-9]+$/.test(name)) return name;
  return name + (EXT_BY_MIME[file.mimeType] || '');
}

// Sunucu çalışıyor mu? (true / false)
export async function checkHealth() {
  try {
    const data = await request('/saglik', {}, 5000);
    return data && data.durum === 'ok';
  } catch (e) {
    return false;
  }
}

// Dosyayı sunucuya gönderir, sayfa sayfa metni döndürür (OCR dahil).
export async function uploadFile(file) {
  const form = new FormData();
  form.append('dosya', {
    uri: file.uri,
    name: nameWithExtension(file),
    type: file.mimeType || 'application/octet-stream',
  });
  // Content-Type başlığını elle yazmıyoruz; fetch sınırı (boundary) kendisi ekler.
  return request('/yukle', { method: 'POST', body: form }, 180000);
}

// Hazır metni yapay zekaya özetletir. Küçük model yavaş olabilir, süre uzun tutuldu.
export async function summarizeText(metin) {
  return request(
    '/ozetle-metin',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ metin }),
    },
    300000
  );
}
