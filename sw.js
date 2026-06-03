const CACHE = 'wealthwise-v2';
const ASSETS = ['/', '/index.html', '/css/main.css', '/js/data.js', '/js/app.js', '/js/dashboard.js', '/js/budget.js', '/js/invest.js', '/js/stocks.js', '/js/goals.js', '/js/emergency.js', '/js/extras.js', '/js/settings.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS).catch(() => {}))));
self.addEventListener('fetch', e => e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).catch(() => caches.match('/index.html')))));
