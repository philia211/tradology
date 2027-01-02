package com.philia.tradingfromzero;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Locale;

/**
 * Pulls the next bundle from the closed channel and stages it. It never swaps the running
 * content: the staged copy is promoted by OfflineCache the next time the app opens, so a
 * download can never break the screen he is looking at.
 */
final class BundleUpdater {

    private static final int MAX_BUNDLE_BYTES = 64 * 1024 * 1024;
    private static final int MAX_ENTRIES = 600;

    private final OfflineCache cache;

    BundleUpdater(OfflineCache cache) {
        this.cache = cache;
    }

    void check() {
        new Thread(new Runnable() {
            @Override public void run() {
                try { run(); } catch (Throwable ignored) { }
            }
        }, "tz-bundle").start();
    }

    private void run() throws Exception {
        JSONObject o = new JSONObject(new String(get(Channel.BASE + "/bundle.json"), "UTF-8"));
        String build = o.optString("build", "").trim();
        String url = o.optString("url", "").trim();
        String sha = o.optString("sha256", "").trim().toLowerCase(Locale.ROOT);
        if (build.length() == 0 || url.length() == 0 || sha.length() == 0) return;
        if (!url.startsWith(Channel.BASE + "/")) return;
        if (build.equals(cache.activeBuild())) return;
        if (cache.stagedBuild().equals(build) && cache.stagedReady()) return;

        byte[] zip = get(url);
        if (zip.length == 0 || zip.length > MAX_BUNDLE_BYTES) return;
        if (!sha.equals(Bundle.sha256(zip))) return;

        File next = cache.stagingDir();
        Bundle.clear(next);
        if (!Bundle.unzip(zip, next)) { Bundle.clear(next); return; }
        if (!new File(next, "index.txt").isFile()) { Bundle.clear(next); return; }
        Bundle.write(new File(next, ".build"), build.getBytes("UTF-8"));
    }

    private static byte[] get(String url) throws Exception {
        HttpURLConnection c = null;
        try {
            c = (HttpURLConnection) new URL(url).openConnection();
            c.setConnectTimeout(8000);
            c.setReadTimeout(30000);
            c.setInstanceFollowRedirects(true);
            c.setUseCaches(false);
            c.setRequestProperty("User-Agent", "Tradology");
            c.setRequestProperty("Cache-Control", "no-store");
            c.setRequestProperty("Accept-Encoding", "identity");
            c.setRequestProperty("X-TZ-Key", Channel.KEY);
            if (c.getResponseCode() != 200) return new byte[0];
            InputStream in = c.getInputStream();
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buf = new byte[16384];
            int n;
            while ((n = in.read(buf)) > 0) {
                out.write(buf, 0, n);
                if (out.size() > MAX_BUNDLE_BYTES) break;
            }
            in.close();
            return out.toByteArray();
        } finally {
            if (c != null) c.disconnect();
        }
    }
}
