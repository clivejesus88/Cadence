package expo.modules.kadeblocker

import android.content.ComponentName
import android.content.Intent
import android.provider.Settings
import android.text.TextUtils
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class KadeBlockerModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("KadeBlocker")

    Function("getStatus") {
      val context = appContext.reactContext ?: return@Function mapOf(
        "available" to false,
        "accessibilityEnabled" to false,
        "consented" to false,
      )
      val enabled = isAccessibilityEnabled(context)
      mapOf(
        "available" to true,
        "accessibilityEnabled" to enabled,
        "consented" to KadeBlockerPreferences.consented(context),
      )
    }

    Function("setRules") { rulesJson: String ->
      val context = appContext.reactContext ?: return@Function
      KadeBlockerPreferences.setRules(context, rulesJson)
    }

    Function("setFocusActive") { active: Boolean ->
      val context = appContext.reactContext ?: return@Function
      KadeBlockerPreferences.setFocusActive(context, active)
    }

    Function("acceptDisclosure") {
      val context = appContext.reactContext ?: return@Function
      KadeBlockerPreferences.setConsented(context, true)
    }

    Function("openSettings") {
      val activity = appContext.currentActivity
      val intent = Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS).apply {
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      }
      if (activity != null) activity.startActivity(intent) else appContext.reactContext?.startActivity(intent)
    }
  }

  private fun isAccessibilityEnabled(context: android.content.Context): Boolean {
    val enabled = Settings.Secure.getString(
      context.contentResolver,
      Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES,
    ) ?: return false
    val expected = ComponentName(context, KadeAccessibilityService::class.java).flattenToString()
    val colonSplitter = TextUtils.SimpleStringSplitter(':')
    colonSplitter.setString(enabled)
    while (colonSplitter.hasNext()) {
      val component = colonSplitter.next()
      if (component.equals(expected, ignoreCase = true) ||
        component.equals(expected.substringAfter('/'), ignoreCase = true)) return true
    }
    return false
  }
}
