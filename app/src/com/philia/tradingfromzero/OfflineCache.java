package com.philia.tradingfromzero;

import android.content.Context;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/**
 * The app carries its own content. Nothing here touches the network: every request the page
 * makes is answered from a folder on the phone, so the app opens and works with no connection
 * at all, and the public site is not needed to run it.
 *
 * base/  the build this APK shipped with. Written once from the APK's own assets.
 * cur/   the newest bundle downloaded from the closed channel. Wins when it is there.
 * next/  a bundle that was downloaded and checked but not yet applied. It is applied the next
 *        time the app opens, so a download never changes the screen under him.
 *
 * A request that no folder holds is answered 404 instead of being let out to the network, so a
 * deleted or moved site can never leave him with a blank screen.
 */
final class OfflineCache {

    private final File baseDir;
    private final File curDir;
    private final File nextDir;
    private final SiteStore base;
    private final SiteStore cur;

    OfflineCache(File root) {
        this.baseDir = new File(root, "base");
        this.curDir = new File(root, "cur");
        this.nextDir = new File(root, "next");
        if (!baseDir.exists()) baseDir.mkdirs();
        if (!curDir.exists()) curDir.mkdirs();
        if (!nextDir.exists()) nextDir.mkdirs();
        this.base = new SiteStore(baseDir);
        this.cur = new SiteStore(curDir);
        dropLegacyLayout(root);
        promote();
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

    /** Puts the build this APK shipped with into base/, so the very first launch opens instantly. */
    void seed(Context context) {
        File marker = new File(baseDir, ".seeded");
        if (marker.isFile()) return;
        try {
            java.io.BufferedReader reader = new java.io.BufferedReader(
                    new java.io.InputStreamReader(context.getAssets().open("seed/index.txt"), "UTF-8"));
            String line;
            StringBuilder index = new StringBuilder();
            while ((line = reader.readLine()) != null) {
                if (line.trim().length() == 0) continue;
                String[] parts = line.split("\t");
                if (parts.length < 2) continue;
                String key = parts[0];
                String type = parts[1];
                File body = new File(baseDir, key + ".body");
                index.append(line).append('\n');
                if (!body.exists() || body.length() == 0) {
                    write(body, readAll(context.getAssets().open("seed/" + key + ".body")));
                }
                write(new File(baseDir, key + ".meta"), type.getBytes("UTF-8"));
            }
            reader.close();
            write(new File(baseDir, "index.txt"), index.toString().getBytes("UTF-8"));
            String build = buildFromAssets(context);
            if (build.length() > 0) write(new File(baseDir, ".build"), build.getBytes("UTF-8"));
            write(marker, "1".getBytes("UTF-8"));
        } catch (Exception ignored) {
        }
    }

    /** The build id of the copy inside the APK, read from that copy's own build.json. */
    private static String buildFromAssets(Context context) {
        java.io.BufferedReader reader = null;
        try {
            reader = new java.io.BufferedReader(
                    new java.io.InputStreamReader(context.getAssets().open("seed/index.txt"), "UTF-8"));
            String line;
            while ((line = reader.readLine()) != null) {
                String[] parts = line.split("\t");
                if (parts.length < 3) continue;
                if (!parts[2].trim().endsWith("/build.json")) continue;
                byte[] body = readAll(context.getAssets().open("seed/" + parts[0] + ".body"));
                java.util.regex.Matcher m = java.util.regex.Pattern
                        .compile("\"build\"\\s*:\\s*\"?([0-9]+)")
                        .matcher(new String(body, "UTF-8"));
                return m.find() ? m.group(1) : "";
            }
        } catch (Exception ignored) {
        } finally {
            try { if (reader != null) reader.close(); } catch (Exception ignored) { }
        }
        return "";
    }

    /** Applies a bundle that was downloaded and checked on a previous launch. */
    void promote() {
        if (!new File(nextDir, "index.txt").isFile()) return;
        try { promoteNow(); } catch (Exception ignored) { }
    }

    private void promoteNow() throws Exception {
        if (!new File(nextDir, "index.txt").isFile()) return;
        String build = read(new File(nextDir, ".build"));
        clear(curDir);
        File[] files = nextDir.listFiles();
        if (files != null) {
            for (File f : files) {
                if (f.getName().equals(".build")) continue;
                f.renameTo(new File(curDir, f.getName()));
            }
        }
        clear(nextDir);
        if (build.length() > 0) write(new File(curDir, ".build"), build.getBytes("UTF-8"));
    }

    String activeBuild() {
        String curBuild = read(new File(curDir, ".build"));
        if (curBuild.length() > 0) return curBuild;
        return read(new File(baseDir, ".build"));
    }

    String stagedBuild() {
        return read(new File(nextDir, ".build"));
    }

    boolean stagedReady() {
        return new File(nextDir, "index.txt").isFile();
    }

    File stagingDir() {
        return nextDir;
    }

    static void clear(File dir) {
        Bundle.clear(dir);
    }

    WebResourceResponse intercept(WebResourceRequest request) {
        if (request == null || request.getUrl() == null) return null;
        String url = request.getUrl().toString();
        if (!"GET".equalsIgnoreCase(request.getMethod())) return null;
        if (!UrlPolicy.isSiteUrl(url)) return null;

        File body = cur.fileFor(url);
        String type = cur.typeFor(url);
        if (body == null) {
            body = base.fileFor(url);
            type = base.typeFor(url);
        }
        if (body == null) return notFound(url);
        try {
            byte[] data = readAll(new FileInputStream(body));
            return response(type, url, data);
        } catch (Exception e) {
            return notFound(url);
        }
    }

    /** Nothing outside the app answers for the page: a missing file is a 404, never the network. */
    private WebResourceResponse notFound(String url) {
        WebResourceResponse r = new WebResourceResponse("text/plain", "UTF-8",
                new ByteArrayInputStream(new byte[0]));
        try {
            r.setStatusCodeAndReasonPhrase(404, "Not Found");
            Map<String, String> h = new HashMap<String, String>();
            h.put("Cache-Control", "no-store");
            r.setResponseHeaders(h);
        } catch (Throwable ignored) {
        }
        return r;
    }

    private WebResourceResponse response(String contentType, String url, byte[] data) {
        String mime = mimeOf(contentType, url);
        if (mime.equals("text/html")) data = sameOrigin(data);
        String charset = charsetOf(contentType);
        String encoding = isTextual(mime) ? (charset == null ? "UTF-8" : charset) : null;
        WebResourceResponse r = new WebResourceResponse(mime, encoding, new ByteArrayInputStream(data));
        try {
            Map<String, String> h = new HashMap<String, String>();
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
     * app already holds.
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

    private static String read(File file) {
        if (file == null || !file.isFile() || file.length() == 0) return "";
        try {
            return new String(readAll(new FileInputStream(file)), "UTF-8").trim();
        } catch (Exception e) {
            return "";
        }
    }

    static boolean write(File file, byte[] data) {
        return Bundle.write(file, data);
    }
}
