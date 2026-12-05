// pwa/worker.ts
var VERSION = "1";
self.addEventListener("install", (event) => {
  console.log("hello world from worker.js v" + VERSION);
  event.waitUntil(self.skipWaiting());
});
self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});
