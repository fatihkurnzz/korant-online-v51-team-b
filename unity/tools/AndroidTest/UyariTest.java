package oyun.korant.uyari;

import java.util.Calendar;
import java.util.TimeZone;

public final class UyariTest {
    private static void bekle(boolean ok) {
        if(!ok) throw new AssertionError();
    }

    public static void main(String[] args) {
        int n=0;
        for(int i=7100;i<=7111;i++) if(UyariKurali.tur(i)) n++;
        bekle(n==8 && !UyariKurali.tur(7103) && !UyariKurali.tur(7106));
        bekle(UyariKurali.gecerli(7101,5,5,3,20,10));
        bekle(!UyariKurali.gecerli(7101,5,6,0,20,10));
        bekle(!UyariKurali.gecerli(7101,5,5,4,20,10));
        bekle(!UyariKurali.gecerli(7101,5,5,0,20,20));
        for(String tz:new String[]{"Europe/Istanbul","America/New_York","Asia/Kathmandu","Europe/Berlin"}) {
            Calendar saat=Calendar.getInstance(TimeZone.getTimeZone(tz));
            for(int gun=1;gun<=365;gun++) {
                saat.clear();
                saat.set(2026,Calendar.JANUARY,gun,23,0,0);
                long once=saat.getTimeInMillis();
                long an=UyariKurali.sabah(saat,true);
                bekle(an>once && saat.getTimeInMillis()==once && UyariKurali.sabah(saat,false)==0);
                saat.add(Calendar.DAY_OF_MONTH,1);
                saat.set(Calendar.HOUR_OF_DAY,8);
                bekle(saat.getTimeInMillis()==an && UyariKurali.sabah(saat,true)==0);
                saat.add(Calendar.MILLISECOND,-1);
                bekle(UyariKurali.sabah(saat,true)==an);
            }
        }
        System.out.println("Android teslim kuralı · 1460 gün, yaz saati, eski alarm, yinelenen alarm ve günlük tavan geçti.");
    }
}
