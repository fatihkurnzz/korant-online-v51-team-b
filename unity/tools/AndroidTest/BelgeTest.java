package oyun.korant.kayit;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.Arrays;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;

// Gerçek sağlayıcının yerine kontrollü akışlar. Android belge seçicisi cihazda sınanır.
public final class BelgeTest {
    private static void bekle(boolean ok) {
        if (!ok) throw new AssertionError();
    }

    private static void ulas(CountDownLatch engel) {
        try { bekle(engel.await(5, TimeUnit.SECONDS)); }
        catch (InterruptedException e) { throw new AssertionError(e); }
    }

    private static void dene(BelgeOkuma.Kaynak kaynak, int kod) {
        BelgeOkuma b = new BelgeOkuma();
        b.oku(kaynak, 16384);
        bekle(b.durum() == kod && b.al() == null);
        b.oku(() -> new ByteArrayInputStream(new byte[3]), 16384);
        bekle(b.durum() == kod && b.al() == null);
    }

    private static void gecAcilis() throws Exception {
        BelgeOkuma b = new BelgeOkuma();
        CountDownLatch girdi = new CountDownLatch(1), sinyal = new CountDownLatch(1);
        CountDownLatch kapandi = new CountDownLatch(1);
        Thread is = new Thread(() -> b.oku(() -> {
            girdi.countDown();
            ulas(sinyal);
            // Sağlayıcı iptalden sonra yine de bir dosya veriyor.
            return new ByteArrayInputStream(new byte[10]) {
                @Override public void close() { kapandi.countDown(); }
            };
        }, 100));
        is.start();
        ulas(girdi);
        b.iptal(sinyal::countDown);
        ulas(kapandi);
        is.join(5000);
        bekle(!is.isAlive() && b.durum() == -2 && b.al() == null);
    }

    private static void asiliOkuma() throws Exception {
        BelgeOkuma b = new BelgeOkuma();
        CountDownLatch girdi = new CountDownLatch(1), kapandi = new CountDownLatch(1);
        CountDownLatch durdur = new CountDownLatch(1);
        InputStream gec = new InputStream() {
            @Override public int read() { throw new AssertionError(); }
            @Override public int read(byte[] bytes, int off, int len) {
                girdi.countDown();
                ulas(kapandi);
                bytes[off] = 1;
                return 1;
            }
            @Override public void close() throws IOException {
                kapandi.countDown();
                throw new IOException("Geç kapatma hatası");
            }
        };
        Thread is = new Thread(() -> b.oku(() -> gec, 100));
        is.start();
        ulas(girdi);
        b.iptal(() -> { ulas(durdur); throw new SecurityException(); });
        bekle(b.durum() == -2 && b.al() == null);
        b.iptal(() -> { throw new AssertionError(); });
        durdur.countDown();
        ulas(kapandi);
        is.join(5000);
        bekle(!is.isAlive() && b.durum() == -2 && b.al() == null);
    }

    private static void buyukBelge() {
        final int limit = 32 * 1024 * 1024;
        byte[] dizi = new byte[limit + 1];
        dizi[limit - 1] = 42;
        BelgeOkuma tam = new BelgeOkuma(), fazla = new BelgeOkuma();
        tam.oku(() -> new ByteArrayInputStream(dizi, 0, limit), limit);
        byte[] veri = tam.al();
        bekle(tam.durum() == 1 && veri.length == limit && veri[limit - 1] == 42);
        fazla.oku(() -> new ByteArrayInputStream(dizi), limit);
        bekle(fazla.durum() == -3 && fazla.al() == null);
    }

    public static void main(String[] args) throws Exception {
        buyukBelge();
        for (int n : new int[]{0, 1, 16383, 16384, 16385, 32769}) {
            byte[] veri = new byte[n];
            for (int i = 0; i < n; i++) veri[i] = (byte)(i * 31);
            BelgeOkuma b = new BelgeOkuma();
            b.oku(() -> new ByteArrayInputStream(veri), n);
            bekle(b.durum() == 1 && Arrays.equals(veri, b.al()) && b.al() == null);
        }
        dene(() -> new ByteArrayInputStream(new byte[16385]), -3);
        dene(() -> null, -1);
        dene(() -> { throw new SecurityException(); }, -1);
        dene(() -> new ByteArrayInputStream(new byte[5]) {
            @Override public synchronized int read(byte[] buf, int off, int len) { return 0; }
        }, -1);
        dene(() -> new ByteArrayInputStream(new byte[5]) {
            @Override public void close() throws IOException { throw new IOException(); }
        }, -1);
        BelgeOkuma iptal = new BelgeOkuma();
        iptal.iptal(() -> { throw new AssertionError(); });
        iptal.oku(() -> { throw new AssertionError(); }, 10);
        bekle(iptal.durum() == -2);
        BelgeOkuma hazir = new BelgeOkuma();
        hazir.oku(() -> new ByteArrayInputStream(new byte[2]), 10);
        hazir.iptal(() -> { });
        bekle(hazir.durum() == -2 && hazir.al() == null);
        for (int i=0; i<32; i++) { gecAcilis(); asiliOkuma(); }
        System.out.println("Belge · 32 MiB ve bir bayt fazlası, 6 küçük boyut, 5 hata, erken ve geç iptal, 32 geç açılış ve 32 askıda okuma geçti.");
    }
}
