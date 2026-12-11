package io.bellwake.game;

import android.app.Activity;
import android.os.Bundle;
import android.graphics.Color;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public final class MainActivity extends Activity {
  private WebView game;
  private static final String ENTRY = "file:///android_asset/index.html";
  @Override public void onCreate(Bundle state) {
    super.onCreate(state);
    game = new WebView(this);
    game.setBackgroundColor(Color.rgb(8,13,20));
    game.setOverScrollMode(View.OVER_SCROLL_NEVER);
    WebSettings settings = game.getSettings();
    settings.setJavaScriptEnabled(true);
    settings.setDomStorageEnabled(true);
    settings.setAllowContentAccess(false);
    settings.setAllowFileAccess(false);
    settings.setSupportZoom(false);
    settings.setTextZoom(100);
    game.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
        return !ENTRY.equals(request.getUrl().toString());
      }
    });
    setContentView(game);
    immersive();
    game.loadUrl(ENTRY);
  }
  private void immersive() {
    if (android.os.Build.VERSION.SDK_INT >= 30) {
      WindowInsetsController c = getWindow().getInsetsController();
      if (c != null) {
        c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        c.hide(WindowInsets.Type.systemBars());
      }
    } else {
      getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
        | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
        | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
        | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
    }
  }
  @Override public void onWindowFocusChanged(boolean focus) {
    super.onWindowFocusChanged(focus);
    if (focus) immersive();
  }
  @Override protected void onPause() {
    if (game != null) {
      game.evaluateJavascript("if (active && !paused && !won) pause()", null);
      game.onPause();
    }
    super.onPause();
  }
  @Override protected void onResume() {
    super.onResume();
    if (game != null) game.onResume();
  }
  @Override protected void onDestroy() {
    if (game != null) game.destroy();
    super.onDestroy();
  }
}
