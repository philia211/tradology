package com.philia.tradingfromzero;

import java.net.URI;
import java.util.Locale;

/**
 * Where a URL belongs. Pure Java on purpose: it holds the rule that decides whether a
 * navigation stays inside the app, and it is unit-tested on the desktop JVM.
 */
public final class UrlPolicy {

    public static final String SITE_HOST = "trading-from-zero-efh.pages.dev";
    public static final String ORIGIN = "https://" + SITE_HOST;
    public static final String HOME_URL = ORIGIN + "/";

    private UrlPolicy() {
    }

    static String hostOf(String url) {
        if (url == null) return null;
        try {
            String host = new URI(url.trim()).getHost();
            return host == null ? null : host.toLowerCase(Locale.ROOT);
        } catch (Exception e) {
            return null;
        }
    }

    static boolean isHttp(String url) {
        if (url == null) return false;
        String u = url.trim().toLowerCase(Locale.ROOT);
        return u.startsWith("http://") || u.startsWith("https://");
    }

    /** The site itself and every preview subdomain of it. */
    public static boolean isSiteUrl(String url) {
        if (!isHttp(url)) return false;
        String host = hostOf(url);
        if (host == null) return false;
        if (host.endsWith(".")) host = host.substring(0, host.length() - 1);
        return host.equals(SITE_HOST) || host.endsWith("." + SITE_HOST);
    }

    public static boolean isExternalHttp(String url) {
        return isHttp(url) && !isSiteUrl(url);
    }

    /** Schemes that are never navigated to and never handed out: they only carry an attack. */
    public static boolean isBlockedScheme(String url) {
        if (url == null) return true;
        String u = url.trim().toLowerCase(Locale.ROOT);
        if (u.isEmpty()) return true;
        return u.startsWith("javascript:") || u.startsWith("data:") || u.startsWith("file:")
                || u.startsWith("content:") || u.startsWith("blob:") || u.startsWith("intent:")
                || u.startsWith("market:") || u.startsWith("about:");
    }

    /** Schemes handed to the system: mail, phone and sms only. */
    public static boolean isHandoffScheme(String url) {
        if (url == null) return false;
        String u = url.trim().toLowerCase(Locale.ROOT);
        return u.startsWith("mailto:") || u.startsWith("tel:") || u.startsWith("sms:")
                || u.startsWith("smsto:") || u.startsWith("whatsapp:");
    }
}
