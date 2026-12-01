import { buildServer } from '../apps/api/dist/server.js';

let readyAppPromise;

function getApp() {
  if (!readyAppPromise) {
    const app = buildServer();
    readyAppPromise = app.ready().then(() => app);
  }
  return readyAppPromise;
}

export default async function handler(req, res) {
  const app = await getApp();
  app.server.emit('request', req, res);
}
