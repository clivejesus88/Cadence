/* eslint-env node */
/* eslint-disable @typescript-eslint/no-var-requires */
const path = require('node:path');
const fs = require('node:fs');
const {
  withAndroidManifest,
  withDangerousMod,
} = require('expo/config-plugins');

const serviceName = 'expo.modules.kadeblocker.KadeAccessibilityService';
const blockedActivityName = 'expo.modules.kadeblocker.BlockedActivity';

function withKadeAccessibilityService(config) {
  config = withAndroidManifest(config, (modConfig) => {
    const application = modConfig.modResults.manifest.application?.[0];
    if (!application) {
      throw new Error('Android manifest is missing its application element.');
    }

    application.service ??= [];
    if (!application.service.some((service) => service.$?.['android:name'] === serviceName)) {
      application.service.push({
        $: {
          'android:name': serviceName,
          'android:exported': 'false',
          'android:label': 'Kade focus blocker',
          'android:permission': 'android.permission.BIND_ACCESSIBILITY_SERVICE',
        },
        'intent-filter': [
          {
            action: [
              { $: { 'android:name': 'android.accessibilityservice.AccessibilityService' } },
            ],
          },
        ],
        'meta-data': [
          {
            $: {
              'android:name': 'android.accessibilityservice',
              'android:resource': '@xml/kade_accessibility_service',
            },
          },
        ],
      });
    }

    application.activity ??= [];
    if (!application.activity.some((activity) => activity.$?.['android:name'] === blockedActivityName)) {
      application.activity.push({
        $: {
          'android:name': blockedActivityName,
          'android:exported': 'false',
          'android:excludeFromRecents': 'true',
          'android:launchMode': 'singleTop',
          'android:theme': '@android:style/Theme.Material.NoActionBar',
        },
      });
    }

    return modConfig;
  });

  return withDangerousMod(config, [
    'android',
    (modConfig) => {
      const res = path.join(modConfig.modRequest.platformProjectRoot, 'app/src/main/res');
      const xmlDir = path.join(res, 'xml');
      const valuesDir = path.join(res, 'values');
      fs.mkdirSync(xmlDir, { recursive: true });
      fs.mkdirSync(valuesDir, { recursive: true });
      fs.writeFileSync(
        path.join(xmlDir, 'kade_accessibility_service.xml'),
        `<?xml version="1.0" encoding="utf-8"?>
<accessibility-service xmlns:android="http://schemas.android.com/apk/res/android"
    android:accessibilityEventTypes="typeWindowStateChanged"
    android:accessibilityFeedbackType="feedbackGeneric"
    android:notificationTimeout="200"
    android:canRetrieveWindowContent="false"
    android:accessibilityFlags="flagDefault"
    android:description="@string/kade_accessibility_service_description" />`,
      );
      fs.writeFileSync(
        path.join(valuesDir, 'kade_accessibility_service.xml'),
        `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="kade_accessibility_service_description">Enforces focus rules using only the package name of the foreground app. Kade does not read screen text, capture input, or transmit app usage.</string>
</resources>`,
      );
      return modConfig;
    },
  ]);
}

module.exports = withKadeAccessibilityService;
