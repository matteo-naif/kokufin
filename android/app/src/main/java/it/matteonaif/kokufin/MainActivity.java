package it.matteonaif.kokufin;

import android.content.Context;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void attachBaseContext(Context newBase) {
        NightModePlugin.restore(newBase);
        super.attachBaseContext(newBase);
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Plugin locali: vanno registrati prima di super.onCreate
        registerPlugin(SaveFilePlugin.class);
        registerPlugin(NightModePlugin.class);
        super.onCreate(savedInstanceState);
    }
}
