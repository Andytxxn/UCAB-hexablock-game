// The Drizzle migrations in drizzle/ are .sql files imported as strings (https://orm.drizzle.team/docs/connect-expo-sqlite).
module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [['inline-import', { extensions: ['.sql'] }]],
  };
};
