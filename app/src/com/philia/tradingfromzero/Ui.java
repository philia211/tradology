package com.philia.tradingfromzero;

import android.content.Context;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.widget.LinearLayout;
import android.widget.TextView;

/** The site's own values, in one place: every screen is built from these. */
final class Ui {

    // the site's palette; Theme replaces these from the fetched config when it carries one
    static int NAVY = 0xFF223A5E;
    static int MID = 0xFF355982;
    static int BLUE = 0xFF4D79A8;
    static int LIGHT = 0xFF6E9ECC;
    static int PALE = 0xFF9FC0E3;
    static int SOFT = 0xFFD0E1F2;
    static int PAPER = 0xFFF3F8FD;

    // the site's metrics, in dp: .root padding-inline and gap, .card radius and padding, .chip radius
    static int PAGE = 14;
    static int GAP = 18;
    static int CARD_RADIUS = 20;
    static int CARD_PAD = 16;

    private Ui() {
    }

    static int dp(Context c, float v) {
        return Math.round(TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v,
                c.getResources().getDisplayMetrics()));
    }

    static GradientDrawable box(int color, float radiusDp, Context c, int strokeColor, float strokeDp) {
        GradientDrawable d = new GradientDrawable();
        d.setShape(GradientDrawable.RECTANGLE);
        d.setColor(color);
        d.setCornerRadius(dp(c, radiusDp));
        if (strokeDp > 0) d.setStroke(Math.max(1, dp(c, strokeDp)), strokeColor);
        return d;
    }

    static TextView text(Context c, String value, float sizeSp, int color, int weight) {
        TextView t = new TextView(c);
        t.setText(value);
        t.setTextSize(TypedValue.COMPLEX_UNIT_SP, sizeSp);
        t.setTextColor(color);
        if (weight >= 700) t.setTypeface(Typeface.create("sans-serif", Typeface.BOLD));
        else if (weight >= 500) t.setTypeface(Typeface.create("sans-serif-medium", Typeface.NORMAL));
        t.setLineSpacing(0f, 1.45f);   // the site's line-height: 1.75
        return t;
    }

    /** The rounded pill the site uses for section and group headers. */
    static TextView pill(Context c, String value, float sizeSp, int color, int weight) {
        TextView t = text(c, value, sizeSp, color, weight);
        t.setBackground(box(SOFT, 999, c, SOFT, 1));
        t.setPadding(dp(c, 14), dp(c, 7), dp(c, 14), dp(c, 7));
        return t;
    }

    static LinearLayout column(Context c) {
        LinearLayout l = new LinearLayout(c);
        l.setOrientation(LinearLayout.VERTICAL);
        return l;
    }

    static LinearLayout row(Context c) {
        LinearLayout l = new LinearLayout(c);
        l.setOrientation(LinearLayout.HORIZONTAL);
        l.setGravity(Gravity.CENTER_VERTICAL);
        return l;
    }

    static LinearLayout.LayoutParams lp(int w, int h) {
        return new LinearLayout.LayoutParams(w, h);
    }

    static LinearLayout.LayoutParams lp(int w, int h, int topMarginDp, Context c) {
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(w, h);
        p.topMargin = dp(c, topMarginDp);
        return p;
    }

    static LinearLayout.LayoutParams weight(int h) {
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(0, h);
        p.weight = 1;
        return p;
    }

    /** A card: the site's paper surface, hairline border, 16dp corners, 16dp padding. */
    static LinearLayout card(Context c) {
        LinearLayout card = column(c);
        card.setBackground(box(PAPER, CARD_RADIUS, c, SOFT, 1));
        card.setPadding(dp(c, CARD_PAD), dp(c, CARD_PAD), dp(c, CARD_PAD), dp(c, CARD_PAD));
        return card;
    }

    /** The thin progress track under a card. */
    static View bar(Context c, int percent) {
        LinearLayout track = row(c);
        track.setBackground(box(SOFT, 999, c, SOFT, 0));
        View fill = new View(c);
        fill.setBackground(box(NAVY, 999, c, NAVY, 0));
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(0, dp(c, 5));
        p.weight = Math.max(0.001f, percent / 100f);
        LinearLayout.LayoutParams rest = new LinearLayout.LayoutParams(0, dp(c, 5));
        rest.weight = Math.max(0.001f, (100 - percent) / 100f);
        track.addView(fill, p);
        track.addView(new View(c), rest);
        return track;
    }

    static TextView button(Context c, String label, boolean filled) {
        TextView b = text(c, label, 12.5f, filled ? PAPER : NAVY, 600);
        b.setGravity(Gravity.CENTER);
        b.setBackground(box(filled ? NAVY : PAPER, 999, c, filled ? NAVY : SOFT, 1));
        b.setPadding(dp(c, 16), dp(c, 11), dp(c, 16), dp(c, 11));
        b.setClickable(true);
        b.setFocusable(true);
        return b;
    }

    static View gap(Context c, int dp) {
        View v = new View(c);
        v.setLayoutParams(new LinearLayout.LayoutParams(1, dp(c, dp)));
        return v;
    }

    static View rule(Context c) {
        View v = new View(c);
        v.setBackgroundColor(SOFT);
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, Math.max(1, dp(c, 1)));
        p.topMargin = dp(c, 12);
        p.bottomMargin = dp(c, 12);
        v.setLayoutParams(p);
        return v;
    }
}
