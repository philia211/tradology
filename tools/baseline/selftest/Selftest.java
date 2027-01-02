package com.philia.tradingfromzero;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

/**
 * The shell's own rules, run on the desktop JVM instead of only on his phone.
 * No emulator, no Android: the pure classes that decide which file answers a request, which
 * bytes are accepted and where an unpacked bundle may land are compiled here and checked.
 */
public class Selftest {

    private static int fail = 0;

    private static void ok(boolean condition, String what) {
        if (condition) {
            System.out.println("ok   " + what);
        } else {
            fail++;
            System.out.println("FAIL " + what);
        }
    }

    private static byte[] zipOf(String[][] entries) throws Exception {
        ByteArrayOutputStream bo = new ByteArrayOutputStream();
        ZipOutputStream zo = new ZipOutputStream(bo);
        for (String[] e : entries) {
            zo.putNextEntry(new ZipEntry(e[0]));
            zo.write(e[1].getBytes("UTF-8"));
            zo.closeEntry();
        }
        zo.close();
        return bo.toByteArray();
    }

    public static void main(String[] args) throws Exception {
        File base = new File(args.length > 0 ? args[0] : "/tmp/tz-selftest");
        File root = new File(base, "bundle");
        Bundle.clear(root);
        root.mkdirs();

        String css = "https://trading-from-zero-efh.pages.dev/main.css";
        String key = CacheKey.fileName(css);
        Bundle.write(new File(root, key + ".body"), "body{}".getBytes("UTF-8"));
        Bundle.write(new File(root, "index.txt"),
                (key + "\ttext/css\t" + css + "\n").getBytes("UTF-8"));

        SiteStore store = new SiteStore(root);
        ok(store.isReady(), "a bundle is ready when it has an index");
        ok(store.fileFor(css) != null, "the exact url is found");
        ok(store.fileFor(css + "?v=123") != null, "a cache-busting query still finds the file");
        ok(store.fileFor("https://trading-from-zero-efh.pages.dev/missing.css") == null,
                "a file the bundle does not hold is a miss");
        ok("text/css".equals(store.typeFor(css + "?x=1")), "the content type survives a query");
        ok("/main.css".equals(SiteStore.pathOf(css)), "path of a url");
        ok("/".equals(SiteStore.pathOf("https://trading-from-zero-efh.pages.dev")), "path of the root");
        ok("/".equals(SiteStore.pathOf("https://trading-from-zero-efh.pages.dev/index.html")),
                "index.html is the root");

        File next = new File(base, "next");
        Bundle.clear(next);
        byte[] good = zipOf(new String[][] {
                {"index.txt", "x\ty\n"}, {"abc.body", "hello"}});
        ok(Bundle.unzip(good, next), "a good bundle unpacks");
        ok(new File(next, "abc.body").isFile(), "its files are written");
        ok(Bundle.sha256("abc".getBytes("UTF-8")).equals(
                "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"),
                "sha256 matches the known value");

        ok(!Bundle.safeName("../etc/passwd"), "a path that climbs out is refused");
        ok(!Bundle.safeName("/absolute"), "an absolute path is refused");
        ok(!Bundle.safeName("..\\windows"), "a backslash path is refused");
        ok(Bundle.safeName("assets/font.woff2"), "a nested path is fine");

        File evil = new File(base, "evil");
        Bundle.clear(evil);
        ok(!Bundle.unzip(zipOf(new String[][] {{"../../pwned", "x"}}), evil),
                "a bundle that tries to climb out is refused whole");
        ok(!new File(base, "pwned").exists() && !new File("/tmp/pwned").exists(),
                "nothing escaped the folder");

        File big = new File(base, "big");
        Bundle.clear(big);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < Bundle.MAX_ENTRIES + 5; i++) sb.append('x');
        String[][] many = new String[Bundle.MAX_ENTRIES + 5][];
        for (int i = 0; i < many.length; i++) many[i] = new String[] {"f" + i + ".body", "x"};
        ok(!Bundle.unzip(zipOf(many), big), "an absurd number of entries is refused");

        System.out.println(fail == 0 ? "ALL PASS" : (fail + " FAILURES"));
        System.exit(fail == 0 ? 0 : 1);
    }
}
