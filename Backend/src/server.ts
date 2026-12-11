import { createApp } from './app.ts';
import { openDatabase } from './db/database.ts';

const HOST = '127.0.0.1'; // only reachable from this computer, not from the network
const PORT = 3000;

const db = openDatabase();
const app = createApp(db);

app.listen(PORT, HOST, () => {
  console.log(`Backend kører på http://${HOST}:${PORT}`);
});
