// catalog.js — everything that can come out of the ice, the three holes, and the gear.
// Prices are what Bu Warung pays at the stall, in rupiah. Zonk items are the comedy
// spine of the day: the log fills with junk long before the jackpot fish shows up.

export const CATCHES = {
  sepatuBot: {
    id: 'sepatuBot', name: 'Sepatu Bot + Kaos Kaki', kind: 'zonk', price: 500,
    weightKg: 0.8, fight: 0.25, color: '#3f7a4e',
    quip: 'Sepatu bot. Plus kaos kaki. Lengkap sudah penderitaan.',
  },
  kantongKopi: {
    id: 'kantongKopi', name: 'Kantong Kopi Basah', kind: 'zonk', price: 1500,
    weightKg: 1.2, fight: 0.3, color: '#8a5a33',
    quip: 'Kantong kopi. Isinya... air danau. Zonk.',
  },
  ketel: {
    id: 'ketel', name: 'Ketel Warung Hilang', kind: 'zonk', price: 3000,
    weightKg: 1.6, fight: 0.4, color: '#9aa3ad',
    quip: 'Ketel Bu Warung yang hilang sejak 2019!',
  },
  nila: {
    id: 'nila', name: 'Nila Danau', kind: 'fish', price: 9000,
    weightKg: 0.9, fight: 0.7, color: '#5b8fa8',
    quip: 'Nila! Akhirnya yang bisa digoreng.',
  },
  lele: {
    id: 'lele', name: 'Lele Kumis Panjang', kind: 'fish', price: 14000,
    weightKg: 1.8, fight: 1.0, color: '#4a4e69',
    quip: 'Lele kumisnya lebih panjang dari senarku.',
  },
  mas: {
    id: 'mas', name: 'Ikan Mas Gemuk', kind: 'fish', price: 24000,
    weightKg: 2.4, fight: 1.25, color: '#e0a458',
    quip: 'Ikan mas gemuk! Warung pasti senang.',
  },
  pohonNatal: {
    id: 'pohonNatal', name: 'IKAN POHON NATAL LANGKA', kind: 'jackpot', price: 90000,
    weightKg: 3.1, fight: 1.7, color: '#2e8b57',
    quip: 'IKAN POHON NATAL! Udah dihias, tinggal colok lampu!',
  },
};

// Three holes in the ice. Where you sit changes what bites: junk near the stall,
// real fish mid-lake, and the deep shade under the coffee tree hides the jackpot.
export const SPOTS = [
  {
    id: 'warung', name: 'Dekat Warung', x: 330,
    blurb: 'Hangat, dekat kopi. Isinya sampah warung.',
    table: [
      { id: 'sepatuBot', weight: 34 }, { id: 'kantongKopi', weight: 26 },
      { id: 'ketel', weight: 14 }, { id: 'nila', weight: 20 }, { id: 'lele', weight: 6 },
    ],
  },
  {
    id: 'tengah', name: 'Tengah Danau', x: 640,
    blurb: 'Angin kencang. Ikan beneran lewat sini.',
    table: [
      { id: 'sepatuBot', weight: 14 }, { id: 'kantongKopi', weight: 10 },
      { id: 'nila', weight: 34 }, { id: 'lele', weight: 26 }, { id: 'mas', weight: 16 },
    ],
  },
  {
    id: 'pohonKopi', name: 'Bawah Pohon Kopi', x: 950,
    blurb: 'Gelap dan dalam. Katanya ada yang berornamen.',
    table: [
      { id: 'sepatuBot', weight: 12 }, { id: 'kantongKopi', weight: 10 },
      { id: 'nila', weight: 26 }, { id: 'lele', weight: 30 }, { id: 'mas', weight: 18 },
      { id: 'pohonNatal', weight: 3 },
    ],
  },
];

export const BAITS = [
  { id: 'cacing', name: 'Cacing Tanah', cost: 0, rareBoost: 1, blurb: 'Gratis. Digali sendiri, bangga.' },
  { id: 'kopi', name: 'Umpan Kopi Robusta', cost: 2000, rareBoost: 2.2, blurb: 'Ikan langka doyan kopi. Rp2.000/lempar.' },
];

export const UPGRADES = [
  { id: 'senar', name: 'Senar Kuat', cost: 15000, blurb: 'Tension maksimum +40. Anti putus.' },
  { id: 'bor', name: 'Bor Es Turbo', cost: 10000, blurb: 'Gigitan datang 40% lebih cepat.' },
];

export const DAY_CASTS = 10;          // casts before the stall closes
export const DAY_TARGET = 150000;     // rupiah that makes the day legendary
export const RIVAL_NAME = 'Bang Mahkota';

export function rupiah(n) {
  return 'Rp' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
