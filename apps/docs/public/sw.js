// Offline mode was removed. This file replaces the old service worker so that
// browsers that installed it unregister it and delete its caches.
// The docs share the github.io origin with other projects, so only this
// project's caches (sb-docs-*) are deleted.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      // Take over open tabs first, so pages still controlled by the old worker
      // stop using its fetch handler (this worker has none: requests go to the network).
      await self.clients.claim();
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((key) => key.startsWith('sb-docs-')).map((key) => caches.delete(key)),
      );
      await self.registration.unregister();
    })(),
  );
});
