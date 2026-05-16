import 'dotenv/config';
import './validateEnv';
import { app } from './app';
import prisma from './lib/prisma';

export { app };
export { default } from './lib/prisma';

const port = 3010;

const startServer = async (): Promise<void> => {
  try {
    await prisma.$connect();
  } catch (error) {
    console.error(
      'Failed to connect to the database. Verify DATABASE_URL and ensure PostgreSQL is running.',
    );
    if (error instanceof Error && error.message) {
      console.error(error.message);
    }
    process.exit(1);
  }

  app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
  });
};

if (require.main === module) {
  void startServer();
}
