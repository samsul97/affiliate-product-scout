import type { ComplaintVocabulary } from './types'

export const id: ComplaintVocabulary = {
  reassurance:
    /(tidak ada|tdk ada|ga ada|gak ada|nggak ada|tanpa|aman,? tidak)\s+[\w ]{0,15}?(kerusakan|rusak|pecah|cacat|lecet|penyok|retak|bocor)\w*/gi,
  product: {
    size: /kekecilan|kebesaran|kecil banget|lebih kecil|(tidak|ga|gak|nggak) sesuai|beda (dengan|dgn|sama|dari) (foto|gambar|video|iklan|deskripsi)/i,
    quality: /tipis|ringkih|mudah patah|getas|murahan|\bkw\b|palsu|jelek/i,
    damaged: /pecah|rusak|penyok|retak|bocor|cacat|patah/i,
    'does not work': /(tidak|ga|gak|kurang) berfungsi|(tidak|ga|gak) nyala|mati total|macet/i,
    incomplete: /hilang|(tidak|ga|gak) lengkap|kurang (satu|1|baut|sekrup)/i,
  },
  service: {
    shop: /penjual|seller|pembatalan|dibatalkan|slow respon|respon lambat/i,
    delivery: /pengiriman lama|telat|kurir/i,
  },
}
