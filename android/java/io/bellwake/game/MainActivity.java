package io.bellwake.game;

import android.app.Activity;
import android.os.Bundle;
import android.graphics.Color;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebResourceResponse;
import java.io.InputStream;
import java.io.IOException;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public final class MainActivity extends Activity {
  private WebView game;
  private static final String HOST = "bellwake.invalid";
  private static final String ENTRY = "https://" + HOST + "/index.html";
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
    settings.setMediaPlaybackRequiresUserGesture(false);
    game.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
        final String path = request.getUrl().getPath();
        if (!HOST.equals(request.getUrl().getHost()) || path == null
            || !path.matches("/(?:[a-z0-9_-]+/)*[a-z0-9_-]+[.](?:html|js|webp|ogg)")) {
          return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", java.util.Collections.emptyMap(), null);
        }
        try {
          final InputStream file = getAssets().open(path.substring(1));
          final String mime = path.endsWith(".html") ? "text/html"
              : path.endsWith(".js") ? "application/javascript"
              : path.endsWith(".ogg") ? "audio/ogg" : "image/webp";
          return new WebResourceResponse(mime, path.endsWith(".html") || path.endsWith(".js") ? "UTF-8" : null, file);
        } catch (IOException ignored) {
          return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", java.util.Collections.emptyMap(), null);
        }
      }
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
