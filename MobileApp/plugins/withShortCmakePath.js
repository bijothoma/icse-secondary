// Windows limits paths to 260 characters and react-native-gesture-handler's generated CMake object files exceed it
// under a long project path. This keeps the CMake build tree in a short folder (default C:/c, override with the
// ICSE_CMAKE_DIR environment variable) so the native build also works from Android Studio on Windows.
const { withAppBuildGradle } = require('expo/config-plugins');

module.exports = function withShortCmakePath(config) {
  return withAppBuildGradle(config, (cfg) => {
    const marker = 'buildStagingDirectory';
    if (!cfg.modResults.contents.includes(marker)) {
      cfg.modResults.contents = cfg.modResults.contents.replace(
        /^android \{/m,
        'android {\n' +
          '    if (System.getProperty("os.name").toLowerCase().contains("windows")) {\n' +
          '        externalNativeBuild {\n' +
          '            cmake {\n' +
          '                buildStagingDirectory System.getenv("ICSE_CMAKE_DIR") ?: "C:/c"\n' +
          '            }\n' +
          '        }\n' +
          '    }'
      );
    }
    return cfg;
  });
};
