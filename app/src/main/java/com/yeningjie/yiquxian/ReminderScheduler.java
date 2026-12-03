package com.yeningjie.yiquxian;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import org.json.JSONObject;

import java.util.Calendar;
import java.util.Locale;

/**
 * 把网页传来的复习数据保存下来，并按早上 9:00、晚上 22:30、午夜 00:00
 * 安排系统本地闹钟。每次触发后由 ReminderReceiver 重新安排下一天。
 */
public final class ReminderScheduler {
    public static final String PREFS = "yiquxian_reminders";
    public static final String KEY_SNAPSHOT = "snapshot";
    public static final String KEY_PERM_ASKED = "perm_asked";
    public static final String ACTION_PREFIX = "com.yeningjie.yiquxian.REMIND_";

    private ReminderScheduler(){}

    public static void saveSnapshot(Context ctx, String json){
        ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
                .edit().putString(KEY_SNAPSHOT, json).apply();
        reschedule(ctx);
    }

    public static String snapshot(Context ctx){
        return ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
                .getString(KEY_SNAPSHOT, "");
    }

    public static void reschedule(Context ctx){
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if(am == null) return;
        boolean morning = true, evening = true, midnight = false;
        try{
            JSONObject root = new JSONObject(snapshot(ctx));
            JSONObject s = root.optJSONObject("settings");
            if(s != null){
                morning = s.optBoolean("morning", true);
                evening = s.optBoolean("evening", true);
                midnight = s.optBoolean("midnight", false);
            }
        }catch(Exception ignored){}

        cancel(ctx, am, "morning");
        cancel(ctx, am, "evening");
        cancel(ctx, am, "midnight");

        if(morning) schedule(ctx, am, "morning", 9, 0);
        if(evening) schedule(ctx, am, "evening", 22, 30);
        if(midnight) schedule(ctx, am, "midnight", 0, 0);
    }

    private static int requestCode(String kind){
        if("morning".equals(kind)) return 9101;
        if("evening".equals(kind)) return 9102;
        return 9103;
    }

    private static PendingIntent pending(Context ctx, String kind){
        Intent intent = new Intent(ctx, ReminderReceiver.class);
        intent.setAction(ACTION_PREFIX + kind.toUpperCase(Locale.US));
        intent.putExtra(ReminderReceiver.EXTRA_KIND, kind);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if(Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getBroadcast(ctx, requestCode(kind), intent, flags);
    }

    private static void cancel(Context ctx, AlarmManager am, String kind){
        try{ am.cancel(pending(ctx, kind)); }catch(Exception ignored){}
    }

    private static void schedule(Context ctx, AlarmManager am, String kind, int hour, int minute){
        Calendar cal = Calendar.getInstance();
        cal.set(Calendar.HOUR_OF_DAY, hour);
        cal.set(Calendar.MINUTE, minute);
        cal.set(Calendar.SECOND, 5);
        cal.set(Calendar.MILLISECOND, 0);
        if(cal.getTimeInMillis() <= System.currentTimeMillis()){
            cal.add(Calendar.DAY_OF_YEAR, 1);
        }
        try{
            // 不需要精确闹钟权限；系统省电策略下可能晚几分钟，更适合日常提醒
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, cal.getTimeInMillis(), pending(ctx, kind));
        }catch(Exception ignored){}
    }
}
