const isValidDatabaseUrl = (url: string | undefined): url is string =>
  typeof url === 'string' &&
  url.length > 0 &&
  (url.startsWith('postgresql://') || url.startsWith('postgres://'));

const databaseUrl = process.env.DATABASE_URL;

if (!isValidDatabaseUrl(databaseUrl)) {
  console.error(
    'Invalid DATABASE_URL: must start with postgresql:// or postgres://',
  );
  process.exit(1);
}
