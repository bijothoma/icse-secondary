// The demo build (EXPO_PUBLIC_DEMO=1) is a separate app, so it installs next to the full one.
module.exports = ({ config }) => {
  if (process.env.EXPO_PUBLIC_DEMO !== '1') return config;
  return {
    ...config,
    name: 'ICSE Refresher Demo',
    ios: { ...config.ios, bundleIdentifier: config.ios.bundleIdentifier + '.demo' },
    android: { ...config.android, package: config.android.package + '.demo' }
  };
};
