const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');
const { resolve } = require('metro-resolver');

const config = getDefaultConfig(__dirname);

const wsStub = path.resolve(__dirname, 'stubs/ws.js');
const realtimeStub = path.resolve(__dirname, 'stubs/realtime-js.js');
const eventsStub = path.resolve(__dirname, 'stubs/events.js');
const httpStub = path.resolve(__dirname, 'stubs/http.js');
const httpsStub = path.resolve(__dirname, 'stubs/https.js');
const netStub = path.resolve(__dirname, 'stubs/net.js');
const tlsStub = path.resolve(__dirname, 'stubs/tls.js');

const stubbedModules = {
  ws: wsStub,
  '@supabase/realtime-js': realtimeStub,
  events: eventsStub,
  http: httpStub,
  https: httpsStub,
  net: netStub,
  tls: tlsStub,
};

const resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'ws' || moduleName.startsWith('ws/')) {
    return { type: 'sourceFile', filePath: wsStub };
  }
  if (moduleName === '@supabase/realtime-js' || moduleName.startsWith('@supabase/realtime-js/')) {
    return { type: 'sourceFile', filePath: realtimeStub };
  }
  if (Object.prototype.hasOwnProperty.call(stubbedModules, moduleName)) {
    return { type: 'sourceFile', filePath: stubbedModules[moduleName] };
  }

  return resolve(context, moduleName, platform);
};

config.resolver = {
  ...config.resolver,
  unstable_enablePackageExports: true,
  sourceExts: [...config.resolver.sourceExts, 'mjs'],
  extraNodeModules: {
    ...(config.resolver.extraNodeModules || {}),
    ...stubbedModules,
  },
  mainFields: ['react-native', 'browser', 'module', 'main'],
  resolveRequest,
};

module.exports = config;
