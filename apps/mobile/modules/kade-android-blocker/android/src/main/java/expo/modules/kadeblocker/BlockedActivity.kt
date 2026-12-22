package expo.modules.kadeblocker

import android.app.Activity
import android.graphics.Color
import android.graphics.Typeface
import android.os.Bundle
import android.view.Gravity
import android.view.View
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView

class BlockedActivity : Activity() {
  private val encouragementQuotes = listOf(
    "Small steps, steady progress.",
    "Protect this moment. Your focus is worth it.",
    "You don't need to do everything—just the next thing.",
    "This distraction can wait. Your goals won't.",
    "Return gently, and begin again.",
  )

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)

    val root = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      gravity = Gravity.CENTER
      setPadding(dp(32), dp(48), dp(32), dp(48))
      setBackgroundColor(Color.parseColor("#0A0D10"))
    }

    val accent = View(this).apply {
      layoutParams = LinearLayout.LayoutParams(dp(56), dp(6)).apply {
        bottomMargin = dp(28)
      }
      setBackgroundColor(Color.parseColor("#FB923C"))
    }

    val title = TextView(this).apply {
      text = "App blocked"
      setTextColor(Color.WHITE)
      textSize = 30f
      typeface = Typeface.create("sans-serif-medium", Typeface.NORMAL)
      gravity = Gravity.CENTER
    }

    val message = TextView(this).apply {
      text = "You're in a focus session. This app is unavailable until you stop the session."
      setTextColor(Color.parseColor("#D4D4D8"))
      textSize = 16f
      gravity = Gravity.CENTER
      setLineSpacing(dp(4).toFloat(), 1f)
      layoutParams = LinearLayout.LayoutParams(
        LinearLayout.LayoutParams.MATCH_PARENT,
        LinearLayout.LayoutParams.WRAP_CONTENT,
      ).apply { topMargin = dp(16); bottomMargin = dp(24) }
    }

    val quote = TextView(this).apply {
      text = "“${encouragementQuotes.random()}”"
      setTextColor(Color.parseColor("#A1A1AA"))
      textSize = 15f
      typeface = Typeface.create("sans-serif-light", Typeface.ITALIC)
      gravity = Gravity.CENTER
      layoutParams = LinearLayout.LayoutParams(
        LinearLayout.LayoutParams.MATCH_PARENT,
        LinearLayout.LayoutParams.WRAP_CONTENT,
      ).apply { bottomMargin = dp(32) }
    }

    val returnButton = Button(this).apply {
      text = "Return to focus"
      setTextColor(Color.parseColor("#0A0D10"))
      textSize = 16f
      typeface = Typeface.create("sans-serif-medium", Typeface.NORMAL)
      setBackgroundColor(Color.parseColor("#FB923C"))
      setOnClickListener { returnToKade() }
    }

    root.addView(accent)
    root.addView(title)
    root.addView(message)
    root.addView(quote)
    root.addView(returnButton)
    setContentView(root)
  }

  override fun onBackPressed() {
    returnToKade()
  }

  private fun returnToKade() {
    val launchIntent = packageManager.getLaunchIntentForPackage(packageName)
      ?: return
    launchIntent.addFlags(
      android.content.Intent.FLAG_ACTIVITY_NEW_TASK or
        android.content.Intent.FLAG_ACTIVITY_CLEAR_TOP,
    )
    startActivity(launchIntent)
    finish()
  }

  private fun dp(value: Int): Int =
    (value * resources.displayMetrics.density).toInt()
}
