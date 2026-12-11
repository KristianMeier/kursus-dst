// npm run seed – replaces all data in Backend/data/app.db with demo data.
import { localToday } from '../game/dates.ts';
import { seedDemoData } from './admin.ts';
import { openDatabase } from './database.ts';

const db = openDatabase();
seedDemoData(db, localToday());
db.close();
console.log('Demo-data er indlæst: 4 vaner og 21 dages afkrydsninger.');
