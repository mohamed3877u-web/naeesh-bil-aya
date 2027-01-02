package com.haly.quran;

import android.os.Build;
import android.os.Bundle;
import android.webkit.WebSettings;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(GallerySaverPlugin.class);
        registerPlugin(MediaNotifPlugin.class);
        super.onCreate(savedInstanceState);
        try {
            WebSettings s = this.bridge.getWebView().getSettings();
            // keep the app layout stable even when the phone's system font size is large
            s.setTextZoom(100);
            // no Android 12+ stretch overscroll: it made the bottom bar look like it moves up and down
            this.bridge.getWebView().setOverScrollMode(android.view.View.OVER_SCROLL_NEVER);
            // keep the app's own light design even when the phone is in dark mode
            if (Build.VERSION.SDK_INT >= 33) {
                s.setAlgorithmicDarkeningAllowed(false);
            } else if (Build.VERSION.SDK_INT >= 29) {
                s.setForceDark(WebSettings.FORCE_DARK_OFF);
            }
        } catch (Exception ignored) {}
    }
}
