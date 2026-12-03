package com.yeningjie.yiquxian;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/**
 * 接收每日提醒闹钟；开机、应用更新、修改时间后重新安排。
 */
public class ReminderReceiver extends BroadcastReceiver {
    public static final String EXTRA_KIND = "kind";

    @Override
    public void onReceive(Context context, Intent intent){
        String action = intent == null ? "" : intent.getAction();
        if(Intent.ACTION_BOOT_COMPLETED.equals(action)
                || Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)
                || Intent.ACTION_TIME_CHANGED.equals(action)
                || Intent.ACTION_TIMEZONE_CHANGED.equals(action)){
            ReminderScheduler.reschedule(context);
            return;
        }
        String kind = intent == null ? null : intent.getStringExtra(EXTRA_KIND);
        if(kind == null || kind.length() == 0) return;
        try{
            NotificationHelper.showKind(context, kind);
        }catch(Exception ignored){}
        // 无论是否发送，都安排下一天
        ReminderScheduler.reschedule(context);
    }
}
