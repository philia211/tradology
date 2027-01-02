package com.philia.tradingfromzero;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.provider.MediaStore;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.LinearLayout;

import java.io.File;
import java.net.URL;

/**
 * The shell. The app itself travels inside the APK: this is one full-screen WebView with no
 * chrome of any kind, no bar, no address, nothing above the page.
 *
 * Every file the page asks for is answered from the phone (see OfflineCache), so the app opens
 * and works with no connection and no site behind it. A newer build is pulled from the closed
 * channel in the background and applied the next time the app opens.
 */
public class MainActivity extends Activity {

    private WebView web;
    private LinearLayout notice;
    private OfflineCache cache;
    private static final int REQ_FILE = 4811;
    private static final int REQ_MEDIA = 4812;
    private ValueCallback<Uri[]> pendingFiles;
    private Uri cameraOut;

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        cache = new OfflineCache(new File(getFilesDir(), "site-cache"));
        try {
            cache.seed(this);
        } catch (Throwable ignored) {
        }

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(0xFF223A5E);

        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setUseWideViewPort(false);
        s.setLoadWithOverviewMode(false);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        // 31 Dec, hardening: the page needs none of these, and each one is a way in
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setAllowFileAccessFromFileURLs(false);
        s.setAllowUniversalAccessFromFileURLs(false);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        s.setSupportMultipleWindows(false);
        s.setSaveFormData(false);
        s.setGeolocationEnabled(false);
        if (Build.VERSION.SDK_INT >= 21) s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setUserAgentString(s.getUserAgentString().replace("; wv", ""));
        // release builds never expose a remote debugging socket
        try {
            if (Build.VERSION.SDK_INT >= 19) WebView.setWebContentsDebuggingEnabled(false);
        } catch (Throwable ignored) {
        }
        web.addJavascriptInterface(new Fullscreen(), "TZShell");
        web.setBackgroundColor(0xFF223A5E);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                try {
                    return cache.intercept(request);
                } catch (Throwable t) {
                    return null;
                }
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return handoff(request.getUrl().toString());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return handoff(url);
            }
        });

        root.addView(web, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        notice = new LinearLayout(this);
        notice.setOrientation(LinearLayout.VERTICAL);
        notice.setVisibility(View.GONE);
        root.addView(notice, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        setContentView(root);
        // the account photo: the page asks for a file, so the shell has to answer with the
        // phone's own chooser, and ask for the image permission first
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> cb, FileChooserParams params) {
                if (pendingFiles != null) {
                    pendingFiles.onReceiveValue(null);
                }
                pendingFiles = cb;
                askThenChoose();
                return true;
            }
        });

        web.loadUrl(UrlPolicy.HOME_URL);
        // 2 Jan (owner: content lives inside the app, updates arrive without a reinstall): the
        // closed channel is asked in the background; a newer bundle is applied on the next open
        try {
            new BundleUpdater(cache).check();
        } catch (Throwable ignored) {
        }

        // only ever shown when a newer shell exists, which is a code change and nothing else
        try {
            new Updater(this, notice).check();
        } catch (Throwable ignored) {
        }
    }

    /**
     * The page asks for full screen as TZShell.enterFullscreen() and leaves it as
     * TZShell.exitFullscreen(). This turns the display itself: the activity is asked for
     * landscape, so the status bar and the navigation bar turn with the picture, and both are
     * hidden for the duration. Leaving puts back the orientation the app had before and brings
     * the bars back. The activity handles orientation changes itself, so nothing reloads and
     * the page keeps its scroll and its state.
     */
    private final class Fullscreen {
        private int before = ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED;

        @JavascriptInterface
        public void enterFullscreen() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        int now = getRequestedOrientation();
                        if (now != ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE
                                && now != ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
                                && now != ActivityInfo.SCREEN_ORIENTATION_REVERSE_LANDSCAPE) {
                            before = now;
                        }
                        setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
                        bars(false);
                    } catch (Throwable ignored) {
                    }
                }
            });
        }

        @JavascriptInterface
        public void exitFullscreen() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        bars(true);
                        setRequestedOrientation(before);
                    } catch (Throwable ignored) {
                    }
                }
            });
        }
    }

    /** Hides the status and navigation bars for full screen, and puts them back after. */
    private void bars(boolean show) {
        try {
            View dv = getWindow().getDecorView();
            if (show) {
                dv.setSystemUiVisibility(View.SYSTEM_UI_FLAG_VISIBLE);
            } else {
                dv.setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                        | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
            }
        } catch (Throwable ignored) {
        }
    }

    /** Site links stay inside the app; anything else goes to the app that owns it. */
    private boolean handoff(String url) {
        if (url == null) return false;
        if (UrlPolicy.isSiteUrl(url)) return false;
        // javascript:, data:, file:, content:, blob:, intent:, market: never leave the app
        if (UrlPolicy.isBlockedScheme(url)) return true;
        try {
            if (UrlPolicy.isHandoffScheme(url) || UrlPolicy.isExternalHttp(url)) {
                startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
                return true;
            }
        } catch (Throwable ignored) {
        }
        return true;
    }

    @Override
    public void onBackPressed() {
        /* 2 Jan (owner: the phone's back closed the whole app while a screen was open): the page
           is asked first. It closes the top layer and answers "1"; otherwise a route back inside
           the app is taken; only with nothing open does the app itself close. */
        final WebView w = web;
        if (w == null) {
            super.onBackPressed();
            return;
        }
        try {
            w.evaluateJavascript(
                "(function(){try{return (window.__tzBackStep&&window.__tzBackStep())?'1':'0';}catch(e){return '0';}})()",
                new ValueCallback<String>() {
                    @Override public void onReceiveValue(String v) {
                        String s = v == null ? "" : v.replace("\"", "").trim();
                        if ("1".equals(s)) return;
                        if (w.canGoBack()) { w.goBack(); return; }
                        finish();
                    }
                });
        } catch (Throwable t) {
            if (w.canGoBack()) w.goBack(); else finish();
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        try {
            new BundleUpdater(cache).check();
        } catch (Throwable ignored) {
        }
    }

    @Override
    protected void onDestroy() {
        if (web != null) {
            try {
                web.destroy();
            } catch (Throwable ignored) {
            }
            web = null;
        }
        super.onDestroy();
    }

    private String[] mediaPerms() {
        if (Build.VERSION.SDK_INT >= 33) {
            return new String[] { "android.permission.READ_MEDIA_IMAGES" };
        }
        return new String[] { "android.permission.READ_EXTERNAL_STORAGE" };
    }

    private boolean mediaGranted() {
        String[] perms = mediaPerms();
        for (int i = 0; i < perms.length; i++) {
            if (checkSelfPermission(perms[i]) != PackageManager.PERMISSION_GRANTED) return false;
        }
        return true;
    }

    private void askThenChoose() {
        if (Build.VERSION.SDK_INT >= 23 && !mediaGranted()) {
            requestPermissions(mediaPerms(), REQ_MEDIA);
            return;
        }
        choose();
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] results) {
        super.onRequestPermissionsResult(code, perms, results);
        if (code == REQ_MEDIA) {
            // the system picker works whether he allowed it or not, so the choice opens either way
            choose();
        }
    }

    private Intent cameraIntent() {
        try {
            Intent take = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
            if (take.resolveActivity(getPackageManager()) == null) return null;
            File dir = new File(getCacheDir(), "shots");
            if (!dir.exists() && !dir.mkdirs()) return null;
            File out = new File(dir, "shot-" + System.currentTimeMillis() + ".jpg");
            cameraOut = Uri.parse("content://" + ShotProvider.AUTHORITY + "/" + out.getName());
            take.putExtra(MediaStore.EXTRA_OUTPUT, cameraOut);
            take.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
            return take;
        } catch (Exception e) {
            return null;
        }
    }

    private void choose() {
        Intent pick = new Intent(Intent.ACTION_GET_CONTENT);
        pick.addCategory(Intent.CATEGORY_OPENABLE);
        pick.setType("image/*");
        Intent chooser = Intent.createChooser(pick, "صورة الحساب");
        Intent cam = cameraIntent();
        if (cam != null) {
            chooser.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[] { cam });
        }
        try {
            startActivityForResult(chooser, REQ_FILE);
        } catch (Exception e) {
            cameraOut = null;
            if (pendingFiles != null) {
                pendingFiles.onReceiveValue(null);
                pendingFiles = null;
            }
        }
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        if (req != REQ_FILE) {
            super.onActivityResult(req, res, data);
            return;
        }
        Uri[] out = null;
        if (res == RESULT_OK) {
            if (data != null && data.getClipData() != null) {
                int n = data.getClipData().getItemCount();
                out = new Uri[n];
                for (int i = 0; i < n; i++) out[i] = data.getClipData().getItemAt(i).getUri();
            } else if (data != null && data.getData() != null) {
                out = new Uri[] { data.getData() };
            } else if (cameraOut != null) {
                out = new Uri[] { cameraOut };
            }
        }
        cameraOut = null;
        if (pendingFiles != null) {
            pendingFiles.onReceiveValue(out);
            pendingFiles = null;
        }
    }
}
