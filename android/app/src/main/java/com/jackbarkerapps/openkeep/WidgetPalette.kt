package com.jackbarkerapps.openkeep

import android.content.Context
import android.content.res.Configuration
import androidx.annotation.ColorRes
import androidx.annotation.DrawableRes
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.glance.ColorFilter
import androidx.glance.GlanceModifier
import androidx.glance.Image
import androidx.glance.ImageProvider
import androidx.glance.background
import androidx.glance.layout.Box
import androidx.glance.layout.Column
import androidx.glance.layout.ColumnScope
import androidx.glance.layout.ContentScale
import androidx.glance.layout.fillMaxWidth
import androidx.glance.layout.padding
import androidx.glance.unit.ColorProvider
import org.json.JSONException
import org.json.JSONObject
import androidx.glance.color.ColorProvider as DayNightColorProvider

/**
 * The widgets' colours for the Widget theme setting and its colour theme.
 *
 * In the default colours, on "system" every colour is handed over as a resource,
 * so Android itself switches between res/values and res/values-night. On "light"
 * or "dark" the same resources are read here from that set, and handed over as
 * plain colours.
 *
 * Any other colour theme comes from the app as JSON ([colors], written by
 * widgetColors in lib/color-themes.ts) with a light and a dark set. What it
 * doesn't have, such as the green tick, keeps its default colour.
 */
class WidgetPalette(context: Context, private val theme: String, colors: String = "") {

    private val forced: Context? = when (theme) {
        WidgetOptions.THEME_LIGHT -> context.withNightMode(Configuration.UI_MODE_NIGHT_NO)
        WidgetOptions.THEME_DARK -> context.withNightMode(Configuration.UI_MODE_NIGHT_YES)
        else -> null
    }

    private val custom: CustomColors? = CustomColors.parse(colors)

    fun color(@ColorRes id: Int): ColorProvider = customColor(id) ?: defaultColor(id)

    private fun defaultColor(@ColorRes id: Int): ColorProvider =
        if (forced == null) ColorProvider(id) else ColorProvider(Color(forced.getColor(id)))

    private fun customColor(@ColorRes id: Int): ColorProvider? {
        val key = CUSTOM_KEYS[id] ?: return null
        val alpha = if (id == R.color.widget_text_checked) CHECKED_ALPHA else 1f
        val light = custom?.light?.get(key)?.copy(alpha = alpha) ?: return null
        val dark = custom.dark[key]?.copy(alpha = alpha) ?: return null
        return when (theme) {
            WidgetOptions.THEME_LIGHT -> ColorProvider(light)
            WidgetOptions.THEME_DARK -> ColorProvider(dark)
            else -> DayNightColorProvider(day = light, night = dark)
        }
    }

    /** A note card, with its background, outline and padding. */
    @Composable
    fun Card(modifier: GlanceModifier, content: @Composable ColumnScope.() -> Unit) {
        if (custom == null) {
            val background = when (theme) {
                WidgetOptions.THEME_LIGHT -> R.drawable.widget_note_card_light
                WidgetOptions.THEME_DARK -> R.drawable.widget_note_card_dark
                else -> R.drawable.widget_note_card
            }
            Column(modifier.background(ImageProvider(background)).padding(CARD_PADDING), content = content)
            return
        }
        // A tint colours a whole drawable, so the outline is a shape of its own
        // showing 1dp around the card.
        Box(modifier.tintedBackground(R.drawable.widget_card_outline_shape, R.color.widget_card_stroke).padding(CARD_OUTLINE)) {
            Column(
                GlanceModifier.fillMaxWidth()
                    .tintedBackground(R.drawable.widget_card_shape, R.color.widget_card)
                    .padding(CARD_PADDING - CARD_OUTLINE),
                content = content
            )
        }
    }

    /** [modifier] with the + button's background. */
    fun fabBackground(modifier: GlanceModifier): GlanceModifier =
        if (custom != null) {
            modifier.tintedBackground(R.drawable.widget_fab, R.color.widget_fab)
        } else {
            modifier.background(
                ImageProvider(
                    when (theme) {
                        WidgetOptions.THEME_LIGHT -> R.drawable.widget_fab_light
                        WidgetOptions.THEME_DARK -> R.drawable.widget_fab_dark
                        else -> R.drawable.widget_fab
                    }
                )
            )
        }

    private fun GlanceModifier.tintedBackground(@DrawableRes shape: Int, @ColorRes colorId: Int): GlanceModifier =
        background(ImageProvider(shape), ContentScale.FillBounds, ColorFilter.tint(color(colorId)))

    /** A single-colour icon. [colorId] is the colour its drawable is drawn in. */
    @Composable
    fun Icon(@DrawableRes drawable: Int, @ColorRes colorId: Int, contentDescription: String?, modifier: GlanceModifier) {
        val drawnRight = forced == null && customColor(colorId) == null
        Image(
            provider = ImageProvider(drawable),
            contentDescription = contentDescription,
            modifier = modifier,
            colorFilter = if (drawnRight) null else ColorFilter.tint(color(colorId))
        )
    }

    private fun Context.withNightMode(nightMode: Int): Context {
        val configuration = Configuration(resources.configuration)
        configuration.uiMode = (configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK.inv()) or nightMode
        return createConfigurationContext(configuration)
    }

    private class CustomColors(val light: Map<String, Color>, val dark: Map<String, Color>) {
        companion object {
            /** Null for the default colours, and for anything unreadable. */
            fun parse(json: String): CustomColors? {
                if (json.isEmpty()) return null
                return try {
                    val modes = JSONObject(json)
                    CustomColors(readMode(modes.getJSONObject("light")), readMode(modes.getJSONObject("dark")))
                } catch (e: JSONException) {
                    null
                } catch (e: IllegalArgumentException) { // parseColor
                    null
                }
            }

            private fun readMode(mode: JSONObject): Map<String, Color> =
                mode.keys().asSequence().associateWith { Color(android.graphics.Color.parseColor(mode.getString(it))) }
        }
    }

    private companion object {
        val CARD_PADDING = 12.dp
        val CARD_OUTLINE = 1.dp

        /** As in widget_text_checked. */
        const val CHECKED_ALPHA = 0.7f

        /** The app's name (lib/color-themes.ts) for each colour a theme changes. */
        val CUSTOM_KEYS = mapOf(
            R.color.widget_background to "background",
            R.color.widget_heading to "text",
            R.color.widget_text_primary to "text",
            R.color.widget_text_list to "text",
            R.color.widget_text_checked to "text",
            R.color.widget_text_secondary to "textSecondary",
            R.color.widget_text_count to "textSecondary",
            R.color.widget_label to "textSecondary",
            R.color.widget_checkbox to "textSecondary",
            R.color.widget_icon to "icon",
            R.color.widget_divider to "outline",
            R.color.widget_card_stroke to "outline",
            R.color.widget_card to "card",
            R.color.widget_fab to "fab",
            R.color.widget_fab_icon to "fabIcon",
        )
    }
}
