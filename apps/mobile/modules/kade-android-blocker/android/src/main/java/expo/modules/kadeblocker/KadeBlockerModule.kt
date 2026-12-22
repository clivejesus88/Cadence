package expo.modules.kadeblocker

import android.content.ComponentName
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.drawable.BitmapDrawable
import android.provider.Settings
import android.text.TextUtils
import android.util.Base64
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.ByteArrayOutputStream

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
      val context = appContext.reactContext ?: return@Function null
      KadeBlockerPreferences.setRules(context, rulesJson)
      null
    }

    Function("setFocusActive") { active: Boolean ->
      val context = appContext.reactContext ?: return@Function null
      KadeBlockerPreferences.setFocusActive(context, active)
      null
    }

    Function("acceptDisclosure") {
      val context = appContext.reactContext ?: return@Function null
      KadeBlockerPreferences.setConsented(context, true)
      null
    }

    Function("openSettings") {
      val activity = appContext.currentActivity
      val intent = Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS).apply {
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      }
      if (activity != null) activity.startActivity(intent) else appContext.reactContext?.startActivity(intent)
      null
    }

    Function("getInstalledApps") {
      val context = appContext.reactContext ?: return@Function emptyList<Map<String, String>>()
      val pm = context.packageManager
      val knownPackages = mapOf(
        "com.instagram.android" to "instagram",
        "com.zhiliaoapp.musically" to "tiktok",
        "com.ss.android.ugc.trill" to "tiktok",
        "com.google.android.youtube" to "youtube",
        "com.twitter.android" to "x",
        "com.reddit.frontpage" to "reddit",
        "com.google.android.apps.messaging" to "messages",
        "com.android.messaging" to "messages",
      )
      knownPackages.entries.mapNotNull { (packageName, id) ->
        try {
          val appInfo = pm.getApplicationInfo(packageName, 0)
          val drawable = pm.getApplicationIcon(appInfo)
          val bitmap = if (drawable is BitmapDrawable) drawable.bitmap else {
            Bitmap.createBitmap(96, 96, Bitmap.Config.ARGB_8888).also {
              val canvas = Canvas(it)
              drawable.setBounds(0, 0, canvas.width, canvas.height)
              drawable.draw(canvas)
            }
          }
          val scaled = Bitmap.createScaledBitmap(bitmap, 96, 96, true)
          val bytes = ByteArrayOutputStream()
          scaled.compress(Bitmap.CompressFormat.PNG, 100, bytes)
          mapOf(
            "id" to id,
            "packageName" to packageName,
            "name" to pm.getApplicationLabel(appInfo).toString(),
            "icon" to "data:image/png;base64," + Base64.encodeToString(bytes.toByteArray(), Base64.NO_WRAP),
          )
        } catch (_: Exception) {
          null
        }
      }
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
