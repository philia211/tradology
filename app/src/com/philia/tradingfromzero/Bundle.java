package com.philia.tradingfromzero;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.util.Locale;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

/**
 * The mechanics of a downloaded bundle: hashing it, unpacking it safely, and writing files
 * atomically. Pure Java, so every one of these rules is tested on the desktop JVM.
 */
public final class Bundle {

    static final int MAX_BYTES = 64 * 1024 * 1024;
    static final int MAX_ENTRIES = 600;

    private Bundle() {
    }

    public static String sha256(byte[] data) {
        try {
            java.security.MessageDigest md = java.security.MessageDigest.getInstance("SHA-256");
            byte[] d = md.digest(data);
            StringBuilder sb = new StringBuilder(d.length * 2);
            for (int i = 0; i < d.length; i++) sb.append(String.format(Locale.ROOT, "%02x", d[i]));
            return sb.toString();
        } catch (Exception e) {
            return "";
        }
    }

    /**
     * Unpacks into dir. An entry that would land outside the folder, an absurd number of
     * entries or an oversized payload refuses the whole bundle instead of half-installing it.
     */
    public static boolean unzip(byte[] zip, File dir) {
        ZipInputStream in = null;
        int entries = 0;
        long total = 0;
        try {
            in = new ZipInputStream(new ByteArrayInputStream(zip));
            ZipEntry e;
            byte[] buf = new byte[16384];
            while ((e = in.getNextEntry()) != null) {
                if (++entries > MAX_ENTRIES) return false;
                String name = e.getName();
                if (e.isDirectory()) continue;
                if (!safeName(name)) return false;
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                int n;
                while ((n = in.read(buf)) > 0) {
                    total += n;
                    if (total > MAX_BYTES) return false;
                    out.write(buf, 0, n);
                }
                if (!write(new File(dir, name), out.toByteArray())) return false;
            }
            return true;
        } catch (Exception e) {
            return false;
        } finally {
            try { if (in != null) in.close(); } catch (Exception ignored) { }
        }
    }

    /** A bundle entry may only name a plain relative path inside the folder. */
    public static boolean safeName(String name) {
        if (name == null) return false;
        if (name.length() == 0 || name.length() > 200) return false;
        if (name.startsWith("/") || name.startsWith(".")) return false;
        if (name.contains("..") || name.contains("\\") || name.contains(":")) return false;
        return true;
    }

    public static boolean write(File file, byte[] data) {
        FileOutputStream out = null;
        try {
            File parent = file.getParentFile();
            if (parent != null && !parent.exists()) parent.mkdirs();
            File temp = new File(file.getAbsolutePath() + ".tmp");
            out = new FileOutputStream(temp);
            out.write(data);
            out.flush();
            out.close();
            out = null;
            if (file.exists()) file.delete();
            return temp.renameTo(file);
        } catch (Exception e) {
            return false;
        } finally {
            if (out != null) try { out.close(); } catch (Exception ignored) { }
        }
    }

    public static void clear(File dir) {
        File[] files = dir.listFiles();
        if (files == null) return;
        for (File f : files) {
            try {
                if (f.isDirectory()) clear(f);
                f.delete();
            } catch (Throwable ignored) { }
        }
    }
}
