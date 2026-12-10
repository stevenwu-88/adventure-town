/* 讓網站可以「加到主畫面」當 App 用。不快取資料，永遠拿最新的。 */
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
