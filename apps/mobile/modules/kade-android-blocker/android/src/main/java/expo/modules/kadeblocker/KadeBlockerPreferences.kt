package expo.modules.kadeblocker

import android.content.Context

object KadeBlockerPreferences {
  private const val NAME = "kade_blocker"
  private const val RULES = "rules"
  private const val ACTIVE = "active"
  private const val CONSENTED = "consented"

  fun rules(context: Context): String =
    context.getSharedPreferences(NAME, Context.MODE_PRIVATE).getString(RULES, "[]") ?: "[]"

  fun active(context: Context): Boolean =
    context.getSharedPreferences(NAME, Context.MODE_PRIVATE).getBoolean(ACTIVE, false)

  fun consented(context: Context): Boolean =
    context.getSharedPreferences(NAME, Context.MODE_PRIVATE).getBoolean(CONSENTED, false)

  fun setRules(context: Context, rules: String) =
    context.getSharedPreferences(NAME, Context.MODE_PRIVATE).edit().putString(RULES, rules).apply()

  fun setFocusActive(context: Context, active: Boolean) =
    context.getSharedPreferences(NAME, Context.MODE_PRIVATE).edit().putBoolean(ACTIVE, active).apply()

  fun setConsented(context: Context, consented: Boolean) =
    context.getSharedPreferences(NAME, Context.MODE_PRIVATE).edit().putBoolean(CONSENTED, consented).apply()
}
