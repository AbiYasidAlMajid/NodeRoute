# Format Data Level NodeRoute

## Field umum wajib

Setiap level harus memiliki:

- `id`: ID level yang unik.
- `title`: judul level.
- `mode`: `preorder` atau `bfs`.
- `modeLabel`: label mode di antarmuka.
- `objective`: tujuan permainan.
- `nodes`: daftar node.
- `edges`: daftar edge.
- `scoring`: konfigurasi bintang.
- `conceptSummary`: ringkasan pembelajaran.

## Node

Setiap node memiliki:

- `id`: ID unik.
- `label`: teks yang tampil.
- `x`: posisi horizontal dari 0 sampai 1.
- `y`: posisi vertikal dari 0 sampai 1.

## Edge

Setiap edge memiliki:

- `from`: ID node pertama.
- `to`: ID node kedua.

Edge tidak boleh:

- merujuk node yang tidak tersedia;
- menghubungkan node ke dirinya sendiri;
- menduplikasi edge lain.

## Level pre-order

Level pre-order harus memiliki `optimalOrder`.

`optimalOrder` harus:

- memuat semua node;
- menggunakan ID node yang valid;
- tidak memiliki node duplikat.

Konfigurasi skor:

- `threeStarsMaxDeviations`;
- `twoStarsMaxDeviations`.

## Level BFS

Level BFS harus memiliki:

- `startNode`;
- `targetNode`.

Start dan target:

- harus tersedia dalam daftar node;
- harus berbeda;
- harus memiliki jalur penghubung.

## Scoring BFS

Level BFS menggunakan penilaian berdasarkan ketepatan eksplorasi dan penggunaan petunjuk:

- `threeStarsMaxInvalidAttempts`: jumlah maksimum percobaan keliru untuk tiga bintang;
- `twoStarsMaxInvalidAttempts`: jumlah maksimum percobaan keliru untuk dua bintang;
- `twoStarsMaxHints`: jumlah maksimum petunjuk untuk dua bintang.

Contoh:

```json
{
  "scoring": {
    "threeStarsMaxInvalidAttempts": 0,
    "twoStarsMaxInvalidAttempts": 2,
    "twoStarsMaxHints": 2
  }
}

## Validasi

Jalankan pemeriksaan data dengan:

`npm test`

Level yang tidak valid akan ditolak sebelum masuk ke game engine.