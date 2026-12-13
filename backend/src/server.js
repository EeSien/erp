import { createApp } from './app.js';
import { createDatabase } from './db.js';

const port = Number(process.env.PORT || 3001);
const app = createApp(createDatabase(process.env.DATABASE_PATH || 'orders.db'));
app.listen(port, () => console.log(`Production Orders API listening on http://localhost:${port}`));
