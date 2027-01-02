package com.philia.tradingfromzero;

/**
 * The closed update channel. The app is the only thing that knows the host, and every request
 * carries the key: without it the channel answers 404, so the bundle is not a public page.
 */
final class Channel {

    static final String HOST = "tzsync-90a359e7a8f8db2c.pages.dev";
    static final String KEY = "a5ea7068862babc2977dcbe639c8b37a";
    static final String BASE = "https://" + HOST;

    private Channel() {
    }
}
