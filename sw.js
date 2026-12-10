// 폰 타자 연습 — 서비스 워커
// 인터넷이 끊겨도 앱이 열리도록 파일을 폰에 저장해 둡니다.
// 앱을 고칠 때마다 아래 버전 숫자를 올려 주세요. (예: v1.0.2 → v1.0.3)
const CACHE = 'ptype-v1.0.2';
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// 앱 화면: 인터넷이 되면 최신 것을, 안 되면 저장해 둔 것을 보여 줍니다.
// 글꼴·아이콘 등 나머지: 저장해 둔 게 있으면 그걸 쓰고, 없으면 받아서 저장합니다.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put('./index.html', copy));
        return res;
      }).catch(() => caches.match('./index.html'))
    );
    return;
  }
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok || res.type === 'opaque') {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy));
      }
      return res;
    }))
  );
});
