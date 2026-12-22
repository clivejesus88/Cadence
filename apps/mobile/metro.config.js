/* eslint-env node */
/* eslint-disable @typescript-eslint/no-var-requires */
const path = require('node:path');
const { getDefaultConfig } = require('expo/metro-config');

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, '../..');
const config = getDefaultConfig(projectRoot);

config.watchFolders = [workspaceRoot];
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'expo/virtual/env') {
    return context.resolveRequest(
      context,
      require.resolve('expo/virtual/env'),
      platform,
    );
  }

  const sharedReactModule = moduleName.startsWith('react/')
    ? path.resolve(projectRoot, 'node_modules', moduleName)
    : moduleName === 'react'
      ? path.resolve(projectRoot, 'node_modules/react')
      : moduleName.startsWith('react-dom/')
        ? path.resolve(projectRoot, 'node_modules', moduleName)
        : moduleName === 'react-dom'
          ? path.resolve(projectRoot, 'node_modules/react-dom')
          : moduleName;

  return context.resolveRequest(context, sharedReactModule, platform);
};

module.exports = config;
