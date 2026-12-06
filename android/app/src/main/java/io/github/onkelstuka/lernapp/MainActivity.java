package io.github.onkelstuka.lernapp;

import android.Manifest;
import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.util.Base64;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.Locale;

/**
 * Lern-App als echte Android-App: zeigt die Web-App ohne Browser an.
 * Vorlesen (TextToSpeech), Spracherkennung (SpeechRecognizer) und Speichern (Galerie-Ordner „Lern-App“)
 * laufen über Android und werden der Web-App als window.LernAppNative angeboten.
 */
public class MainActivity extends Activity {
    private static final String START_URL = "https://onkelstuka-droid.github.io/Lern-App-Klasse-1-6/?app=1";
    private static final String OFFLINE_URL = "file:///android_asset/index.html";
    private static final int REQ_MIC = 11, REQ_STORAGE = 12, REQ_FILE = 13;

    private WebView web;
    private TextToSpeech tts;
    private boolean ttsReady = false;
    private SpeechRecognizer sr;
    private String pendingLang = null;
    private ValueCallback<Uri[]> fileCallback;
    private boolean loadedOffline = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        web = new WebView(this);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(true);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setTextZoom(100);
        web.addJavascriptInterface(new Bridge(), "LernAppNative");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                // kein Internet und noch nichts gespeichert: mitgelieferte Version zeigen
                if (request.isForMainFrame() && !loadedOffline) { loadedOffline = true; view.loadUrl(OFFLINE_URL); }
            }
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                if ("onkelstuka-droid.github.io".equals(u.getHost()) || "file".equals(u.getScheme())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { /* nichts */ }
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> cb, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = cb;
                try { startActivityForResult(params.createIntent(), REQ_FILE); } catch (Exception e) { fileCallback = null; return false; }
                return true;
            }
            @Override
            public void onPermissionRequest(PermissionRequest request) { request.deny(); }
        });
        tts = new TextToSpeech(this, status -> {
            if (status == TextToSpeech.SUCCESS) {
                int r = tts.setLanguage(Locale.GERMANY);
                if (r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED) tts.setLanguage(Locale.GERMAN);
                ttsReady = true;
            }
        });
        web.setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
        if (savedInstanceState != null) web.restoreState(savedInstanceState);
        else web.loadUrl(START_URL);
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        web.saveState(outState);
    }

    /** Handy-Knöpfe (Navigationsleiste) aus-/einblenden – in Spielen und beim Malen im ganzen Bildschirm.
        Wischen vom unteren Rand zeigt sie kurz wieder an. */
    private boolean immersiveOn = false;
    private void applyImmersive() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c == null) return;
            if (immersiveOn) {
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                c.hide(WindowInsets.Type.navigationBars());
            } else c.show(WindowInsets.Type.navigationBars());
        } else {
            getWindow().getDecorView().setSystemUiVisibility(immersiveOn
                ? View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                : View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus && immersiveOn) applyImmersive();
    }

    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack(); else super.onBackPressed();
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (tts != null) tts.stop();
        if (sr != null) sr.cancel();
    }

    @Override
    protected void onDestroy() {
        if (tts != null) tts.shutdown();
        if (sr != null) sr.destroy();
        web.destroy();
        super.onDestroy();
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == REQ_FILE && fileCallback != null) {
            fileCallback.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(resultCode, data));
            fileCallback = null;
        }
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(requestCode, permissions, results);
        boolean ok = results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED;
        if (requestCode == REQ_MIC) {
            if (ok && pendingLang != null) startRecognizer(pendingLang);
            else js("window.__nativeSR&&__nativeSR.onError('not_granted')");
            pendingLang = null;
        }
        if (requestCode == REQ_STORAGE && ok) toast("Danke! Tippe nochmal auf Speichern.");
    }

    private void js(String code) {
        web.post(() -> web.evaluateJavascript(code, null));
    }

    private void toast(String msg) {
        runOnUiThread(() -> Toast.makeText(this, msg, Toast.LENGTH_SHORT).show());
    }

    /* ---------- Spracherkennung ---------- */
    private void startRecognizer(String lang) {
        if (!SpeechRecognizer.isRecognitionAvailable(this)) { js("window.__nativeSR&&__nativeSR.onError('unavailable')"); return; }
        if (sr == null) {
            sr = SpeechRecognizer.createSpeechRecognizer(this);
            sr.setRecognitionListener(new RecognitionListener() {
                boolean heard = false;
                @Override public void onReadyForSpeech(Bundle b) { heard = false; js("window.__nativeSR&&__nativeSR.onStart()"); }
                @Override public void onBeginningOfSpeech() {}
                @Override public void onRmsChanged(float v) {}
                @Override public void onBufferReceived(byte[] b) {}
                @Override public void onEndOfSpeech() {}
                @Override public void onError(int code) {
                    boolean quiet = code == SpeechRecognizer.ERROR_NO_MATCH || code == SpeechRecognizer.ERROR_SPEECH_TIMEOUT || code == SpeechRecognizer.ERROR_CLIENT;
                    if (code == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS) js("window.__nativeSR&&__nativeSR.onError('not_granted')");
                    else if (!quiet) js("window.__nativeSR&&__nativeSR.onError('upstream_error')");
                    js("window.__nativeSR&&__nativeSR.onEnd(false)");
                }
                @Override public void onResults(Bundle b) {
                    ArrayList<String> r = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                    if (r != null && !r.isEmpty()) {
                        js("window.__nativeSR&&__nativeSR.onFinal(" + JSONObject.quote(r.get(0)) + "," + new JSONArray(r).toString() + ")");
                        js("window.__nativeSR&&__nativeSR.onEnd(true)");
                    } else js("window.__nativeSR&&__nativeSR.onEnd(false)");
                }
                @Override public void onPartialResults(Bundle b) {
                    ArrayList<String> r = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                    if (r != null && !r.isEmpty() && r.get(0).length() > 0) js("window.__nativeSR&&__nativeSR.onPartial(" + JSONObject.quote(r.get(0)) + ")");
                }
                @Override public void onEvent(int t, Bundle b) {}
            });
        }
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang);
        i.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
        i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 3);
        sr.startListening(i);
    }

    /* ---------- Speichern ---------- */
    private boolean needStoragePermission() {
        if (Build.VERSION.SDK_INT >= 29) return false;
        if (checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) == PackageManager.PERMISSION_GRANTED) return false;
        runOnUiThread(() -> requestPermissions(new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE}, REQ_STORAGE));
        return true;
    }

    private boolean writeMedia(byte[] data, String name, String mime, boolean image) {
        try {
            if (Build.VERSION.SDK_INT >= 29) {
                ContentValues v = new ContentValues();
                v.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
                v.put(MediaStore.MediaColumns.MIME_TYPE, mime);
                v.put(MediaStore.MediaColumns.RELATIVE_PATH, image ? Environment.DIRECTORY_PICTURES + "/Lern-App" : Environment.DIRECTORY_DOWNLOADS + "/Lern-App");
                Uri col = image ? MediaStore.Images.Media.EXTERNAL_CONTENT_URI : MediaStore.Downloads.EXTERNAL_CONTENT_URI;
                Uri uri = getContentResolver().insert(col, v);
                if (uri == null) return false;
                try (OutputStream os = getContentResolver().openOutputStream(uri)) { os.write(data); }
                return true;
            }
            File dir = new File(Environment.getExternalStoragePublicDirectory(image ? Environment.DIRECTORY_PICTURES : Environment.DIRECTORY_DOWNLOADS), "Lern-App");
            if (!dir.exists() && !dir.mkdirs()) return false;
            File f = new File(dir, name);
            try (FileOutputStream os = new FileOutputStream(f)) { os.write(data); }
            sendBroadcast(new Intent(Intent.ACTION_MEDIA_SCANNER_SCAN_FILE, Uri.fromFile(f)));
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    /** Was die Web-App aufrufen kann (window.LernAppNative) */
    class Bridge {
        @JavascriptInterface public boolean isApp() { return true; }
        @JavascriptInterface public void immersive(boolean on) { runOnUiThread(() -> { immersiveOn = on; applyImmersive(); }); }
        /** Bau-Nummer der App-Hülle (versionCode) – die Web-App vergleicht sie mit dem neuesten Release */
        @JavascriptInterface public int appBuild() {
            try { return (int) getPackageManager().getPackageInfo(getPackageName(), 0).getLongVersionCode(); } catch (Exception e) { return 0; }
        }
        /** Text über das Teilen-Menü von Android verschicken (z. B. WhatsApp) */
        @JavascriptInterface public void shareText(String text) {
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_SEND);
                i.setType("text/plain");
                i.putExtra(Intent.EXTRA_TEXT, text);
                try { startActivity(Intent.createChooser(i, "Lern-App schicken")); } catch (Exception e) { toast("Teilen geht hier leider nicht."); }
            });
        }
        /** Link im Browser öffnen (z. B. neue App-Version herunterladen) */
        @JavascriptInterface public void openUrl(String url) {
            runOnUiThread(() -> { try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception e) { toast("Konnte den Link nicht öffnen."); } });
        }
        @JavascriptInterface public boolean ttsReady() { return ttsReady; }
        @JavascriptInterface public void speak(String text, float rate, float pitch) {
            if (!ttsReady) return;
            tts.setLanguage(Locale.GERMANY);
            tts.setSpeechRate(rate);
            tts.setPitch(pitch);
            tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "lernapp");
        }
        /** Vorlesen in einer Sprache (de-DE / en-US); add = hinten anhängen statt abbrechen (für Deutsch + Englisch gemischt) */
        @JavascriptInterface public void speakLang(String text, float rate, float pitch, String lang, boolean add) {
            if (!ttsReady) return;
            tts.setLanguage(lang != null && lang.startsWith("en") ? Locale.US : Locale.GERMANY);
            tts.setSpeechRate(rate);
            tts.setPitch(pitch);
            tts.speak(text, add ? TextToSpeech.QUEUE_ADD : TextToSpeech.QUEUE_FLUSH, null, "lernapp" + System.nanoTime());
        }
        @JavascriptInterface public void stopSpeak() { if (tts != null) tts.stop(); }
        @JavascriptInterface public boolean canListen() { return SpeechRecognizer.isRecognitionAvailable(MainActivity.this); }
        @JavascriptInterface public void startListening(String lang) {
            runOnUiThread(() -> {
                if (tts != null) tts.stop();
                if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                    pendingLang = lang;
                    requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQ_MIC);
                    return;
                }
                startRecognizer(lang);
            });
        }
        @JavascriptInterface public void stopListening() { runOnUiThread(() -> { if (sr != null) sr.stopListening(); }); }
        @JavascriptInterface public boolean saveImage(String base64, String name) {
            if (needStoragePermission()) return false;
            String mime = name.endsWith(".png") ? "image/png" : "image/jpeg";
            return writeMedia(Base64.decode(base64, Base64.DEFAULT), name, mime, true);
        }
        @JavascriptInterface public boolean saveFile(String base64, String name, String mime) {
            if (needStoragePermission()) return false;
            return writeMedia(Base64.decode(base64, Base64.DEFAULT), name, mime, false);
        }
    }
}
