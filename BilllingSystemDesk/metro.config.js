const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Avoid OneDrive/npm temp folder watcher crashes on Windows
config.resolver.blockList = [
  ...(config.resolver.blockList ?? []),
  /node_modules[\\/]expo[\\/]node_modules[\\/]\.babel-preset-expo-.*/,
];

module.exports = config;
