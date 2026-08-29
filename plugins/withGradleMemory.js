/**
 * withGradleMemory.js — Expo Config Plugin
 *
 * Configures JVM memory and Metaspace settings in android/gradle.properties.
 * This prevents `OutOfMemoryError: Metaspace` during release builds (lintVitalAnalyzeRelease)
 * when Kotlin & Android Lint analyze heavy native dependencies.
 *
 * This plugin runs on every `npx expo prebuild`, ensuring the configuration persists
 * even after running `npx expo prebuild --clean`.
 */

const { withGradleProperties } = require('@expo/config-plugins');

const withGradleMemory = (config) => {
  return withGradleProperties(config, (config) => {
    const properties = config.modResults;

    const setOrUpdateProperty = (key, value) => {
      const existing = properties.find(
        (item) => item.type === 'property' && item.key === key
      );
      if (existing) {
        existing.value = value;
      } else {
        properties.push({ type: 'property', key, value });
      }
    };

    // 1. Allocate 4GB heap and 1GB Metaspace for the Gradle daemon
    setOrUpdateProperty(
      'org.gradle.jvmargs',
      '-Xmx4096m -XX:MaxMetaspaceSize=1024m -XX:+HeapDumpOnOutOfMemoryError -Dfile.encoding=UTF-8'
    );

    // 2. Disable experimental K2 UAST in Lint to reduce memory footprint
    setOrUpdateProperty('android.lint.useK2Uast', 'false');

    // 3. Enable daemon and caching for faster builds
    setOrUpdateProperty('org.gradle.daemon', 'true');
    setOrUpdateProperty('org.gradle.caching', 'true');

    return config;
  });
};

module.exports = withGradleMemory;
