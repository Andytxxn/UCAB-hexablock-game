// Bundles the Drizzle migrations (.sql) of drizzle/ with the app (https://orm.drizzle.team/docs/connect-expo-sqlite).
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
config.resolver.sourceExts.push('sql');

module.exports = config;
