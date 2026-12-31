package com.philia.tradingfromzero;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.graphics.Color;
import android.net.Uri;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.LinearLayout;
import android.widget.TextView;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/**
 * Checks the small version file published beside the APK at launch. When it names a
 * newer versionCode, a slim bar offers a one-tap download and hands the file to the
 * system installer. Silent when the file cannot be reached.
 */
final class Updater {

    static final String VERSION_URL = "https://tfz-app.pages.dev/version.json";

    private final Activity act;
    private final LinearLayout slot;

    Updater(Activity a, LinearLayout slot) {
        this.act = a;
        this.slot = slot;
    }

    void check() {
        new Thread(new Runnable() {
            @Override public void run() {
                try {
                    final JSONObject o = new JSONObject(new String(get(VERSION_URL)));
                    final int code = o.optInt("versionCode", 0);
                    final String url = o.optString("url", "");
                    if (code <= installedCode() || url.length() == 0) return;
                    act.runOnUiThread(new Runnable() {
                        @Override public void run() { show(code, url); }
                    });
                } catch (Throwable ignored) {
                }
            }
        }).start();
    }

    private int installedCode() {
        try {
            PackageInfo p = act.getPackageManager().getPackageInfo(act.getPackageName(), 0);
            return p.versionCode;
        } catch (Throwable t) {
            return 0;
        }
    }

    private void show(int code, final String url) {
        if (slot.getChildCount() > 0) return;

        LinearLayout bar = Ui.row(act);
        bar.setBackground(Ui.box(Ui.NAVY, 14, act, Ui.LIGHT, 1));
        bar.setPadding(Ui.dp(act, 12), Ui.dp(act, 8), Ui.dp(act, 12), Ui.dp(act, 8));
        bar.setGravity(Gravity.CENTER_VERTICAL);

        TextView msg = Ui.text(act, "نسخة جديدة من التطبيق جاهزة", 12, Ui.PAPER, 600);
        msg.setGravity(Gravity.CENTER_VERTICAL);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1);
        bar.addView(msg, lp);

        final TextView btn = Ui.text(act, "تحديث", 12, Ui.NAVY, 700);
        btn.setGravity(Gravity.CENTER);
        btn.setBackground(Ui.box(Ui.PAPER, 999, act, Ui.PAPER, 0));
        btn.setPadding(Ui.dp(act, 16), Ui.dp(act, 7), Ui.dp(act, 16), Ui.dp(act, 7));
        bar.addView(btn, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        View.OnClickListener go = new View.OnClickListener() {
            @Override public void onClick(View v) {
                btn.setText("جارٍ التنزيل…");
                btn.setEnabled(false);
                fetch(url, btn);
            }
        };
        btn.setOnClickListener(go);
        bar.setOnClickListener(go);

        LinearLayout.LayoutParams outer = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        outer.leftMargin = Ui.dp(act, 10);
        outer.rightMargin = Ui.dp(act, 10);
        outer.topMargin = Ui.dp(act, 8);
        slot.addView(bar, outer);
        slot.setVisibility(View.VISIBLE);
    }

    private void fetch(final String url, final TextView btn) {
        new Thread(new Runnable() {
            @Override public void run() {
                try {
                    final File f = new File(ApkProvider.dir(act), "tradology-update.apk");
                    byte[] body = get(url);
                    FileOutputStream out = new FileOutputStream(f);
                    out.write(body);
                    out.close();
                    act.runOnUiThread(new Runnable() {
                        @Override public void run() { install(f, btn); }
                    });
                } catch (Throwable t) {
                    act.runOnUiThread(new Runnable() {
                        @Override public void run() {
                            btn.setText("تعذّر التنزيل، حاول مرة أخرى");
                            btn.setEnabled(true);
                        }
                    });
                }
            }
        }).start();
    }

    private void install(File f, TextView btn) {
        try {
            Uri uri = ApkProvider.uriFor(act, f);
            Intent i = new Intent(Intent.ACTION_VIEW);
            i.setDataAndType(uri, "application/vnd.android.package-archive");
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            act.startActivity(i);
            btn.setText("تحديث");
            btn.setEnabled(true);
        } catch (Throwable t) {
            btn.setText("تعذّر فتح المثبّت");
            btn.setEnabled(true);
        }
    }

    private static byte[] get(String url) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(8000);
        c.setReadTimeout(15000);
        c.setInstanceFollowRedirects(true);
        c.setRequestProperty("User-Agent", "Tradology");
        c.connect();
        InputStream in = c.getInputStream();
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buf = new byte[16384];
        int n;
        while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
        in.close();
        c.disconnect();
        return out.toByteArray();
    }
}
