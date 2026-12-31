package com.philia.tradingfromzero;

import java.io.UnsupportedEncodingException;
import java.net.URLDecoder;
import java.security.MessageDigest;
import java.util.Locale;

/** Stable file name for one cached URL. The one-shot lease token is not part of the identity. */
public final class CacheKey {

    private CacheKey() {
    }

    /** The URL with its volatile lease query parameter removed. */
    public static String identity(String url) {
        if (url == null) return "";
        String u = url.trim();
        int q = u.indexOf('?');
        if (q < 0) return u;
        String base = u.substring(0, q);
        StringBuilder kept = new StringBuilder();
        for (String pair : u.substring(q + 1).split("&")) {
            if (pair.isEmpty()) continue;
            int eq = pair.indexOf('=');
            String name = eq < 0 ? pair : pair.substring(0, eq);
            if (name.equals("lease")) continue;
            if (kept.length() > 0) kept.append('&');
            kept.append(pair);
        }
        return kept.length() == 0 ? base : base + "?" + kept;
    }

    public static String fileName(String url) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-1");
            byte[] digest = md.digest(identity(url).getBytes("UTF-8"));
            StringBuilder sb = new StringBuilder(digest.length * 2);
            for (byte b : digest) sb.append(String.format(Locale.ROOT, "%02x", b));
            return sb.toString();
        } catch (Exception e) {
            return Integer.toHexString(identity(url).hashCode());
        }
    }

    /** Decoded path of the URL, used only to name cache entries in logs. */
    public static String path(String url) {
        try {
            String u = identity(url);
            int q = u.indexOf('?');
            String path = u.substring(u.indexOf('/', u.indexOf("//") + 2));
            if (q >= 0) path = path.substring(0, path.indexOf('?'));
            return URLDecoder.decode(path, "UTF-8");
        } catch (Exception e) {
            return "";
        }
    }
}
