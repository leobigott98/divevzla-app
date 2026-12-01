module.exports = ({ env }) => ({
  connection: env('DATABASE_URL')
    ? {
        client: 'postgres',
        connection: { connectionString: env('DATABASE_URL'), ssl: env.bool('DATABASE_SSL', true) },
      }
    : {
        client: 'sqlite',
        connection: { filename: '.tmp/data.db' },
        useNullAsDefault: true,
      },
});
