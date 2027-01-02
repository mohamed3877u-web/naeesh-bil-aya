package com.haly.quran;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.os.Build;
import android.support.v4.media.MediaMetadataCompat;
import android.support.v4.media.session.MediaSessionCompat;
import android.support.v4.media.session.PlaybackStateCompat;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** إشعار التلاوة (زي مشغّل الموسيقى): تشغيل/إيقاف، اللي قبلها/بعدها، وأزرار السماعة. */
@CapacitorPlugin(name = "MediaNotif")
public class MediaNotifPlugin extends Plugin {
    private static final String CH = "quran_audio";
    private static final int NID = 7301;
    private static final String ACT = "com.haly.quran.MEDIA_ACT";
    private MediaSessionCompat session;
    private BroadcastReceiver rx;
    private String title = "", text = "";
    private boolean playing = false;
    private android.graphics.Bitmap art;

    private android.graphics.Bitmap art() {
        if (art != null) return art;
        try {
            android.graphics.drawable.Drawable d = getContext().getPackageManager().getApplicationIcon(getContext().getPackageName());
            int n = 256;
            art = android.graphics.Bitmap.createBitmap(n, n, android.graphics.Bitmap.Config.ARGB_8888);
            android.graphics.Canvas cv = new android.graphics.Canvas(art);
            d.setBounds(0, 0, n, n);
            d.draw(cv);
        } catch (Exception ignored) {}
        return art;
    }

    @Override
    public void load() {
        Context c = getContext();
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel(CH, "التلاوة", NotificationManager.IMPORTANCE_LOW);
            ch.setShowBadge(false);
            ch.setSound(null, null);
            c.getSystemService(NotificationManager.class).createNotificationChannel(ch);
        }
        session = new MediaSessionCompat(c, "NaeeshQuran");
        session.setCallback(new MediaSessionCompat.Callback() {
            @Override public void onPlay() { send("play"); }
            @Override public void onPause() { send("pause"); }
            @Override public void onSkipToNext() { send("next"); }
            @Override public void onSkipToPrevious() { send("prev"); }
            @Override public void onStop() { send("stop"); }
        });
        rx = new BroadcastReceiver() {
            @Override public void onReceive(Context ctx, Intent i) {
                String a = i.getStringExtra("a");
                if (a != null) send(a);
            }
        };
        ContextCompat.registerReceiver(c, rx, new IntentFilter(ACT), ContextCompat.RECEIVER_NOT_EXPORTED);
    }

    private void send(String a) {
        JSObject o = new JSObject();
        o.put("action", a);
        notifyListeners("action", o, true);
    }

    private PendingIntent pi(String a, int code) {
        Intent i = new Intent(ACT).setPackage(getContext().getPackageName()).putExtra("a", a);
        return PendingIntent.getBroadcast(getContext(), code, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    @PluginMethod
    public void show(PluginCall call) {
        title = call.getString("title", title);
        text = call.getString("text", text);
        playing = Boolean.TRUE.equals(call.getBoolean("playing", playing));
        try { build(); } catch (Exception e) { call.reject(e.getMessage()); return; }
        call.resolve();
    }

    @PluginMethod
    public void hide(PluginCall call) {
        try { getContext().stopService(new Intent(getContext(), MediaPlaybackService.class)); } catch (Exception ignored) {}
        try {
            NotificationManagerCompat.from(getContext()).cancel(NID);
            session.setActive(false);
        } catch (Exception ignored) {}
        call.resolve();
    }

    private void build() {
        Context c = getContext();
        long acts = PlaybackStateCompat.ACTION_PLAY | PlaybackStateCompat.ACTION_PAUSE | PlaybackStateCompat.ACTION_PLAY_PAUSE
            | PlaybackStateCompat.ACTION_SKIP_TO_NEXT | PlaybackStateCompat.ACTION_SKIP_TO_PREVIOUS | PlaybackStateCompat.ACTION_STOP;
        session.setPlaybackState(new PlaybackStateCompat.Builder()
            .setActions(acts)
            .setState(playing ? PlaybackStateCompat.STATE_PLAYING : PlaybackStateCompat.STATE_PAUSED, PlaybackStateCompat.PLAYBACK_POSITION_UNKNOWN, 1f)
            .build());
        session.setMetadata(new MediaMetadataCompat.Builder()
            .putString(MediaMetadataCompat.METADATA_KEY_TITLE, title)
            .putString(MediaMetadataCompat.METADATA_KEY_ARTIST, text)
            .putString(MediaMetadataCompat.METADATA_KEY_ALBUM, "نعيش بالآية")
            .putBitmap(MediaMetadataCompat.METADATA_KEY_ART, art())
            .build());
        session.setActive(true);

        Intent open = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
        PendingIntent content = open == null ? null : PendingIntent.getActivity(c, 10, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        NotificationCompat.Builder b = new NotificationCompat.Builder(c, CH)
            .setSmallIcon(playing ? android.R.drawable.ic_media_play : android.R.drawable.ic_media_pause)
            .setContentTitle(title)
            .setContentText(text)
            .setLargeIcon(art())
            .setSubText("نعيش بالآية")
            .setContentIntent(content)
            .setDeleteIntent(pi("stop", 5))
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setSilent(true)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setCategory(NotificationCompat.CATEGORY_TRANSPORT)
            .addAction(android.R.drawable.ic_media_previous, "السابقة", pi("prev", 1))
            .addAction(playing ? android.R.drawable.ic_media_pause : android.R.drawable.ic_media_play, playing ? "إيقاف مؤقت" : "تشغيل", pi(playing ? "pause" : "play", 2))
            .addAction(android.R.drawable.ic_media_next, "التالية", pi("next", 3))
            .addAction(android.R.drawable.ic_menu_close_clear_cancel, "إيقاف", pi("stop", 4))
            .setStyle(new androidx.media.app.NotificationCompat.MediaStyle()
                .setMediaSession(session.getSessionToken())
                .setShowActionsInCompactView(0, 1, 2));
        if (Build.VERSION.SDK_INT >= 33 && ContextCompat.checkSelfPermission(c, android.Manifest.permission.POST_NOTIFICATIONS) != android.content.pm.PackageManager.PERMISSION_GRANTED) {
            if (getActivity() != null) androidx.core.app.ActivityCompat.requestPermissions(getActivity(), new String[]{android.Manifest.permission.POST_NOTIFICATIONS}, 7302);
            throw new RuntimeException("perm");
        }
        MediaPlaybackService.notif = b.build();
        if (MediaPlaybackService.running) { NotificationManagerCompat.from(c).notify(NID, MediaPlaybackService.notif); return; }
        Intent si = new Intent(c, MediaPlaybackService.class);
        try {
            ContextCompat.startForegroundService(c, si);
        } catch (Exception e) {
            NotificationManagerCompat.from(c).notify(NID, MediaPlaybackService.notif);
        }
    }

    @Override
    protected void handleOnDestroy() {
        try { getContext().stopService(new Intent(getContext(), MediaPlaybackService.class)); } catch (Exception ignored) {}
        try { NotificationManagerCompat.from(getContext()).cancel(NID); } catch (Exception ignored) {}
        try { getContext().unregisterReceiver(rx); } catch (Exception ignored) {}
        try { session.release(); } catch (Exception ignored) {}
    }
}
