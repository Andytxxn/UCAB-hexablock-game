// Bundles the Drizzle migrations (.sql) of drizzle/ with the app (https://orm.drizzle.team/docs/connect-expo-sqlite).
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
config.resolver.sourceExts.push('sql');

// expo-sqlite on web runs SQLite as WebAssembly over SharedArrayBuffer, which needs the .wasm asset and a
// cross-origin isolated page (https://docs.expo.dev/versions/latest/sdk/sqlite/#web-setup). The headers only
// cover the development server: a deployed web build must send them from its host.
if (!config.resolver.assetExts.includes('wasm')) {
  config.resolver.assetExts.push('wasm');
}

// The sounds in assets/sounds/ are .ogg, which Metro does not bundle as an asset by default.
if (!config.resolver.assetExts.includes('ogg')) {
  config.resolver.assetExts.push('ogg');
}

const enhanceMiddleware = config.server.enhanceMiddleware;
config.server.enhanceMiddleware = (middleware, metroServer) => {
  const enhanced = enhanceMiddleware ? enhanceMiddleware(middleware, metroServer) : middleware;
  return (req, res, next) => {
    res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    return enhanced(req, res, next);
  };
};

module.exports = config;
