# Ghostscript Binary — Windows

Tempatkan file `gswin64c.exe` di direktori ini untuk bundling ke dalam aplikasi.

## Download Ghostscript

Unduh Ghostscript dari: https://ghostscript.com/releases/gsdnld.html

Pilih versi **64-bit** untuk Windows (contoh: `gs10.03.1w64.exe`).

Setelah install, copy binary dari:
```
C:\Program Files\gs\gsX.XX.X\bin\gswin64c.exe
```

ke direktori ini:
```
ghostscript/win/gswin64c.exe
```

## Fallback

Jika binary tidak di-bundle, aplikasi akan mencari Ghostscript di:
1. Environment variable `GHOSTSCRIPT_PATH`
2. Direktori ini (bundled)
3. PATH sistem (`gswin64c` command)

Jika tidak ditemukan, aplikasi akan menampilkan dialog error dengan instruksi instalasi.
