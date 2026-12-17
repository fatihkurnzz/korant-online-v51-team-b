package oyun.korant.kayit;

import android.app.Activity;
import android.app.Fragment;
import android.content.ContentResolver;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;

// Yalnız sistem seçicisinde oyuncunun açtığı belge. Kalıcı izin, dosya yolu ve günlük yok.
public final class KorantDosya extends Fragment {
    private static final int SEC = 51;
    private volatile int durum;
    private byte[] veri;
    private int sinir;
    private boolean yanit;

    public static Object sec(Object host, int sinir) {
        final Activity a = (Activity)host;
        final KorantDosya f = new KorantDosya();
        f.sinir = sinir;
        a.runOnUiThread(() -> {
            try {
                a.getFragmentManager().beginTransaction().add(f, "KorantDosya").commit();
            } catch (RuntimeException e) { f.durum = -1; }
        });
        return f;
    }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        // Süreç yeniden kurulmuşsa eski seçimi canlandırma.
        if (state != null || sinir <= 0) { kapat(-2); return; }
        setRetainInstance(true);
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
        if (result != Activity.RESULT_OK) { kapat(-2); return; }
        final Uri uri = data == null ? null : data.getData();
        if (uri == null || !"content".equals(uri.getScheme()) || getActivity() == null) {
            kapat(-1);
            return;
        }
        final ContentResolver resolver = getActivity().getContentResolver();
        kapat(0);
        new Thread(() -> {
            try (InputStream in = resolver.openInputStream(uri);
                 ByteArrayOutputStream out = new ByteArrayOutputStream()) {
                if (in == null) throw new IOException();
                byte[] buf = new byte[16384];
                int n;
                while ((n = in.read(buf)) != -1) {
                    if (n > sinir - out.size()) { durum = -3; return; }
                    out.write(buf, 0, n);
                }
                veri = out.toByteArray();
                durum = 1;
            } catch (IOException | RuntimeException e) { durum = -1; }
        }, "KorantDosya").start();
    }

    private void kapat(int sonuc) {
        yanit = true;
        durum = sonuc;
        if (getFragmentManager() != null)
            getFragmentManager().beginTransaction().remove(this).commitAllowingStateLoss();
    }

    @Override public void onDestroy() {
        if (!yanit) durum = -2;
        super.onDestroy();
    }

    public int durum() { return durum; }
    public byte[] al() {
        byte[] b = veri;
        veri = null;
        return b;
    }
}
