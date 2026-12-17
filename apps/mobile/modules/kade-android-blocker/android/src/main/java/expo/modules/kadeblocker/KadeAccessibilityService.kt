package expo.modules.kadeblocker

import android.accessibilityservice.AccessibilityService
import android.content.Context
import android.graphics.Color
import android.graphics.PixelFormat
import android.graphics.drawable.GradientDrawable
import android.provider.Telephony
import android.util.Log
import android.view.Gravity
import android.view.View
import android.view.WindowManager
import android.view.accessibility.AccessibilityEvent
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import org.json.JSONArray
import org.json.JSONException
import org.json.JSONObject
import java.util.Calendar

class KadeAccessibilityService : AccessibilityService() {
  private var overlay: View? = null
  private var foregroundPackage: String? = null

  override fun onServiceConnected() {
    super.onServiceConnected()
    activeInstance = this
  }

  override fun onAccessibilityEvent(event: AccessibilityEvent?) {
    if (event?.eventType != AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) return
    val packageName = event.packageName?.toString() ?: return
    foregroundPackage = packageName

    if (packageName == this.packageName || packageName !in blockedPackages()) {
      hideOverlay()
    } else {
      showOverlay()
    }
  }

  override fun onInterrupt() {
    hideOverlay()
  }

  override fun onDestroy() {
    hideOverlay()
    if (activeInstance === this) activeInstance = null
    super.onDestroy()
  }

  private fun blockedPackages(): Set<String> {
    val preferences = getSharedPreferences(PREFERENCES_NAME, Context.MODE_PRIVATE)
    if (!preferences.getBoolean(KEY_CONSENTED, false)) return emptySet()

    val focusActive = preferences.getBoolean(KEY_FOCUS_ACTIVE, false) &&
      System.currentTimeMillis() < preferences.getLong(KEY_FOCUS_UNTIL, 0L)
    val rulesJson = preferences.getString(KEY_RULES, "[]") ?: "[]"

    return try {
      val blocked = mutableSetOf<String>()
      val rules = JSONArray(rulesJson)
      val now = Calendar.getInstance()
      for (index in 0 until rules.length()) {
        val rule = rules.optJSONObject(index) ?: continue
        if (!rule.optBoolean("enabled", false)) continue
        val kind = rule.optString("kind")
        val applies = when (kind) {
          "app" -> focusActive
          "schedule" -> isScheduleActive(rule, now)
          else -> false
        }
        if (!applies) continue

        val appIds = rule.optJSONArray("appIds") ?: continue
        for (appIndex in 0 until appIds.length()) {
          packageFor(appIds.optString(appIndex))?.let(blocked::add)
        }
      }
      blocked
    } catch (error: JSONException) {
      Log.e(TAG, "Could not read local app-blocking rules; blocking is paused.", error)
      emptySet()
    }
  }

  private fun isScheduleActive(rule: JSONObject, now: Calendar): Boolean {
    val days = rule.optJSONArray("days") ?: return false
    val start = minuteOfDay(rule.optString("start")) ?: return false
    val end = minuteOfDay(rule.optString("end")) ?: return false
    if (start == end) return false

    val minuteNow = now.get(Calendar.HOUR_OF_DAY) * 60 + now.get(Calendar.MINUTE)
    val today = now.get(Calendar.DAY_OF_WEEK) - 1
    val previousDay = (today + 6) % 7

    val activeDay = when {
      start < end && minuteNow >= start && minuteNow < end -> today
      start > end && minuteNow >= start -> today
      start > end && minuteNow < end -> previousDay
      else -> return false
    }

    return (0 until days.length()).any { days.optInt(it, -1) == activeDay }
  }

  private fun minuteOfDay(value: String): Int? {
    val parts = value.split(':')
    if (parts.size != 2) return null
    val hour = parts[0].toIntOrNull() ?: return null
    val minute = parts[1].toIntOrNull() ?: return null
    if (hour !in 0..23 || minute !in 0..59) return null
    return hour * 60 + minute
  }

  private fun packageFor(appId: String): String? = when (appId) {
    "instagram" -> "com.instagram.android"
    "tiktok" -> "com.zhiliaoapp.musically"
    "youtube" -> "com.google.android.youtube"
    "x" -> "com.twitter.android"
    "reddit" -> "com.reddit.frontpage"
    "messages" -> Telephony.Sms.getDefaultSmsPackage(this)
    else -> null
  }

  private fun showOverlay() {
    if (overlay != null) return

    val content = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      gravity = Gravity.CENTER
      setPadding(dp(28), dp(28), dp(28), dp(28))
      background = GradientDrawable().apply {
        setColor(Color.rgb(10, 13, 16))
      }
    }
    content.addView(TextView(this).apply {
      text = "A moment to return"
      setTextColor(Color.rgb(251, 146, 60))
      textSize = 14f
      gravity = Gravity.CENTER
    })
    content.addView(TextView(this).apply {
      text = "This app is in your distraction plan."
      setTextColor(Color.rgb(245, 245, 244))
      textSize = 22f
      gravity = Gravity.CENTER
      setPadding(0, dp(18), 0, dp(24))
    })
    content.addView(Button(this).apply {
      text = "Leave this app"
      setOnClickListener {
        hideOverlay()
        performGlobalAction(GLOBAL_ACTION_HOME)
      }
    })

    val params = WindowManager.LayoutParams(
      WindowManager.LayoutParams.MATCH_PARENT,
      WindowManager.LayoutParams.MATCH_PARENT,
      WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
      WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
      PixelFormat.TRANSLUCENT
    ).apply {
      gravity = Gravity.TOP or Gravity.START
    }

    try {
      (getSystemService(WINDOW_SERVICE) as WindowManager).addView(content, params)
      overlay = content
    } catch (error: WindowManager.BadTokenException) {
      Log.e(TAG, "Could not show the focus overlay.", error)
    }
  }

  private fun hideOverlay() {
    val view = overlay ?: return
    overlay = null
    try {
      (getSystemService(WINDOW_SERVICE) as WindowManager).removeView(view)
    } catch (error: IllegalArgumentException) {
      Log.e(TAG, "The focus overlay was already removed.", error)
    }
  }

  private fun dp(value: Int): Int = (value * resources.displayMetrics.density).toInt()

  companion object {
    private const val TAG = "KadeAppBlocker"
    private const val PREFERENCES_NAME = "kade_android_blocker"
    private const val KEY_CONSENTED = "consented"
    private const val KEY_RULES = "rules"
    private const val KEY_FOCUS_ACTIVE = "focus_active"
    private const val KEY_FOCUS_UNTIL = "focus_until"
    @Volatile private var activeInstance: KadeAccessibilityService? = null

    fun refreshActiveInstance() {
      activeInstance?.refreshCurrentApp()
    }
  }

  private fun refreshCurrentApp() {
    val foreground = foregroundPackage ?: return
    if (foreground == packageName || foreground !in blockedPackages()) hideOverlay()
    else showOverlay()
  }
}
