import dotenv from 'dotenv';
import { app } from './app';

dotenv.config();

export { app };
export { default } from './lib/prisma';

const port = 3010;

if (require.main === module) {
  app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
  });
}
