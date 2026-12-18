package oyun.korant.kayit;

import android.app.Activity;
import android.app.Fragment;
import android.content.ContentResolver;
import android.content.Intent;
import android.content.res.AssetFileDescriptor;
import android.net.Uri;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.Handler;
import android.os.Looper;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.OutputStream;
import java.io.IOException;
import java.io.InputStream;

// Yalnız sistem seçicisinde oyuncunun açtığı belge. Kalıcı izin, dosya yolu ve günlük yok.
public final class KorantDosya extends Fragment {
    private static final int SEC = 51;
    private final BelgeOkuma okuma = new BelgeOkuma();
    private final CancellationSignal sinyal = new CancellationSignal();
    private int sinir;
    private File yedek;
    private boolean yanit;

    public static Object sec(Object host, int sinir) {
        return baslat((Activity)host, sinir, null);
    }

    // Yalnız uygulamanın geçici dizininde ürettiği tek kullanımlık kurtarma arşivi.
    public static Object yedekle(Object host, String ad) {
        if (ad == null || !ad.matches("korant-[0-9a-f]{32}[.]zip")) throw new IllegalArgumentException();
        Activity a = (Activity)host;
        return baslat(a, 1, new File(a.getCacheDir(), ad));
    }

    private static Object baslat(final Activity a, int sinir, File yedek) {
        final KorantDosya f = new KorantDosya();
        f.sinir = sinir;
        f.yedek = yedek;
        a.runOnUiThread(() -> {
            if (a.isFinishing() || a.isDestroyed()) { f.okuma.bitir(-2); return; }
            if (f.durum() != 0) return;
            try {
                a.getFragmentManager().beginTransaction().add(f, "KorantDosya").commit();
            } catch (RuntimeException e) { f.okuma.bitir(-1); }
        });
        return f;
    }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        // Süreç yeniden kurulmuşsa eski seçimi canlandırma.
        if (state != null || sinir <= 0 || durum() != 0) { kapat(-2); return; }
        setRetainInstance(true);
        if (yedek != null) {
            Intent yaz = new Intent(Intent.ACTION_CREATE_DOCUMENT);
            yaz.addCategory(Intent.CATEGORY_OPENABLE);
            yaz.setType("application/zip");
            yaz.putExtra(Intent.EXTRA_TITLE, "Korant-V51-kurtarma.zip");
            yaz.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
            try { startActivityForResult(yaz, SEC); }
            catch (RuntimeException e) { kapat(-1); }
            return;
        }
        Intent i = new Intent("android.intent.action.OPEN_DOCUMENT");
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType("*/*");
        i.putExtra("android.intent.extra.MIME_TYPES", new String[] { "application/json", "text/plain", "application/octet-stream" });
        i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        try { startActivityForResult(i, SEC); }
        catch (RuntimeException e) { kapat(-1); }
    }

    @Override public void onActivityResult(int request, int result, Intent data) {
        if (request != SEC) { super.onActivityResult(request, result, data); return; }
        if (yanit || durum() != 0) return;
        if (result != Activity.RESULT_OK) { kapat(-2); return; }
        final Uri uri = data == null ? null : data.getData();
        if (uri == null || !"content".equals(uri.getScheme()) || getActivity() == null) {
            kapat(-1);
            return;
        }
        final ContentResolver resolver = getActivity().getApplicationContext().getContentResolver();
        kapat(0);
        if (yedek != null) yaz(resolver, uri, yedek, okuma);
        else oku(resolver, uri, sinyal, okuma, sinir);
    }

    private static void yaz(ContentResolver resolver, Uri uri, File kaynak, BelgeOkuma istek) {
        new Thread(() -> {
            try {
                try (InputStream in = new FileInputStream(kaynak);
                     OutputStream out = resolver.openOutputStream(uri, "wt")) {
                    if (out == null) throw new IOException();
                    byte[] parca = new byte[65536];
                    int n;
                    while ((n = in.read(parca)) != -1) {
                        if (istek.durum() != 0) return;
                        out.write(parca, 0, n);
                    }
                    out.flush();
                }
                istek.bitir(1);
            } catch (IOException | RuntimeException e) { istek.bitir(-1); }
        }, "KorantYedek").start();
    }

    // Geciken belge sağlayıcısı Activity veya Fragment nesnesini tutmasın.
    private static void oku(ContentResolver resolver, Uri uri, CancellationSignal sinyal,
                            BelgeOkuma okuma, int sinir) {
        new Thread(() -> okuma.oku(() -> {
            AssetFileDescriptor fd = resolver.openAssetFileDescriptor(uri, "r", sinyal);
            if (fd == null) throw new IOException();
            try { return fd.createInputStream(); }
            catch (IOException | RuntimeException e) { fd.close(); throw e; }
        }, sinir), "KorantDosya").start();
    }

    private void kapat(int sonuc) {
        yanit = true;
        if (sonuc != 0) okuma.bitir(sonuc);
        if (getFragmentManager() != null)
            getFragmentManager().beginTransaction().remove(this).commitAllowingStateLoss();
    }

    @Override public void onDestroy() {
        if (!yanit) okuma.bitir(-2);
        super.onDestroy();
    }

    public void vazgec() {
        okuma.iptal(sinyal::cancel);
        new Handler(Looper.getMainLooper()).post(() -> { if (!yanit) kapat(-2); });
    }

    public int durum() { return okuma.durum(); }
    public byte[] al() { return okuma.al(); }
}

// İptal, geç gelen açılış/okuma sonucu veya kapatma hatası ile geri alınamaz.
final class BelgeOkuma {
    interface Kaynak { InputStream ac() throws IOException; }
    private volatile int durum;
    private byte[] veri;
    private InputStream acik;
    private boolean basladi;

    int durum() { return durum; }

    synchronized void bitir(int kod) {
        if (durum == 0) durum = kod;
    }

    synchronized byte[] al() {
        byte[] b = veri;
        veri = null;
        return b;
    }

    void iptal(Runnable durdur) {
        final InputStream in;
        synchronized (this) {
            if (durum < 0) return;
            veri = null;
            durum = -2;
            if (!basladi) return;
            in = acik;
        }
        // Android sağlayıcısının cancel veya close çağrısı ana iş parçacığını bekletmesin.
        new Thread(() -> {
            try { durdur.run(); } catch (RuntimeException e) { }
            if (in != null) try { in.close(); } catch (IOException | RuntimeException e) { }
        }, "KorantDosyaIptal").start();
    }

    void oku(Kaynak kaynak, int sinir) {
        synchronized (this) {
            if (basladi || durum != 0) return;
            basladi = true;
        }
        try {
            byte[] sonuc;
            try (InputStream in = kaynak.ac()) {
                if (in == null) throw new IOException();
                synchronized (this) {
                    if (durum != 0) return;
                    acik = in;
                }
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                byte[] buf = new byte[16384];
                while (durum == 0) {
                    int n = in.read(buf);
                    if (n == -1) break;
                    if (n == 0) throw new IOException();
                    if (n > sinir - out.size()) { bitir(-3); return; }
                    out.write(buf, 0, n);
                }
                if (durum != 0) return;
                sonuc = out.toByteArray();
            }
            synchronized (this) {
                if (durum != 0) return;
                veri = sonuc;
                durum = 1;
            }
        } catch (IOException | RuntimeException e) { bitir(-1); }
        finally { synchronized (this) { acik = null; basladi = false; } }
    }
}
