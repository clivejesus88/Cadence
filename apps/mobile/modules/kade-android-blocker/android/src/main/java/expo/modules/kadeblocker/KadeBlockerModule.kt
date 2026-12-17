package expo.modules.kadeblocker

import android.content.ComponentName
import android.content.Intent
import android.provider.Settings
import io.github.expo.modules.v2.ExpoModule
import io.github.expo.modules.v2.JS
import io.github.expo.modules.v2.Module
import io.github.expo.modules.v2.react.androidContext
import io.github.expo.modules.v2.react.currentActivity

@ExpoModule("KadeBlocker")
class KadeBlockerModule : Module() {
  @JS
  fun getStatus(): Map<String, Boolean> {
    val preferences = androidContext.getSharedPreferences(PREFERENCES_NAME, 0)
    return mapOf(
      "available" to true,
      "accessibilityEnabled" to isAccessibilityServiceEnabled(),
      "consented" to preferences.getBoolean(KEY_CONSENTED, false)
    )
  }

  @JS
  fun setRules(rulesJson: String) {
    androidContext.getSharedPreferences(PREFERENCES_NAME, 0)
      .edit()
      .putString(KEY_RULES, rulesJson)
      .apply()
    KadeAccessibilityService.refreshActiveInstance()
  }

  @JS
  fun setFocusActive(active: Boolean) {
    androidContext.getSharedPreferences(PREFERENCES_NAME, 0)
      .edit()
      .putBoolean(KEY_FOCUS_ACTIVE, active)
      .putLong(
        KEY_FOCUS_UNTIL,
        if (active) System.currentTimeMillis() + MAX_FOCUS_DURATION_MS else 0L
      )
      .apply()
    KadeAccessibilityService.refreshActiveInstance()
  }

  @JS
  fun acceptDisclosure() {
    androidContext.getSharedPreferences(PREFERENCES_NAME, 0)
      .edit()
      .putBoolean(KEY_CONSENTED, true)
      .apply()
  }

  @JS
  fun openSettings() {
    val intent = Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)
      .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    (currentActivity ?: androidContext).startActivity(intent)
  }

  private fun isAccessibilityServiceEnabled(): Boolean {
    val expected = ComponentName(androidContext, KadeAccessibilityService::class.java)
    val enabledServices = Settings.Secure.getString(
      androidContext.contentResolver,
      Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES
    ) ?: return false

    return enabledServices.split(':')
      .any { ComponentName.unflattenFromString(it) == expected }
  }

  private companion object {
    const val PREFERENCES_NAME = "kade_android_blocker"
    const val KEY_CONSENTED = "consented"
    const val KEY_RULES = "rules"
    const val KEY_FOCUS_ACTIVE = "focus_active"
    const val KEY_FOCUS_UNTIL = "focus_until"
    const val MAX_FOCUS_DURATION_MS = 12 * 60 * 60 * 1000L
  }
}
