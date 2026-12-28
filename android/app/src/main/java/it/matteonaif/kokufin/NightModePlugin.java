package it.matteonaif.kokufin;

import android.app.UiModeManager;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.res.Configuration;
import android.os.Build;
import androidx.appcompat.app.AppCompatDelegate;
import androidx.core.content.res.ResourcesCompat.ThemeCompat;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Tema dell'app per Android: da qui dipendono lo sfondo dietro le barre di sistema (windowBackground) e lo splash.
 * Da Android 12 la scelta la salva il sistema, che la usa già per lo splash. Prima la salva l'app
 * nelle SharedPreferences, e MainActivity la rimette a ogni avvio.
 */
@CapacitorPlugin(name = "NightMode")
public class NightModePlugin extends Plugin {

    private static final String PREFS = "night-mode";
    private static final String KEY = "mode";

    @PluginMethod
    public void set(PluginCall call) {
        String mode = call.getString("mode", "");
        if (!mode.equals("light") && !mode.equals("dark") && !mode.equals("system")) {
            call.reject("mode deve essere light, dark o system");
            return;
        }
        // Sul thread principale, e risposta solo dopo: chi chiama imposta poi lo stile delle barre
        getActivity().runOnUiThread(() -> {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                getContext().getSystemService(UiModeManager.class).setApplicationNightMode(systemMode(mode));
            } else {
                prefs(getContext()).edit().putString(KEY, mode).apply();
                AppCompatDelegate.setDefaultNightMode(appCompatMode(mode));
            }
            call.resolve();
        });
    }

    /**
     * Prima di Android 12, quando il tema cambia con l'app aperta, il tema dell'activity può restare quello di prima
     * e le view non vengono avvisate. La WebView ricava prefers-color-scheme da lì: senza questi due passi
     * "Sistema" non seguirebbe il telefono.
     */
    @Override
    protected void handleOnConfigurationChanged(Configuration newConfig) {
        super.handleOnConfigurationChanged(newConfig);
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) {
            ThemeCompat.rebase(getActivity().getTheme());
            getBridge().getWebView().dispatchConfigurationChanged(getActivity().getResources().getConfiguration());
        }
    }

    /** Prima di Android 12: rimette la scelta salvata, da chiamare prima che l'activity legga il suo tema. */
    static void restore(Context context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) {
            AppCompatDelegate.setDefaultNightMode(appCompatMode(prefs(context).getString(KEY, "system")));
        }
    }

    private static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    // MODE_NIGHT_AUTO toglie la scelta dell'app, che torna a seguire il telefono
    private static int systemMode(String mode) {
        if (mode.equals("dark")) return UiModeManager.MODE_NIGHT_YES;
        if (mode.equals("light")) return UiModeManager.MODE_NIGHT_NO;
        return UiModeManager.MODE_NIGHT_AUTO;
    }

    private static int appCompatMode(String mode) {
        if (mode.equals("dark")) return AppCompatDelegate.MODE_NIGHT_YES;
        if (mode.equals("light")) return AppCompatDelegate.MODE_NIGHT_NO;
        return AppCompatDelegate.MODE_NIGHT_FOLLOW_SYSTEM;
    }
}
