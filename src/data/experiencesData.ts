export interface Experience {
  id: string;
  company: string;
  role: string;
  period: string;
  description: string;
  highlights: string[];
  images: string[];
  category: 'transport' | 'government' | 'media' | 'certification' | 'trade';
}

export const experiencesData: Experience[] = [
  {
    id: 'haryanto-motor',
    company: 'PT. Haryanto Motor Indonesia',
    role: 'Security & Operations Support',
    period: '2022 - 2024',
    description: 'Bertugas sebagai bagian tim keamanan di PT. Haryanto Motor Indonesia, perusahaan transportasi bus terkemuka. Bertanggung jawab dalam pengawasan keamanan operasional, koordinasi keselamatan penumpang, dan mendukung kelancaran layanan transportasi antar kota. Pengalaman ini mengasah kemampuan dalam manajemen keselamatan, komunikasi tim, dan prosedur operasional standar industri transportasi.',
    highlights: [
      'Pengawasan keamanan operasional bus',
      'Koordinasi keselamatan penumpang',
      'Implementasi SOP keamanan transportasi',
      'Manajemen situasi darurat'
    ],
    images: [
      '/src/assets/experiences/PT. HARYANTO MOTOR INDONESIA/1647142948065.jpg',
      '/src/assets/experiences/PT. HARYANTO MOTOR INDONESIA/IMG-20261029-WA0004.jpg',
      '/src/assets/experiences/PT. HARYANTO MOTOR INDONESIA/WhatsApp Image 2026-10-30 at 23.49.20.jpeg'
    ],
    category: 'transport'
  },
  {
    id: 'prokopim-bandung',
    company: 'PROKOPIM SETDA Kabupaten Bandung',
    role: 'Program Support & Documentation',
    period: '2025',
    description: 'Terlibat dalam kolaborasi dengan Dinas Koperasi, Usaha Kecil, Menengah, Perindustrian dan Perdagangan (PROKOPIM) Sekretariat Daerah Kabupaten Bandung. Mendukung program pemberdayaan UMKM dan pengembangan ekonomi kreatif daerah melalui dokumentasi kegiatan, koordinasi acara, dan fasilitasi komunikasi antara pelaku usaha dengan pemerintah daerah. Pengalaman ini memperkuat pemahaman tentang tata kelola pemerintahan dan pengembangan ekonomi lokal.',
    highlights: [
      'Dokumentasi program pemberdayaan UMKM',
      'Koordinasi acara pemerintah daerah',
      'Fasilitasi komunikasi stakeholder',
      'Dukungan pengembangan ekonomi kreatif'
    ],
    images: [
      '/src/assets/experiences/PROKOPIM SETDA KABUPATEN BANDUNG/WhatsApp Image 2025-03-14 at 23.54.54.jpeg',
      '/src/assets/experiences/PROKOPIM SETDA KABUPATEN BANDUNG/WhatsApp Image 2026-11-02 at 22.51.56.jpeg',
      '/src/assets/experiences/PROKOPIM SETDA KABUPATEN BANDUNG/WhatsApp Image 2026-11-02 at 23.12.28.jpeg'
    ],
    category: 'government'
  },
  {
    id: 'oncam-media',
    company: 'ONCAM Media Creative',
    role: 'Production & Event Management',
    period: '2026',
    description: 'Bergabung dengan ONCAM Media Creative sebagai bagian dari tim produksi dan event management. Terlibat dalam pelaksanaan Festival 68 Komunitas dan berbagai acara skala besar lainnya. Bertanggung jawab dalam koordinasi teknis, manajemen crew, serta memastikan kelancaran produksi media dan pelaksanaan event. Pengalaman ini mengembangkan kemampuan dalam produksi konten, manajemen acara, teamwork, dan problem-solving di lingkungan kreatif yang dinamis.',
    highlights: [
      'Koordinasi teknis produksi media',
      'Manajemen crew dan equipment',
      'Pelaksanaan Festival 68 Komunitas',
      'Event management skala besar'
    ],
    images: [
      '/src/assets/experiences/ONCAM MEDIA CREATIVE/WhatsApp Image 2026-10-30 at 23.59.17.jpeg',
      '/src/assets/experiences/ONCAM MEDIA CREATIVE/WhatsApp Image 2026-10-30 at 23.58.34.jpeg',
      '/src/assets/experiences/ONCAM MEDIA CREATIVE/IMG-20261029-WA0003.jpg'
    ],
    category: 'media'
  },
  {
    id: 'mutu-mutiara',
    company: 'PT. Mutu Mutiara Sertifikasi',
    role: 'K3 Inspector & Safety Auditor',
    period: '2026',
    description: 'Berpartisipasi dalam proyek sertifikasi dan audit keselamatan kerja bersama PT. Mutu Mutiara Sertifikasi, lembaga sertifikasi sistem manajemen terkemuka. Terlibat dalam inspeksi lapangan, dokumentasi prosedur K3 (Kesehatan dan Keselamatan Kerja), serta penilaian kepatuhan standar ISO di berbagai industri. Pengalaman ini memperdalam pemahaman tentang manajemen risiko, audit sistem, regulasi keselamatan kerja, dan implementasi standar mutu internasional.',
    highlights: [
      'Inspeksi lapangan K3',
      'Audit sistem manajemen ISO',
      'Dokumentasi prosedur keselamatan',
      'Penilaian kepatuhan regulasi'
    ],
    images: [
      '/src/assets/experiences/PT. MUTU MUTIARA SERTIFIKASI/IMG_20261113_160242.jpg',
      '/src/assets/experiences/PT. MUTU MUTIARA SERTIFIKASI/IMG-20260921-WA0049.jpg',
      '/src/assets/experiences/PT. MUTU MUTIARA SERTIFIKASI/IMG-20260912-WA0019.jpg'
    ],
    category: 'certification'
  },
  {
    id: 'rosalia-indah',
    company: 'PT. Rosalia Indah Transport',
    role: 'Operations & Fleet Coordinator',
    period: '2025 - 2026',
    description: 'Berkontribusi di PT. Rosalia Indah Transport, salah satu perusahaan transportasi bus terbesar di Indonesia. Terlibat dalam operasional, inspeksi armada, dan koordinasi layanan transportasi jarak jauh. Mendukung penerapan standar keselamatan penumpang, pemeliharaan kualitas layanan, dan dokumentasi perjalanan antar kota. Pengalaman ini mengembangkan kompetensi dalam logistik transportasi, customer service excellence, dan manajemen operasional skala besar.',
    highlights: [
      'Koordinasi operasional armada bus',
      'Inspeksi standar keselamatan',
      'Manajemen layanan antar kota',
      'Dokumentasi perjalanan'
    ],
    images: [
      '/src/assets/experiences/PT. ROSALIA INDAH TRANSPORT/Screenshot 2026-11-05 105752.jpg',
      '/src/assets/experiences/PT. ROSALIA INDAH TRANSPORT/1790518183652-01a0e332-f0dd-7d59-87cb-533770b01b31.webp',
      '/src/assets/experiences/PT. ROSALIA INDAH TRANSPORT/IMG_20251021_152446_591.jpg'
    ],
    category: 'transport'
  },
  {
    id: 'rosalia-express',
    company: 'PT. Rosalia Express',
    role: 'Business Development & Partnership',
    period: '2025',
    description: 'Menjalin kemitraan dengan PT. Rosalia Express untuk pengembangan jaringan distribusi dan layanan logistik ekspress. Terlibat dalam negosiasi kerjasama, koordinasi operasional dengan mitra agen, serta evaluasi efektivitas layanan pengiriman. Bertanggung jawab dalam dokumentasi kontrak, monitoring pencapaian target, dan membangun hubungan bisnis yang berkelanjutan. Pengalaman ini meningkatkan kemampuan dalam business development, negosiasi, dan manajemen kemitraan strategis.',
    highlights: [
      'Negosiasi kerjasama bisnis',
      'Koordinasi dengan mitra agen',
      'Evaluasi layanan logistik',
      'Manajemen kontrak kemitraan'
    ],
    images: [
      '/src/assets/experiences/PT. ROSALIA EXPRESS/WhatsApp Image 2025-11-13 at 14.19.47.jpeg',
      '/src/assets/experiences/PT. ROSALIA EXPRESS/IMG-20251023-WA0030.jpg',
      '/src/assets/experiences/PT. ROSALIA EXPRESS/IMG_20251202_141822_067.jpg'
    ],
    category: 'transport'
  },
  {
    id: 'amanah-mulia',
    company: 'PT. Amanah Mulia Niaga',
    role: 'Marketing & Stakeholder Relations',
    period: '2026',
    description: 'Menjalin kolaborasi dengan PT. Amanah Mulia Niaga dalam bidang perdagangan dan distribusi produk. Mendukung kegiatan promosi, koordinasi dengan stakeholder, dan pengembangan strategi pemasaran. Pengalaman ini memberikan wawasan tentang manajemen rantai pasok, strategi penjualan, dan membangun relasi bisnis yang saling menguntungkan.',
    highlights: [
      'Koordinasi stakeholder',
      'Strategi pemasaran produk',
      'Manajemen rantai pasok',
      'Pengembangan relasi bisnis'
    ],
    images: [
      '/src/assets/experiences/PT. AMANAH MULIA NIAGA/IMG_20261110_160435_131.jpg'
    ],
    category: 'trade'
  }
];

// Helper untuk filter by category
export const getExperiencesByCategory = (category: Experience['category']) => {
  return experiencesData.filter(exp => exp.category === category);
};

// Helper untuk get experience by id
export const getExperienceById = (id: string) => {
  return experiencesData.find(exp => exp.id === id);
};
