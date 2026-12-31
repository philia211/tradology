package com.philia.tradingfromzero;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;

import java.io.File;
import java.io.FileNotFoundException;

/**
 * Serves the single file the system camera writes for the account photo, so the camera can hand
 * a picture back without the app ever exposing a file:// path.
 */
public class ShotProvider extends ContentProvider {

    public static final String AUTHORITY = "com.philia.tradingfromzero.shots";

    @Override public boolean onCreate() { return true; }

    @Override public Cursor query(Uri uri, String[] projection, String selection, String[] args, String sort) { return null; }

    @Override public String getType(Uri uri) { return "image/jpeg"; }

    @Override public Uri insert(Uri uri, ContentValues values) { return null; }

    @Override public int delete(Uri uri, String selection, String[] args) { return 0; }

    @Override public int update(Uri uri, ContentValues values, String selection, String[] args) { return 0; }

    @Override public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        String name = uri == null ? null : uri.getLastPathSegment();
        if (name == null || name.length() == 0 || name.contains("/") || name.contains("..")) {
            throw new FileNotFoundException("bad shot name");
        }
        File dir = new File(getContext().getCacheDir(), "shots");
        if (!dir.exists()) dir.mkdirs();
        File file = new File(dir, name);
        int flags = ParcelFileDescriptor.MODE_CREATE
                | ("r".equals(mode) ? ParcelFileDescriptor.MODE_READ_ONLY : ParcelFileDescriptor.MODE_READ_WRITE);
        return ParcelFileDescriptor.open(file, flags);
    }
}
