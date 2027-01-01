package com.philia.tradingfromzero;

import android.content.Context;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Locale;

/**
 * The app carries its own copy of the site, and the live deploy is an update layered on top.
 *
 * base/  the build this APK shipped with. Written once, never touched again. The app always
 *        opens from here, with or without a connection.
 * live/  the newest build fetched from Cloudflare. It wins when it is there.
 *
 * If a deploy is broken, the page fails to render, live/ is thrown away and the app reloads
 * from base/. A bad deploy can therefore never leave him with a dead app.
 */
final class OfflineCache {

    private final File base;
    private final File live;

    OfflineCache(File root) {
        this.base = new File(root, "base");
        this.live = new File(root, "live");
        if (!base.exists()) base.mkdirs();
        if (!live.exists()) live.mkdirs();
        dropLegacyLayout(root);
        // 31 Dec: a fetched copy left over from an earlier launch is never served stale; the
        // network is asked first on every load and the APK's own build is the offline floor
        clear(live);
    }

    /** Files used to sit at the top of the folder; they are re-seeded into base/ instead. */
    private static void dropLegacyLayout(File root) {
        File[] files = root.listFiles();
        if (files == null) return;
        for (File f : files) {
            if (!f.isFile()) continue;
            String name = f.getName();
            if (name.endsWith(".body") || name.endsWith(".meta") || name.equals(".seeded")) {
                f.delete();
            }
        }
    }

    /**
     * Puts the build this APK shipped with into base/, so the very first launch opens
     * instantly and works with no connection.
     */
    void seed(Context context) {
        File marker = new File(base, ".seeded");
        if (marker.isFile()) return;
        try {
            java.io.BufferedReader reader = new java.io.BufferedReader(
                    new java.io.InputStreamReader(context.getAssets().open("seed/index.txt"), "UTF-8"));
            String line;
            while ((line = reader.readLine()) != null) {
                if (line.trim().length() == 0) continue;
                String[] parts = line.split("\t");
                if (parts.length < 2) continue;
                String key = parts[0];
                String type = parts[1];
                File body = new File(base, key + ".body");
                if (body.exists() && body.length() > 0) continue;
                byte[] data = readAll(context.getAssets().open("seed/" + key + ".body"));
                write(body, data);
                write(new File(base, key + ".meta"), type.getBytes("UTF-8"));
            }
            reader.close();
            write(marker, "1".getBytes("UTF-8"));
        } catch (Exception ignored) {
        }
    }

    private static void clear(File dir) {
        File[] files = dir.listFiles();
        if (files == null) return;
        for (File f : files) {
            try { f.delete(); } catch (Throwable ignored) { }
        }
    }

    /** Throws the fetched build away so the next load comes from the copy inside the APK. */
    boolean discardLive() {
        File[] files = live.listFiles();
        if (files == null || files.length == 0) return false;
        boolean had = false;
        for (File f : files) {
            if (f.getName().endsWith(".body")) had = true;
            f.delete();
        }
        return had;
    }

    WebResourceResponse intercept(WebResourceRequest request) {
        if (request == null || request.getUrl() == null) return null;
        String url = request.getUrl().toString();
        if (!"GET".equalsIgnoreCase(request.getMethod())) return null;
        if (!UrlPolicy.isSiteUrl(url)) return null;

        String name = CacheKey.fileName(url);
        File liveBody = new File(live, name + ".body");
        File liveMeta = new File(live, name + ".meta");
        File baseBody = new File(base, name + ".body");
        File baseMeta = new File(base, name + ".meta");

        HttpURLConnection conn = null;
        try {
            /* 1 Jan (owner: every change must reach the phone with no reinstall): the live page is
               always fetched fresh. no-store on the request and a unique parameter on the URL, so
               neither the WebView cache nor any proxy can answer with an older page. The cache key
               stays the plain URL, so the bundled copy is still there for a real offline start. */
            String fetchUrl = url + (url.indexOf('?') >= 0 ? "&" : "?") + "_=" + System.currentTimeMillis();
            conn = (HttpURLConnection) new URL(fetchUrl).openConnection();
            conn.setConnectTimeout(8000);
            conn.setReadTimeout(15000);
            conn.setInstanceFollowRedirects(true);
            conn.setRequestProperty("Accept-Encoding", "identity");
            conn.setRequestProperty("Cache-Control", "no-cache, no-store, max-age=0");
            conn.setRequestProperty("Pragma", "no-cache");
            conn.setUseCaches(false);
            int code = conn.getResponseCode();
            if (code >= 200 && code < 300) {
                java.io.InputStream stream = conn.getInputStream();
                String encoding = conn.getContentEncoding();
                if (encoding != null) {
                    String e = encoding.toLowerCase(Locale.ROOT);
                    if (e.contains("gzip")) stream = new java.util.zip.GZIPInputStream(stream);
                    else if (e.contains("deflate")) stream = new java.util.zip.InflaterInputStream(stream);
                }
                byte[] data = readAll(stream);
                String type = conn.getContentType();
                write(liveBody, data);
                write(liveMeta, (type == null ? "" : type).getBytes("UTF-8"));
                return response(type, url, data);
            }
            if (code == 304 || code >= 500) return firstPresent(liveBody, liveMeta, baseBody, baseMeta, url);
            return null;
        } catch (Exception e) {
            return firstPresent(liveBody, liveMeta, baseBody, baseMeta, url);
        } finally {
            if (conn != null) conn.disconnect();
        }
    }

    private WebResourceResponse firstPresent(File liveBody, File liveMeta,
                                             File baseBody, File baseMeta, String url) {
        WebResourceResponse r = cached(liveBody, liveMeta, url);
        if (r != null) return r;
        return cached(baseBody, baseMeta, url);
    }

    private WebResourceResponse cached(File bodyFile, File metaFile, String url) {
        if (!bodyFile.isFile() || bodyFile.length() == 0) return null;
        try {
            byte[] data = readAll(new java.io.FileInputStream(bodyFile));
            String type = metaFile.isFile() ? new String(readAll(new java.io.FileInputStream(metaFile)), "UTF-8") : "";
            return response(type, url, data);
        } catch (Exception e) {
            return null;
        }
    }

    private WebResourceResponse response(String contentType, String url, byte[] data) {
        String mime = mimeOf(contentType, url);
        if (mime.equals("text/html")) data = sameOrigin(data);
        String charset = charsetOf(contentType);
        String encoding = isTextual(mime) ? (charset == null ? "UTF-8" : charset) : null;
        WebResourceResponse r = new WebResourceResponse(mime, encoding, new ByteArrayInputStream(data));
        try {
            java.util.Map<String, String> h = new java.util.HashMap<String, String>();
            h.put("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");
            h.put("Pragma", "no-cache");
            h.put("Expires", "0");
            r.setResponseHeaders(h);
        } catch (Throwable ignored) {
        }
        return r;
    }

    /**
     * The page this build ships points its script and font URLs at the file host that served
     * it. Point them back at the site's own origin instead, so every one of them is a file the
     * app already holds and the page opens with no connection at all.
     */
    private static byte[] sameOrigin(byte[] html) {
        try {
            String text = new String(html, "UTF-8");
            String rewritten = text.replaceAll(
                    "\"host\":\"https://[^\"]*instinctusercontent\\.com\"",
                    java.util.regex.Matcher.quoteReplacement("\"host\":\"" + UrlPolicy.ORIGIN + "\""));
            return rewritten.getBytes("UTF-8");
        } catch (Exception e) {
            return html;
        }
    }

    private static boolean isTextual(String mime) {
        return mime.startsWith("text/") || mime.equals("application/javascript")
                || mime.equals("application/json") || mime.equals("image/svg+xml");
    }

    private static String mimeOf(String contentType, String url) {
        if (contentType != null && contentType.length() > 0) {
            int semi = contentType.indexOf(';');
            String mime = (semi < 0 ? contentType : contentType.substring(0, semi)).trim().toLowerCase(Locale.ROOT);
            if (mime.length() > 0 && mime.contains("/")) return mime;
        }
        String path = CacheKey.path(url).toLowerCase(Locale.ROOT);
        if (path.endsWith(".js") || path.endsWith(".mjs")) return "application/javascript";
        if (path.endsWith(".css")) return "text/css";
        if (path.endsWith(".html") || path.endsWith("/") || path.isEmpty()) return "text/html";
        if (path.endsWith(".json")) return "application/json";
        if (path.endsWith(".woff2")) return "font/woff2";
        if (path.endsWith(".woff")) return "font/woff";
        if (path.endsWith(".ttf")) return "font/ttf";
        if (path.endsWith(".otf")) return "font/otf";
        if (path.endsWith(".svg")) return "image/svg+xml";
        if (path.endsWith(".png")) return "image/png";
        if (path.endsWith(".jpg") || path.endsWith(".jpeg")) return "image/jpeg";
        if (path.endsWith(".webp")) return "image/webp";
        if (path.endsWith(".ico")) return "image/x-icon";
        return "application/octet-stream";
    }

    private static String charsetOf(String contentType) {
        if (contentType == null) return null;
        String lower = contentType.toLowerCase(Locale.ROOT);
        int at = lower.indexOf("charset=");
        if (at < 0) return null;
        String value = contentType.substring(at + 8).trim();
        int semi = value.indexOf(';');
        if (semi >= 0) value = value.substring(0, semi);
        return value.trim();
    }

    private static byte[] readAll(InputStream in) throws Exception {
        try {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buffer = new byte[16384];
            int read;
            while ((read = in.read(buffer)) > 0) out.write(buffer, 0, read);
            return out.toByteArray();
        } finally {
            try { in.close(); } catch (Exception ignored) { }
        }
    }

    private static void write(File file, byte[] data) {
        FileOutputStream out = null;
        try {
            File temp = new File(file.getAbsolutePath() + ".tmp");
            out = new FileOutputStream(temp);
            out.write(data);
            out.flush();
            out.close();
            out = null;
            if (file.exists()) file.delete();
            temp.renameTo(file);
        } catch (Exception ignored) {
        } finally {
            if (out != null) try { out.close(); } catch (Exception ignored) { }
        }
    }
}
