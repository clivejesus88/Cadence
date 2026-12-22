package expo.modules.kadeblocker

import android.accessibilityservice.AccessibilityService
import android.view.accessibility.AccessibilityEvent
import org.json.JSONArray

class KadeAccessibilityService : AccessibilityService() {
  override fun onAccessibilityEvent(event: AccessibilityEvent?) {
    if (event == null ||
      !KadeBlockerPreferences.consented(this) ||
      !KadeBlockerPreferences.active(this)) return

    val packageName = event.packageName?.toString() ?: return
    if (packageName == this.packageName) return

    val packageAliases = mapOf(
      "instagram" to listOf("com.instagram.android"),
      "tiktok" to listOf("com.zhiliaoapp.musically", "com.ss.android.ugc.trill"),
      "youtube" to listOf("com.google.android.youtube"),
      "x" to listOf("com.twitter.android"),
      "reddit" to listOf("com.reddit.frontpage"),
      "messages" to listOf("com.google.android.apps.messaging", "com.android.messaging"),
    )

    val blocked = try {
      val rules = JSONArray(KadeBlockerPreferences.rules(this))
      (0 until rules.length()).any { index ->
        val rule = rules.optJSONObject(index) ?: return@any false
        rule.optBoolean("enabled", false) &&
          rule.optJSONArray("appIds")?.let { appIds ->
            (0 until appIds.length()).any { id ->
              val appId = appIds.optString(id)
              appId == packageName || packageAliases[appId]?.contains(packageName) == true
            }
          } == true
      }
    } catch (_: Exception) {
      false
    }

    if (blocked) performGlobalAction(GLOBAL_ACTION_HOME)
  }

  override fun onInterrupt() = Unit
}
