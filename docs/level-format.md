# Format Data Level

Field wajib: `id`, `title`, `mode`, `modeLabel`, `objective`, `nodes`, `edges`, `scoring`, dan `conceptSummary`.

## Node
Setiap node memiliki `id`, `label`, `x`, dan `y`. Koordinat `x` dan `y` menggunakan rentang 0–1.

## Edge
Setiap edge memiliki `from` dan `to` yang merujuk ke ID node.

## Scoring
`threeStars` dan `twoStars` berisi batas jumlah langkah. Hasil di atas batas dua bintang mendapat satu bintang.

## Field khusus
- Tree: `optimalOrder`.
- BFS: `startNode` dan `targetNode`.
