package oyun.korant.uyari;

import android.app.Activity;
import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import java.util.Calendar;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

// Yalnız uygulamanın kendi açık hedefli alarmları. Sunucu ve kesin alarm izni yok.
public final class KorantUyari extends BroadcastReceiver {
    private static final String KANAL="korant.yerel";
    private static final String SURUM="sira";
    private static final int SABIT=PendingIntent.FLAG_IMMUTABLE;

    private static SharedPreferences depo(Context c) {
        return c.getSharedPreferences(KANAL,Context.MODE_PRIVATE);
    }

    private static NotificationManager merkez(Context c) {
        return (NotificationManager)c.getSystemService(Context.NOTIFICATION_SERVICE);
    }

    private static boolean acik(Context c) {
        NotificationManager n=merkez(c);
        if(n==null || !n.areNotificationsEnabled()) return false;
        if(Build.VERSION.SDK_INT>=26) {
            NotificationChannel kanal=n.getNotificationChannel(KANAL);
            if(kanal!=null && kanal.getImportance()==NotificationManager.IMPORTANCE_NONE) return false;
        }
        return true;
    }

    public static boolean izin(Object host) {
        return acik((Activity)host);
    }

    private static void kur(Context c,Intent veri,long an) {
        int id=veri.getIntExtra("id",0);
        PendingIntent pi=PendingIntent.getBroadcast(c,id,veri,SABIT|PendingIntent.FLAG_UPDATE_CURRENT);
        AlarmManager alarm=(AlarmManager)c.getSystemService(Context.ALARM_SERVICE);
        alarm.set(AlarmManager.RTC_WAKEUP,an,pi);
    }

    // Önce nesli değiştir. Kuyruktaki eski teslimler de geçersiz olur.
    private static long temizle(Context c,boolean gosterileniSil) {
        SharedPreferences p=depo(c);
        long sira=p.getLong(SURUM,0)+1;
        if(!p.edit().putLong(SURUM,sira).commit()) throw new IllegalStateException();
        AlarmManager alarm=(AlarmManager)c.getSystemService(Context.ALARM_SERVICE);
        for(int id=7101;id<=7110;id++) {
            PendingIntent pi=PendingIntent.getBroadcast(c,id,new Intent(c,KorantUyari.class),SABIT|PendingIntent.FLAG_NO_CREATE);
            if(pi!=null) { alarm.cancel(pi); pi.cancel(); }
            if(gosterileniSil) merkez(c).cancel(id);
        }
        return sira;
    }

    public static synchronized boolean uygula(Object host,String json) {
        Context c=((Activity)host).getApplicationContext();
        try {
            boolean izin=acik(c);
            long sira=temizle(c,json.isEmpty() || !izin);
            if(json.isEmpty()) return true;
            if(!izin) return false;
            if(Build.VERSION.SDK_INT>=26) {
                merkez(c).createNotificationChannel(new NotificationChannel(KANAL,"Korant hatırlatmaları",NotificationManager.IMPORTANCE_DEFAULT));
            }
            JSONObject plan=new JSONObject(json);
            boolean sessiz=plan.getBoolean("sessiz");
            JSONArray liste=plan.getJSONArray("liste");
            for(int i=0;i<liste.length();i++) {
                JSONObject n=liste.getJSONObject(i);
                int id=n.getInt("id");
                long an=n.getLong("at");
                if(!UyariKurali.tur(id) || an<=System.currentTimeMillis()) continue;
                Intent veri=new Intent(c,KorantUyari.class).putExtra(SURUM,sira).putExtra("id",id)
                    .putExtra("sessiz",sessiz).putExtra("an",an)
                    .putExtra("baslik",n.getString("title")).putExtra("metin",n.getString("body"));
                kur(c,veri,an);
            }
            return true;
        } catch(JSONException | RuntimeException hata) {
            try { temizle(c,true); } catch(RuntimeException yok) { }
            return false;
        }
    }

    @Override public void onReceive(Context c,Intent veri) {
        synchronized(KorantUyari.class) {
            try { teslim(c,veri); } catch(RuntimeException yok) { /* İzin geri alınmış olabilir. */ }
        }
    }

    @SuppressWarnings("deprecation")
    private static void teslim(Context c,Intent veri) {
        SharedPreferences p=depo(c);
        int id=veri.getIntExtra("id",-1);
        Calendar simdi=Calendar.getInstance();
        int gun=simdi.get(Calendar.YEAR)*1000+simdi.get(Calendar.DAY_OF_YEAR);
        int adet=p.getInt("gun",-1)==gun?p.getInt("adet",0):0;
        long an=veri.getLongExtra("an",0);
        if(!UyariKurali.gecerli(id,veri.getLongExtra(SURUM,-1),p.getLong(SURUM,0),adet,an,p.getLong("son"+id,0)) || !acik(c)) return;
        long ertele=UyariKurali.sabah(simdi,veri.getBooleanExtra("sessiz",true));
        if(ertele>0) { kur(c,veri,ertele); return; }
        Intent ac=c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
        if(ac==null) return;
        ac.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP|Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent dokun=PendingIntent.getActivity(c,id,ac,SABIT|PendingIntent.FLAG_UPDATE_CURRENT);
        Notification.Builder b=Build.VERSION.SDK_INT>=26?new Notification.Builder(c,KANAL):new Notification.Builder(c);
        b.setSmallIcon(android.R.drawable.ic_popup_reminder).setContentTitle(veri.getStringExtra("baslik"))
            .setContentText(veri.getStringExtra("metin")).setContentIntent(dokun).setAutoCancel(true);
        if(!p.edit().putInt("gun",gun).putInt("adet",adet+1).putLong("son"+id,an).commit()) return;
        merkez(c).notify(id,b.build());
    }
}

// AlarmManager teslimi geciktirebilir. Kota ve sessiz saat, gerçek yerel teslim anında da uygulanır.
final class UyariKurali {
    static boolean tur(int id) { return id>=7101 && id<=7110 && id!=7103 && id!=7106; }
    static boolean gecerli(int id,long gelen,long sira,int adet,long an,long son) {
        return tur(id) && gelen>0 && gelen==sira && adet>=0 && adet<4 && an>0 && an!=son;
    }
    static long sabah(Calendar simdi,boolean sessiz) {
        int h=simdi.get(Calendar.HOUR_OF_DAY);
        if(!sessiz || (h>=8 && h<23)) return 0;
        Calendar ac=(Calendar)simdi.clone();
        if(h>=23) ac.add(Calendar.DAY_OF_MONTH,1);
        ac.set(Calendar.HOUR_OF_DAY,8);
        ac.set(Calendar.MINUTE,0);
        ac.set(Calendar.SECOND,0);
        ac.set(Calendar.MILLISECOND,0);
        return ac.getTimeInMillis();
    }
}
