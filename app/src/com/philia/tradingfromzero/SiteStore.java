package com.philia.tradingfromzero;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileInputStream;
import java.io.InputStreamReader;
import java.util.HashMap;
import java.util.Map;

/**
 * One bundle on disk: index.txt (key, content type, url per line) plus one .body file per url.
 * Pure Java on purpose, so the resolution rules are unit-tested on the desktop JVM instead of
 * only on his phone.
 */
public final class SiteStore {

    private final File root;
    private Map<String, String> types;
    private Map<String, String> byPath;

    public SiteStore(File root) {
        this.root = root;
    }

    public File root() {
        return root;
    }

    public boolean isReady() {
        return new File(root, "index.txt").isFile();
    }

    private synchronized void load() {
        if (types != null) return;
        types = new HashMap<String, String>();
        byPath = new HashMap<String, String>();
        BufferedReader reader = null;
        try {
            reader = new BufferedReader(new InputStreamReader(
                    new FileInputStream(new File(root, "index.txt")), "UTF-8"));
            String line;
            while ((line = reader.readLine()) != null) {
                if (line.trim().length() == 0) continue;
                String[] parts = line.split("\t");
                if (parts.length < 2) continue;
                String key = parts[0].trim();
                if (key.length() == 0) continue;
                types.put(key, parts[1].trim());
                if (parts.length > 2 && parts[2].trim().length() > 0) {
                    byPath.put(pathOf(parts[2].trim()), key);
                }
            }
        } catch (Exception ignored) {
        } finally {
            try { if (reader != null) reader.close(); } catch (Exception ignored) { }
        }
    }

    /**
     * The file that answers this url, or null. The exact url wins; a url that only differs by a
     * query or a fragment still finds its file by path, so a cache-busting parameter can never
     * turn a file the app holds into a miss.
     */
    public File fileFor(String url) {
        if (url == null) return null;
        load();
        File exact = new File(root, CacheKey.fileName(url) + ".body");
        if (exact.isFile() && exact.length() > 0) return exact;
        String byKey = byPath.get(pathOf(url));
        if (byKey != null) {
            File other = new File(root, byKey + ".body");
            if (other.isFile() && other.length() > 0) return other;
        }
        return null;
    }

    /** The stored content type for this url, "" when the bundle does not name one. */
    public String typeFor(String url) {
        if (url == null) return "";
        load();
        String exact = types.get(CacheKey.fileName(url));
        if (exact != null && exact.length() > 0) return exact;
        String byKey = byPath.get(pathOf(url));
        if (byKey != null) {
            String other = types.get(byKey);
            if (other != null) return other;
        }
        return "";
    }

    /** Path of a url, without query or fragment. "/" for the site root. */
    public static String pathOf(String url) {
        if (url == null) return "/";
        String u = url.trim();
        int q = u.indexOf('?');
        if (q >= 0) u = u.substring(0, q);
        int h = u.indexOf('#');
        if (h >= 0) u = u.substring(0, h);
        int scheme = u.indexOf("//");
        int start = scheme < 0 ? 0 : scheme + 2;
        int slash = u.indexOf('/', start);
        if (slash < 0) return "/";
        String path = u.substring(slash);
        if (path.length() == 0 || path.equals("/index.html")) return "/";
        return path;
    }
}
