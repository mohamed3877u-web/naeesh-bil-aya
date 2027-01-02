package com.haly.quran;

import android.app.Notification;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;

/** خدمة في المقدمة بتخلي شريط التحكم في التلاوة ظاهر فوق وعلى شاشة القفل، وبتخلي التلاوة مكمّلة والشاشة مقفولة. */
public class MediaPlaybackService extends Service {
    static volatile Notification notif;
    static final int NID = 7301;
    static volatile boolean running = false;

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        Notification n = notif;
        if (n == null) { stopSelf(); return START_NOT_STICKY; }
        running = true;
        try {
            if (Build.VERSION.SDK_INT >= 29) startForeground(NID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
            else startForeground(NID, n);
        } catch (Exception e) {
            try { androidx.core.app.NotificationManagerCompat.from(this).notify(NID, n); } catch (Exception ignored) {}
        }
        return START_NOT_STICKY;
    }

    @Override
    public void onTaskRemoved(Intent rootIntent) {
        stopForeground(true);
        stopSelf();
    }

    @Override
    public void onDestroy() { running = false; super.onDestroy(); }

    @Override
    public IBinder onBind(Intent intent) { return null; }
}
