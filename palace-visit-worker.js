// A force-reloaded document bypasses its controlling worker. No fetch handler
// is needed: the browser continues to serve every page and asset normally.
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
