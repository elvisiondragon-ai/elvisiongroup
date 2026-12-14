// ==================================================================================
// 1. FREE PRODUK DIGITAL ada di send-ebooks-free
// 2. SUbscription bulanan dan fisik di send-payment-email
// 3. Khusus Ebook Paid ada di send-ebooks-email
//
// KHUSUS EBOOK PAID DISINI
// PRODUK FISIK DAN SUBSCRIPTION DI send-payment-email JANGAN DISINI
// ==================================================================================

import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type"
};

// Mailketing API configuration
const MAILKETING_API_URL = Deno.env.get('MAILKETING_API_URL') || 'https://api.mailketing.co.id/api/v1';
const MAILKETING_API_KEY = Deno.env.get('MAILKETING_API_KEY');
const LIST_ID = '80713'; // Default List ID

// WhatsApp API Configuration (WAPI)
const WAPI_TOKEN = Deno.env.get('WAPI_TOKEN') || "rvpwk8dkih9m";
const WAPI_URL = Deno.env.get('WAPI_URL') || "https://api.elvisiongroup.com/api/send";
const WAPI_SESSION = Deno.env.get('WAPI_SESSION') || "renata";

// --- PRODUCT CONFIGURATION ---
const PRODUCT_TEMPLATES: Record<string, any> = {

  'raja_ranjang': {
    subject: "Akses Download: Ebook Universal Raja Ranjang",
    downloadLink: "https://drive.google.com/drive/folders/1g35DL8wAap-FWWyCrvu6pMzD_8viCXM1?usp=sharing",
    color: "#C9991A",
    accentColor: "#FFFFFF",
    title: "Akses Raja Ranjang Diaktifkan",
    description: "Terima kasih! Pembayaran Anda sukses. Panduan Keintiman Raja Ranjang kini siap diunduh.",
    instructions: [
      "Buka link download yang telah kami sediakan.",
      "Simpan file Ebook PDF ke perangkat Anda.",
      "Pelajari, praktikkan, dan biarkan keajaibannya bekerja."
    ],
    lang: "id"
  },
  'ebook_diet': {
    subject: "Akses Diet: Program Diet eL-Vision Anda",
    downloadLink: "https://docs.google.com/document/d/1Xy--tVqilrJ-YNeQXXc9OjiDvmDCC_4l/edit?usp=sharing&ouid=105986209873893322274&rtpof=true&sd=true",
    color: "#4CAF50",
    title: "Program Diet Dimulai!",
    description: "Terima kasih telah bergabung. Panduan lengkap diet Anda siap diakses.",
    instructions: [
      "Baca panduan pola makan dengan teliti.",
      "Siapkan bahan makanan sesuai daftar belanja.",
      "Mulai jurnal harian Anda besok pagi."
    ],
    lang: "id"
  },
  'ebook_elvision': {
    subject: "Download: Ebook eL Vision Premium",
    downloadLink: "https://drive.google.com/drive/folders/17yvGGDVqT4BbymvKsTXZhoU_XKM4qD3S?usp=sharing",
    color: "#2196F3",
    title: "Akses Ebook Terbuka",
    description: "Selamat! Anda kini memiliki akses ke perpustakaan pengetahuan eL Vision.",
    instructions: [
      "Unduh ebook ke perangkat Anda.",
      "Pelajari materi dasar terlebih dahulu."
    ],
    lang: "id"
  },
  'ebook_health20': {
    subject: "Akses Download: Protokol Pemulihan Kesehatan Anda",
    downloadLink: "https://drive.google.com/drive/folders/1E2iYI6JLtZ73F3jggHEHkke6IniRWaxB?usp=sharing",
    color: "#004d40",
    title: "Mulai Perjalanan Kesembuhan",
    description: "Terima kasih atas kepercayaan Anda. Folder ini berisi Ebook dan Terapi Audio untuk pemulihan.",
    instructions: [
      "Dengarkan audio setiap malam sebelum tidur (wajib earphone).",
      "Baca ebook untuk protokol diet.",
      "Lakukan konsisten minimal 21 hari."
    ],
    lang: "id"
  },
  'ebook_percayadiri': {
    subject: "Akses Download: Paket Pria Alpha Anda",
    downloadLink: "https://drive.google.com/drive/folders/1P4wdc44vaPquxw6vL2OpmQcENZeUIuNO?usp=sharing",
    color: "#1a2a3a",
    accentColor: "#FFFFFF",
    title: "Akses Pria Alpha Terbuka",
    description: "Selamat! Anda sekarang memiliki akses penuh ke Paket Pria Alpha (Audio & Ebook).",
    instructions: [
      "Gunakan earphone untuk Audio Therapy.",
      "Dengarkan 'Deep Alpha Reset' saat akan tidur.",
      "Dengarkan 'Morning Glory' saat bangun pagi."
    ],
    lang: "id"
  },
  'ebook_feminine': {
    subject: "Akses Download: Paket Cleopatra Magnet - Dark Feminine Anda",
    downloadLink: "https://drive.google.com/drive/folders/19Hrs9fYFm_PNAQkOGJwI3OWdDb86dkuy?usp=share_link",
    color: "#e11d48",
    accentColor: "#ffffff",
    title: "Akses Cleopatra Magnet - Dark Feminine Terbuka",
    description: "Selamat! Anda sekarang memiliki akses penuh ke Paket Cleopatra Magnet - Dark Feminine.",
    instructions: [
      "Silahkan klik tombol di bawah untuk mendownload seluruh ebook Anda."
    ],
    lang: "id"
  },
  'ebook_feminine_lovemagnet': {
    subject: "Akses Download: Paket Cleopatra Magnet - Dark Feminine Anda",
    downloadLink: "https://drive.google.com/drive/folders/1IZmSrzPDSgGSYwq1sQhhGgBaUExJjhgd?usp=sharing",
    color: "#e11d48",
    accentColor: "#ffffff",
    title: "Akses Cleopatra Magnet - Dark Feminine Terbuka",
    description: "Selamat! Anda sekarang memiliki akses penuh ke Paket Cleopatra Magnet - Dark Feminine.",
    instructions: [
      "Silahkan klik tombol di bawah untuk mendownload seluruh ebook Anda."
    ],
    lang: "id"
  },
  'ebook_feminine_ultimate': {
    subject: "Akses Download: 👑 Ultimate Cleopatra Magnet - Dark Feminine Anda",
    downloadLink: "https://drive.google.com/drive/folders/1LHhYdZCezWKA3iNwDKfvJBnyKfgYsb8g?usp=sharing",
    color: "#e91e8c",
    accentColor: "#facc15",
    title: "👑 Akses Ultimate Cleopatra Magnet - Dark Feminine Terbuka",
    description: "Selamat! Anda memiliki akses penuh ke paket paling lengkap — Ebook + Audio Love Magnet + Workbook 30 Hari.",
    instructions: [
      "Klik tombol di bawah untuk mendownload semua materi Ultimate Anda.",
      "Workbook 30 Hari: isi dan kerjakan setiap hari untuk hasil maksimal.",
      "Audio Love Magnet: dengarkan setiap malam sebelum tidur (wajib earphone).",
      "Q&A dengan admin tersedia — balas pesan WhatsApp ini kapan saja."
    ],
    lang: "id"
  },
  // --- DUTCH EBOOK (De 10-Minuten Rust Reset) ---
  'dutchebook': {
    subject: "Directe toegang: De 10-Minuten Rust Reset (PDF-Werkboek)",
    downloadLink: "https://drive.google.com/drive/folders/13AgH5AMAILUbZsYc_TEs7P0iZe6ZTb6R?usp=sharing",
    color: "#6B8E78",
    accentColor: "#FAF8F5",
    title: "Toegang geopend: De 10-Minuten Rust Reset",
    description: "Bedankt voor je aankoop! Hieronder vind je directe toegang tot het PDF-werkboek.",
    instructions: [
      "Klik op de knop hieronder om het PDF-werkboek te openen of op te slaan.",
      "Geschikt voor telefoon, tablet en A4-print."
    ],
    btnText: "DOWNLOAD PDF-WERKBOEK",
    lang: "nl"
  },
  'dutchebook_audio': {
    subject: "Directe toegang: De 10-Minuten Rust Reset (PDF + 3 Audio-gidsen)",
    downloadLink: "https://drive.google.com/drive/folders/13AgH5AMAILUbZsYc_TEs7P0iZe6ZTb6R?usp=sharing",
    color: "#6B8E78",
    accentColor: "#FAF8F5",
    title: "Toegang geopend: PDF-Werkboek + Audio",
    description: "Bedankt voor je aankoop! Hieronder vind je directe toegang tot het PDF-werkboek en de 3 Nederlandstalige audio-ontspanningsgidsen.",
    instructions: [
      "Klik op de knop hieronder om je werkboek en audiobestanden te openen.",
      "Sla de bestanden op je telefoon of tablet op voor offline gebruik."
    ],
    btnText: "OPEN PDF + AUDIO PAKKET",
    lang: "nl"
  },
  // --- DARK FEMININE EN ---
  'universal_darkfeminine_en': {
    subject: "Download Access: Dark Feminine Package (PDF)",
    downloadLink: "https://drive.google.com/drive/folders/1xxikmQHs860wJL-uoZjw15Erb8FCsZ4H?usp=share_link",
    color: "#e11d48",
    accentColor: "#ffffff",
    title: "Access Granted: Dark Feminine",
    description: "Congratulations! You now have full access to the Dark Feminine PDF Package.",
    instructions: [
      "Click the button below to download your complete ebook package.",
      "Save to your device for offline reading anytime."
    ],
    btnText: "DOWNLOAD NOW",
    lang: "en"
  },
  'universal_darkfeminine_en_audio': {
    subject: "Download Access: Dark Feminine Package (PDF + Audio)",
    downloadLink: "https://drive.google.com/drive/folders/1Otb4SkWN34Wv7lnHFiMSTjPUjbMAXk9Z?usp=share_link",
    color: "#e11d48",
    accentColor: "#facc15",
    title: "Access Granted: Dark Feminine + Audio",
    description: "Congratulations! You now have full access to the Dark Feminine PDF + Audio Package.",
    instructions: [
      "Click the button below to access your full PDF + Audio package.",
      "Use earphones for the best Audio Theta experience.",
      "Listen to the audio every night before sleep for maximum effect."
    ],
    btnText: "DOWNLOAD PDF + AUDIO",
    lang: "en"
  },
  // --- DARK FEMININE PH ---
  'universal_darkfeminine_ph': {
    subject: "I-download Na: Dark Feminine Package (PDF)",
    downloadLink: "https://drive.google.com/drive/folders/1CYBeQOBAgSHCLjxU6a6d3qEa_-t35cXe?usp=share_link",
    color: "#e11d48",
    accentColor: "#ffffff",
    title: "Binuksan Na: Dark Feminine",
    description: "Binabati kita! Mayroon ka na ngayong buong access sa Dark Feminine PDF Package.",
    instructions: [
      "I-click ang button sa ibaba para i-download ang iyong kumpletong ebook package.",
      "I-save sa iyong device para mabasa kahit walang internet."
    ],
    btnText: "I-DOWNLOAD NGAYON",
    lang: "tl"
  },
  'universal_darkfeminine_ph_audio': {
    subject: "I-download Na: Dark Feminine Package (PDF + Audio)",
    downloadLink: "https://drive.google.com/drive/folders/1Z7ArFWDe0lhDlcTfPWSV0MM0zeytYMqk?usp=share_link",
    color: "#e11d48",
    accentColor: "#facc15",
    title: "Binuksan Na: Dark Feminine + Audio",
    description: "Binabati kita! Mayroon ka na ngayong buong access sa Dark Feminine PDF + Audio Package.",
    instructions: [
      "I-click ang button sa ibaba para ma-access ang iyong buong PDF + Audio package.",
      "Gumamit ng earphones para sa pinakamahusay na karanasan sa Audio Theta.",
      "Pakinggan ang audio tuwing gabi bago matulog para sa pinakamataas na epekto."
    ],
    btnText: "I-DOWNLOAD PDF + AUDIO",
    lang: "tl"
  },
  'ebook_uangpanas': {
    subject: "Akses Download: Sistem Uang Panas",
    downloadLink: "https://drive.google.com/drive/folders/184nCdZgEMj61JLUXyXt6pPU-7XOMMljd?usp=sharing",
    color: "#b91c1c",
    accentColor: "#facc15",
    title: "Sistem Uang Panas Diaktifkan!",
    description: "Terima kasih! Anda telah mengambil langkah cerdas. Berikut adalah akses ke Ebook Uang Panas Anda.",
    instructions: [
      "Download Ebook & Lead Magnet Pack segera.",
      "Pelajari modul Affiliate untuk mulai hasilkan komisi 50%.",
      "Garansi uang kembali berlaku 30 hari jika tidak ada manfaat."
    ],
    lang: "id"
  },
  'ebook_uangpanas_bundle': {
    subject: "Akses Download: Sistem Uang Panas + Audio Rezeki",
    downloadLink: "https://drive.google.com/drive/folders/1gleXB_unqviCcBPJ1TOZNfkbwjzMGCzd?usp=share_link",
    color: "#b91c1c",
    accentColor: "#facc15",
    title: "Uang Panas + Audio Rezeki Diaktifkan!",
    description: "Terima kasih! Anda mendapat akses penuh Ebook + 3 Audio Rezeki Bio-Energetik.",
    instructions: [
      "Download Ebook & semua file Audio Rezeki segera.",
      "Dengarkan Audio Rezeki setiap pagi dan malam (wajib earphone).",
      "Pelajari modul Affiliate untuk mulai hasilkan komisi 50%.",
      "Garansi uang kembali berlaku jika tidak ada manfaat setelah 30 hari."
    ],
    lang: "id"
  },
  'webinar_el': {
    subject: "Webinar Ticket: eL Vision & Bonus Ebook",
    downloadLink: "https://drive.google.com/drive/folders/1ZQ4LsWFnuuRJTNu1vfZc5-hJDfOGzJsU?usp=share_link",
    color: "#b91c1c",
    accentColor: "#facc15",
    title: "You are Registered! + Bonus Access",
    description: "Thank you! You have taken a smart step. Below is your access to the Bonus Ebook and our Telegram Group.",
    instructions: [
      "Check your session time here: <a href='https://ai.elvisiongroup.com/webinarleft' style='color:#b91c1c; font-weight:bold;'>Check Session Status</a> (Enter your email)",
      "Download your Bonus Ebook via the button above.",
      "MANDATORY: Join our Telegram Waiting List here: <a href='https://t.me/elvision1' style='color:#b91c1c; font-weight:bold;'>Click To Join Telegram</a>",
      "Event Date: Sunday, February 22, 2026 at 17:00 WIB."
    ],
    lang: "en",
    btnText: "GET BONUS EBOOK"
  },
  'vip_coaching': {
    subject: "VIP Confirmation: 6 Weeks eL Vision Program",
    downloadLink: "https://wa.me/62895325633487?text=HI%20I%20have%20paid%20for%20VIP%206%20weeks",
    color: "#004d40",
    title: "Welcome to the VIP Program",
    description: "Your payment has been received. The next step is to confirm your 1:1 session schedule.",
    instructions: [
      "Click the button below to connect with our WhatsApp Admin.",
      "Send the pre-filled confirmation message.",
      "Our admin will arrange your first session schedule."
    ],
    btnText: "WHATSAPP CONFIRMATION",
    lang: "en"
  },
  // --- USA PRODUCTS (ENGLISH) ---
  'usa_ebookhealth': {
    subject: "Download Access: Your Health Recovery Protocol",
    downloadLink: "https://drive.google.com/drive/folders/1E2iYI6JLtZ73F3jggHEHkke6IniRWaxB?usp=sharing",
    color: "#004d40",
    title: "Start Your Healing Journey",
    description: "Thank you for your trust. This folder contains your Recovery Ebook and Audio Therapy.",
    instructions: [
      "Listen to the audio every night before sleep (earphones mandatory).",
      "Read the ebook for the diet protocol.",
      "Be consistent for at least 21 days."
    ],
    lang: "en"
  },
  'usa_ebookslim': {
    subject: "Download Access: Slim Without Suffering Program",
    downloadLink: "https://docs.google.com/document/d/1Xy--tVqilrJ-YNeQXXc9OjiDvmDCC_4l/edit?usp=sharing&ouid=105986209873893322274&rtpof=true&sd=true",
    color: "#4CAF50",
    title: "Your Slimming Journey Begins!",
    description: "Thank you for joining. Your complete diet guide is ready to access.",
    instructions: [
      "Read the meal plan guide carefully.",
      "Prepare your groceries according to the shopping list.",
      "Start your daily journal tomorrow morning."
    ],
    lang: "en"
  },
  'usa_3000': {
    subject: "VIP Confirmation: 6 Weeks eL Vision Program",
    downloadLink: "https://wa.me/62895325633487?text=HI%20I%20have%20paid%20for%20VIP%206%20weeks",
    color: "#004d40",
    title: "Welcome to the VIP Program",
    description: "Your payment has been received. The next step is to confirm your 1:1 session schedule.",
    instructions: [
      "Click the button below to connect with our WhatsApp Admin.",
      "Send the pre-filled confirmation message.",
      "Our admin will arrange your first session schedule."
    ],
    btnText: "WHATSAPP CONFIRMATION",
    lang: "en"
  },
  'usa_ebookfeminine': {
    subject: "Download Access: Feminine Magnetism (USA)",
    downloadLink: "https://drive.google.com/drive/folders/1Pxz5nYxblo-rzllG6SsYUQq4039Kbd9C?usp=share_link",
    color: "#e11d48",
    accentColor: "#ffffff",
    title: "Access Granted: Feminine Magnetism",
    description: "Congratulations! You now have full access to the Feminine Magnetism Package (Audio & Ebook).",
    instructions: [
      "Use earphones for the best experience with Theta waves.",
      "Listen to 'Goddess Awakening' every night before sleep.",
      "Listen to 'Morning Radiance' to start your day with feminine energy."
    ],
    lang: "en"
  },
  'usa_webinar20': {
    subject: "Webinar Access: eL Vision Webinar & Materials",
    downloadLink: "https://chat.whatsapp.com/KxDQ29iKvAQBVvS3deckVC",
    color: "#004d40",
    title: "Welcome to the eL Vision Webinar",
    description: "Thank you for joining our global webinar! Below is your access link and instructions to prepare for your transformation.",
    instructions: [
      "Check your session time here: <a href='https://ai.elvisiongroup.com/webinarleft' style='color:#004d40; font-weight:bold;'>Check Session Status</a> (Enter your email)",
      "JOIN THE WEBINAR GROUP: https://chat.whatsapp.com/KxDQ29iKvAQBVvS3deckVC",
      "Contact Customer Service in the group to confirm your attendance.",
      "Access your preparation materials here: https://drive.google.com/drive/folders/1E2iYI6JLtZ73F3jggHEHkke6IniRWaxB?usp=sharing",
      "Listen to your alignment audio every night before sleep (earphones mandatory)."
    ],
    btnText: "JOIN WEBINAR GROUP",
    lang: "en"
  },
  'sg_elvision_en': {
    subject: "Download: eL Vision Ebook (English Edition)",
    downloadLink: "https://drive.google.com/drive/folders/17yvGGDVqT4BbymvKsTXZhoU_XKM4qD3S?usp=sharing",
    color: "#2196F3",
    title: "Access Granted: eL Vision Ebook",
    description: "Congratulations! You now have full access to the eL Vision Ebook + Audio Hypnosis (English Edition).",
    instructions: [
      "Download the ebook to your device.",
      "Study the foundational materials first.",
      "Use earphones for the Audio Hypnosis for maximum effect."
    ],
    btnText: "DOWNLOAD NOW",
    lang: "en"
  },
  'sg_elvision_malay': {
    subject: "Muat Turun: Ebook eL Vision (Edisi Bahasa Melayu)",
    downloadLink: "https://drive.google.com/drive/folders/17yvGGDVqT4BbymvKsTXZhoU_XKM4qD3S?usp=sharing",
    color: "#2196F3",
    title: "Akses Diberikan: Ebook eL Vision",
    description: "Tahniah! Anda kini mempunyai akses penuh ke Ebook eL Vision + Hipnosis Audio (Edisi Bahasa Melayu).",
    instructions: [
      "Muat turun ebook ke peranti anda.",
      "Pelajari bahan asas terlebih dahulu.",
      "Gunakan fon telinga untuk Hipnosis Audio untuk kesan maksimum."
    ],
    btnText: "MUAT TURUN SEKARANG",
    lang: "ms"
  },
  'universal_saham_ultimate': {
    subject: "Akses Download: Ebook Saham Ultimate Anda",
    downloadLink: "https://drive.google.com/drive/folders/1sJ9vf8NLuH3ccVjc3ofPk2Ew3IjKTDFJ?usp=sharing",
    color: "#3b82f6",
    accentColor: "#ffffff",
    title: "Akses Saham Ultimate Terbuka",
    description: "Terima kasih! Pembayaran Anda sukses. Folder ini berisi Ebook Saham Ultimate untuk membantu Anda menganalisis pasar.",
    instructions: [
      "Buka link download yang telah kami sediakan.",
      "Simpan file Ebook PDF ke perangkat Anda.",
      "Akses Dashboard Saham Ultimate: <a href='https://saham.elvisiongroup.com/auth' style='color:#3b82f6; font-weight:bold;'>KLIK DISINI UNTUK LOGIN</a>",
      "Gunakan data ini untuk meningkatkan strategi investasi Anda."
    ],
    lang: "id"
  },
  'womenconsult': {
    subject: "Akses Download: Women AI Consultant — Materi & Bonus Anda",
    downloadLink: "https://drive.google.com/drive/folders/17jZmbTi9n0Ltu4-2P0YDuvdOmcFuWLJO?usp=sharing",
    color: "#9d174d",
    accentColor: "#ffffff",
    title: "Akses Women AI Consultant Terbuka!",
    description: "Terima kasih! Pembayaran Anda sukses. Folder ini berisi seluruh materi dan bonus Women AI Consultant Anda.",
    instructions: [
      "Klik tombol di bawah untuk mengunduh seluruh materi.",
      "Simpan ke perangkat Anda agar bisa dibaca kapan saja.",
      "Tim support kami siap membantu 24 jam via WhatsApp."
    ],
    lang: "id"
  },
  'ro33_sesi': {
    subject: "Konfirmasi Sesi Personal Ro33 — Anda Terdaftar",
    downloadLink: "https://wa.me/62895325633487?text=Halo%20Admin%20Ro33%2C%20saya%20sudah%20bayar%20sesi%20personal.",
    color: "#b8954a",
    accentColor: "#000000",
    title: "Sesi Personal Ro33 Dikonfirmasi",
    description: "Terima kasih! Pembayaran Anda telah kami terima. Sesi 1:1 eksklusif Anda bersama Founder Ro33 telah terkonfirmasi.",
    instructions: [
      "Admin Ro33 akan menghubungi Anda melalui WhatsApp untuk konfirmasi final.",
      "Siapkan diri Anda untuk sesi di jadwal yang telah dipilih.",
      "Jika ada keperluan mendesak, langsung hubungi Admin via tombol di bawah."
    ],
    btnText: "HUBUNGI ADMIN RO33",
    lang: "id"
  },
  'introvert_pdf_only': {
    subject: "Access Granted: Introvert Wealth — The Quiet Blueprint (PDF + 5 Bonuses)",
    downloadLink: "https://drive.google.com/drive/folders/1Uf2MRAdtJzZq-RFqx5L5rvdYcIMqFv9s?usp=share_link",
    color: "#D4AF37",
    accentColor: "#08080A",
    title: "Your Quiet Blueprint Is Ready",
    description: "Thank you for your order. Below is your instant Google Drive access folder containing Introvert Wealth: The Quiet Blueprint (40 Pages) plus all 5 Free Bonus PDFs.",
    instructions: [
      "Open the Google Drive folder using the button below.",
      "Start with Introvert-Wealth-The-Quiet-Blueprint.pdf before opening the 5 bonus files.",
      "Need help? Our 24-hour customer support is ready via support@elvisiongroup.com."
    ],
    btnText: "OPEN PDF FOLDER NOW",
    lang: "en"
  },
  'introvert_all_in_one': {
    subject: "All-In-One Access: Introvert Wealth (PDFs + Nervous System Audios)",
    downloadLink: "https://drive.google.com/drive/folders/1NGN6H6X1I7YRq7xblAh89Bzu3BIgAK0N?usp=share_link",
    color: "#D4AF37",
    accentColor: "#08080A",
    title: "All-In-One Access Granted — Introvert Wealth",
    description: "Thank you for your order. Below is your complete All-In-One Google Drive access folder containing all PDFs, the 3 Nervous System Reset Audios (Morning, Afternoon & Night), and bonus resources.",
    instructions: [
      "Open the All-In-One Google Drive folder using the button below.",
      "Listen to the 10-minute Morning, Afternoon, or Night audio with earphones to reset your nervous system before working.",
      "If you ordered the $250 Done-For-You Setup or $2,000/mo Private Circle, our concierge will reach out via WhatsApp/email (24h support)."
    ],
    btnText: "OPEN ALL-IN-ONE FOLDER",
    lang: "en"
  }
};

// Helper to match product name to key
function getProductKey(productName: string): string {
  if (!productName) return 'ebook_elvision'; // Default fallback
  const lower = productName.toLowerCase();

  // --- SKU Mappings ---
  // ebookspaid01: raja_ranjang
  // ebookspaid02: ebook_diet
  // ebookspaid03: ebook_elvision
  // ebookspaid04: ebook_health20
  // ebookspaid05: ebook_percayadiri
  // ebookspaid06: ebook_feminine (Dark Feminine Id Ebook Only)
  // ebookspaid07: ebook_feminine_lovemagnet (Dark Feminine Id + Audio)
  // ebookspaid08: universal_darkfeminine_en
  // ebookspaid09: universal_darkfeminine_en_audio
  // ebookspaid10: universal_darkfeminine_ph
  // ebookspaid11: universal_darkfeminine_ph_audio
  // ebookspaid12: ebook_uangpanas
  // ebookspaid13: webinar_el
  // ebookspaid14: vip_coaching
  // ebookspaid15: usa_ebookhealth
  // ebookspaid16: usa_ebookslim
  // ebookspaid17: usa_3000
  // ebookspaid18: usa_ebookfeminine
  // ebookspaid19: usa_webinar20
  // ebookspaid20: sg_elvision_en
  // ebookspaid21: sg_elvision_malay
  // ebookspaid22: universal_saham_ultimate
  // ebookspaid23: womenconsult
  const skuMap: Record<string, string> = {
    'ebookspaid01': 'raja_ranjang',
    'ebookspaid02': 'ebook_diet',
    'ebookspaid03': 'ebook_elvision',
    'ebookspaid04': 'ebook_health20',
    'ebookspaid05': 'ebook_percayadiri',
    'ebookspaid06': 'ebook_feminine',
    'ebookspaid07': 'ebook_feminine_lovemagnet',
    'ebookspaid08': 'universal_darkfeminine_en',
    'ebookspaid09': 'universal_darkfeminine_en_audio',
    'ebookspaid10': 'universal_darkfeminine_ph',
    'ebookspaid11': 'universal_darkfeminine_ph_audio',
    'ebookspaid12': 'ebook_uangpanas',
    'ebookspaid13': 'webinar_el',
    'ebookspaid14': 'vip_coaching',
    'ebookspaid15': 'usa_ebookhealth',
    'ebookspaid16': 'usa_ebookslim',
    'ebookspaid17': 'usa_3000',
    'ebookspaid18': 'usa_ebookfeminine',
    'ebookspaid19': 'usa_webinar20',
    'ebookspaid20': 'sg_elvision_en',
    'ebookspaid21': 'sg_elvision_malay',
    'ebookspaid22': 'universal_saham_ultimate',
    'ebookspaid23': 'womenconsult'
  };

  const skuMatch = lower.match(/^ebookspaid?0?(\d+)$/);
  if (skuMatch) {
    const skuCode = `ebookspaid${skuMatch[1].padStart(2, '0')}`;
    if (skuMap[skuCode]) return skuMap[skuCode];
  }

  // --- Exact / specific matches first ---
  if (lower.includes('sg_elvision_en')) return 'sg_elvision_en';
  if (lower.includes('sg_elvision_malay')) return 'sg_elvision_malay';

  if (lower.includes('usa_ebookhealth') || lower.includes('ebookhealthlp')) return 'usa_ebookhealth';
  if (lower.includes('usa_webinar')) return 'usa_webinar20';
  if (lower.includes('usa_ebookslim')) return 'usa_ebookslim';
  if (lower.includes('usa_ebookfeminine')) return 'usa_ebookfeminine';
  if (lower.includes('usa_3000')) return 'usa_3000';

  if (lower.includes('dutchebook_audio') || (lower.includes('dutchebook') && lower.includes('audio'))) return 'dutchebook_audio';
  if (lower.includes('dutchebook') || lower.includes('rust reset')) return 'dutchebook';

  // --- Dark Feminine EN & PH (check BEFORE generic 'feminine') ---
  if (lower.includes('universal_darkfeminine_en_audio') || lower.includes('dark feminine en audio') || lower.includes('darkfeminine en audio')) return 'universal_darkfeminine_en_audio';
  if (lower.includes('universal_darkfeminine_en') || lower.includes('dark feminine en')) return 'universal_darkfeminine_en';
  if (lower.includes('universal_darkfeminine_ph_audio') || lower.includes('dark feminine ph audio') || lower.includes('darkfeminine ph audio')) return 'universal_darkfeminine_ph_audio';
  if (lower.includes('universal_darkfeminine_ph') || lower.includes('dark feminine ph')) return 'universal_darkfeminine_ph';

  // --- Dark Feminine ID (audio and non-audio both map to ebook_feminine folder) ---
  if (lower.includes('ultimate')) return 'ebook_feminine_ultimate';
  if (lower.includes('love magnet')) return 'ebook_feminine_lovemagnet';
  if (lower.includes('universal_darkfeminine_id') || lower.includes('dark feminine id') || lower.includes('universal dark feminine id')) return 'ebook_feminine';

  if (lower.includes('diet')) return 'ebook_diet';
  if (lower.includes('health') || lower.includes('pemulihan')) return 'ebook_health20';
  if (lower.includes('percayadiri') || lower.includes('pria alpha') || lower.includes('alpha')) return 'ebook_percayadiri';
  if (lower.includes('feminine') || lower.includes('feminin') || lower.includes('magnetism') || lower.includes('dark feminine') || lower.includes('dark feminin')) return 'ebook_feminine';
  if (lower.includes('uangpanas_bundle') || lower.includes('uang panas bundle')) return 'ebook_uangpanas_bundle';
  if (lower.includes('uangpanas') || lower.includes('uang panas')) return 'ebook_uangpanas';
  if (lower.includes('vip') || lower.includes('3000') || lower.includes('coaching')) return 'vip_coaching';
  if (lower.includes('webinar_el') || lower.includes('jalur langit') || lower.includes('webinar')) return 'webinar_el';
  if (lower.includes('raja ranjang')) return 'raja_ranjang';
  if (lower.includes('saham_ultimate') || lower.includes('saham ultimate')) return 'universal_saham_ultimate';
  if (lower.includes('womenconsult') || lower.includes('women ai consultant') || lower.includes('women consultant')) return 'womenconsult';
  if (lower.includes('ro33 sesi') || lower.includes('ro33_sesi') || lower.includes('ro33 personal')) return 'ro33_sesi';
  if (lower.includes('introvert') || lower.includes('quiet blueprint') || lower.includes('nerve-audio') || lower.includes('setup-dfy') || lower.includes('private-circle')) {
    if (lower.includes('nerve-audio') || lower.includes('3-audio') || lower.includes('audio') || lower.includes('setup-dfy') || lower.includes('done-for-you') || lower.includes('private-circle') || lower.includes('private circle')) {
      return 'introvert_all_in_one';
    }
    return 'introvert_pdf_only';
  }

  return 'ebook_elvision';
}

// Add subscriber to Mailketing list
async function addToMailketingList(email: string, name: string) {
  try {
    const params = new URLSearchParams({
      api_token: MAILKETING_API_KEY!,
      list_id: LIST_ID,
      email: email,
      first_name: name ? name.split(' ')[0] : email.split('@')[0],
      last_name: name ? name.split(' ').slice(1).join(' ') : ''
    });

    await fetch(`${MAILKETING_API_URL}/addsubtolist`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params
    });
    return true;
  } catch (error) {
    console.error('❌ Failed to add to list:', error);
    return false;
  }
}

// Send email via Mailketing
async function sendMailketingEmail(email: string, subject: string, htmlContent: string) {
  try {
    const params = new URLSearchParams({
      api_token: MAILKETING_API_KEY!,
      email: 'support@elvisiongroup.com',
      from_name: 'eL Vision Group',
      from_email: 'support@elvisiongroup.com',
      recipient: email,
      subject: subject,
      content: htmlContent
    });

    const mailketingParams = {
      api_token: MAILKETING_API_KEY!,
      email: 'support@elvisiongroup.com',
      from_name: 'eL Vision Group',
      from_email: 'support@elvisiongroup.com',
      recipient: email,
      subject: subject,
      content: htmlContent
    };

    console.log('📤 Sending to Mailketing /send:', JSON.stringify(mailketingParams, null, 2));

    const response = await fetch(`${MAILKETING_API_URL}/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(mailketingParams).toString()
    });

    const result = await response.text();
    console.log('RAW RESULT:', result);
    try {
      return JSON.parse(result);
    } catch {
      return { success: true, response: result };
    }
  } catch (error) {
    console.error('❌ Mailketing send failed:', error);
    throw error;
  }
}

const handler = async (req: Request) => {
  console.log('🚀 SEND-EBOOKS-EMAIL Edge Function Started');

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    let recipientEmail = body.userEmail || body.email || body.user_email;
    let amount = body.amount || 0;
    let reference = body.reference || body.tripay_reference || 'N/A';
    let productNameInput = body.productName || body.product_name || body.subscriptionType || 'Unknown Product';
    let userName = body.userName || body.name;
    let currency = body.currency || 'IDR';
    let affiliateEmail = body.affiliateEmail || body.affiliate_email;
    let userPhone = body.phone || body.phone_number || body.ph;
    let pageUrl = body.pageUrl || body.page_url || '';

    // --- AUTO-LOOKUP DARI GLOBAL_PRODUCT ---
    if (reference && reference !== 'N/A') {
      try {
        const SUPABASE_URL = Deno.env.get('SUPABASE_URL') || 'https://nlrgdhpmsittuwiiindq.supabase.co';
        const SUPABASE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
        
        if (SUPABASE_URL && SUPABASE_KEY) {
          console.log(`🔍 Auto-lookup reference: ${reference} from global_product`);
          const res = await fetch(`${SUPABASE_URL}/rest/v1/global_product?tripay_reference=eq.${reference}&select=*`, {
            headers: {
              'apikey': SUPABASE_KEY,
              'Authorization': `Bearer ${SUPABASE_KEY}`
            }
          });
          const products = await res.json();
          if (products && products.length > 0) {
            const p = products[0];
            console.log(`✅ Reference found in global_product. Auto-filling details...`);
            if (!recipientEmail) recipientEmail = p.email;
            if (!userName) userName = p.name;
            if (productNameInput === 'Unknown Product' || !productNameInput) productNameInput = p.product_name;
            if (amount === 0 || !amount) amount = p.amount;
            if (!userPhone) userPhone = p.phone;
            if (!affiliateEmail) affiliateEmail = p.affiliate_email;
            if (!pageUrl) pageUrl = p.page_url;
          } else {
            console.log(`⚠️ Reference ${reference} not found in global_product.`);
          }
        }
      } catch (e) {
        console.error(`❌ Failed to lookup reference from global_product:`, e);
      }
    }

    if (!recipientEmail) throw new Error('Email address is required. Provide userEmail or a valid reference.');
    if (!userName) userName = recipientEmail.split('@')[0];

    // Determine Product Template
    const productKey = getProductKey(productNameInput);
    const template = PRODUCT_TEMPLATES[productKey];

    // Clean display name for the email
    let productDisplayName = productNameInput;
    if (productKey.startsWith('ebook_feminine') || productKey.startsWith('universal_darkfeminine')) {
      productDisplayName = 'Cleopatra Magnet - Dark Feminine';
    }

    console.log(`📊 Processing email for: ${recipientEmail} | Product: ${productNameInput} -> Key: ${productKey}`);

    let displayAmount = '';
    // Force USD display for USA products regardless of incoming currency string
    if (productKey.startsWith('dutchebook')) {
      const eurVal = Number(amount) >= 1000 ? Number(amount) / 17000 : Number(amount);
      displayAmount = `€${eurVal.toFixed(2)} EUR`;
    } else if (productKey.startsWith('usa_')) {
      displayAmount = `$${Number(amount).toFixed(2)} USD`;
    } else if (currency === 'USD') {
      displayAmount = `$${Number(amount).toFixed(2)} USD`;
    } else if (currency === 'SGD') {
      displayAmount = `S$${Number(amount).toFixed(2)} SGD`;
    } else if (currency === 'MYR') {
      displayAmount = `RM ${Number(amount).toFixed(2)} MYR`;
    } else if (currency === 'IDR') {
      displayAmount = `Rp ${Number(amount).toLocaleString('id-ID')}`;
    } else {
      // Fallback detection if currency not explicitly sent
      displayAmount = amount < 1000
        ? `$${Number(amount).toFixed(2)} USD`
        : `Rp ${Number(amount).toLocaleString('id-ID')}`;
    }

    // Add to list first
    await addToMailketingList(recipientEmail, userName);

    // Generate HTML
    const mainColor = template.color || '#333';
    const accentColor = template.accentColor || '#ffffff';

    const htmlLang = template.lang || 'id';
    const greeting = htmlLang === 'nl' ? 'Hallo' : htmlLang === 'en' ? 'Hello' : 'Halo';
    const instructionLabel = htmlLang === 'nl' ? 'Instructies:' : htmlLang === 'en' ? 'Instructions:' : 'Instruksi:';
    const productLabel = htmlLang === 'nl' ? 'Product:' : htmlLang === 'en' ? 'Product:' : 'Produk:';
    const referenceLabel = htmlLang === 'nl' ? 'Referentie:' : htmlLang === 'en' ? 'Reference:' : 'Referensi:';
    const totalLabel = htmlLang === 'nl' ? 'Totaal:' : htmlLang === 'en' ? 'Total:' : 'Total:';
    const helpText = htmlLang === 'nl'
      ? 'Hulp nodig? Beantwoord deze e-mail of neem contact met ons op via WhatsApp.'
      : htmlLang === 'en'
        ? 'Need help? Reply to this email or contact us via WhatsApp.'
        : 'Butuh bantuan? Balas email ini atau hubungi kami via WhatsApp.';
    const btnText = template.btnText || (htmlLang === 'nl' ? 'DOWNLOAD NU' : htmlLang === 'en' ? 'DOWNLOAD NOW' : 'DOWNLOAD SEKARANG');

    // //YOU DEV DONT ACT SMARTASS, this has rule standar no fancy email will be error Must light theme must with unsubscribe, no emote in subject (emote only in content)
    const htmlContent = `<!DOCTYPE html>
<html lang="${htmlLang}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${template.title}</title>
    <style>
        body { font-family: Arial, sans-serif; background-color: #f6f8fc; margin: 0; padding: 20px; color: #202124; line-height: 1.6; }
        .container { max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; padding: 20px; background-color: #ffffff; border-radius: 8px; }
        .header { border-bottom: 1px solid #e0e0e0; padding-bottom: 15px; margin-bottom: 20px; text-align: center; }
        .footer { margin-top: 30px; padding-top: 15px; border-top: 1px solid #e0e0e0; font-size: 12px; color: #5f6368; text-align: center; }
        .details-box { background-color: #f8f9fa; padding: 15px; border: 1px solid #e0e0e0; margin: 20px 0; border-radius: 4px; }
        .button { display: inline-block; background-color: #1a73e8; color: #ffffff !important; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold; margin: 20px 0; }
        .unsubscribe { color: #5f6368; text-decoration: underline; margin-top: 10px; display: block; }
        .details-grid { margin-top: 20px; font-size: 14px; color: #5f6368; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1 style="margin: 0; font-size: 24px;">${template.title}</h1>
        </div>
        <div class="content">
            <h2 style="font-size: 18px;">${greeting} ${userName},</h2>
            <p>${template.description}</p>
            
            <div style="text-align: center;">
                <a href="${template.downloadLink}" class="button">${btnText}</a>
            </div>

            <div class="details-box">
                <p style="margin-top: 0;"><strong>${instructionLabel}</strong></p>
                <ul>
                    ${template.instructions.map((inst: string) => `<li>${inst}</li>`).join('')}
                </ul>
            </div>

            <div class="details-grid">
                <p style="margin: 5px 0;"><strong>${productLabel}</strong> ${productDisplayName}</p>
                <p style="margin: 5px 0;"><strong>${referenceLabel}</strong> ${reference}</p>
                <p style="margin: 5px 0;"><strong>${totalLabel}</strong> ${displayAmount}</p>
            </div>
        </div>
        <div class="footer">
            <p>© 2026 eL Vision Group. All Rights Reserved.</p>
            <p>${helpText}</p>
            <a href="https://track.mailketing.co.id/unsubscribex.php?id=16720&em=${encodeURIComponent(recipientEmail)}" class="unsubscribe">Unsubscribe</a>
        </div>
    </div>
</body>
</html>`;

    // Send Email to Buyer (paid only)
    let emailResult = null;
    try {
        emailResult = await sendMailketingEmail(recipientEmail, template.subject, htmlContent);
        console.log(`✅ Email sent successfully to buyer ${recipientEmail}`);
    } catch (e) {
        console.error("❌ Failed to send email to buyer:", e);
    }

    // --- START BACKGROUND PROCESS ---
    // @ts-ignore EdgeRuntime is available in Supabase Edge Functions runtime
    EdgeRuntime.waitUntil((async () => {
    
    // 1. IMMEDIATE BCC/NOTIF TO ADMIN (EMAIL)
    // We do this first because it is independent of the VPS.
    const bccList = ['support@elvisiongroup.com', 'elreyzandra@gmail.com', 'elvisiondragon@gmail.com'];
    if (affiliateEmail) bccList.push(affiliateEmail);

    for (const bccEmail of bccList) {
      try {
        await sendMailketingEmail(bccEmail, `[NOTIF] ${template.subject}`, htmlContent);
      } catch (e) {
        console.error(`⚠️ Notification Email Failed for ${bccEmail}:`, e);
      }
    }

    // 2. WHATSAPP NOTIFICATION (VPS DEPENDENT)
    const waProductKeys = ['raja_ranjang', 'ebook_feminine', 'ebook_feminine_lovemagnet', 'ebook_feminine_ultimate', 'universal_Id_parenting_paid',
      'universal_darkfeminine_en', 'universal_darkfeminine_en_audio',
      'universal_darkfeminine_ph', 'universal_darkfeminine_ph_audio',
      'dutchebook', 'dutchebook_audio',
      'universal_saham_ultimate', 'ro33_sesi', 'ebook_diet', 'ebook_health20', 'ebook_percayadiri', 'ebook_elvision'];

    let waStatus = "Skipped";
    if (!waProductKeys.includes(productKey)) {
      waStatus = `Skipped: Produk '${productKey}' tidak masuk daftar notif WA`;
    }

    if (waProductKeys.includes(productKey)) {
      const rawDigits = (userPhone || '').replace(/\D/g, '');
      const hasValidPhone = rawDigits.length >= 8 && rawDigits !== '0000000000';

      if (hasValidPhone) {
        try {
          const isDutch = productKey.startsWith('dutchebook');
          let cleanPhone = rawDigits;
          if (isDutch) {
            if (cleanPhone.startsWith('06')) cleanPhone = '31' + cleanPhone.slice(1);
            else if (cleanPhone.startsWith('04')) cleanPhone = '32' + cleanPhone.slice(1);
          } else {
            if (cleanPhone.startsWith('0')) cleanPhone = '62' + cleanPhone.slice(1);
            else if (cleanPhone.startsWith('8')) cleanPhone = '62' + cleanPhone;
          }

          const isDarkFeminine = productKey.startsWith('ebook_feminine') || productKey.startsWith('universal_darkfeminine');
          const isParenting = productKey === 'universal_Id_parenting_paid';
          const isEnglish = productKey.includes('_en');
          const isFilipino = productKey.includes('_ph');

          const productNameDisplay = isDutch ? (productKey === 'dutchebook_audio' ? "De 10-Minuten Rust Reset (PDF + 3 Audio-gidsen)" : "De 10-Minuten Rust Reset (PDF-Werkboek)") : isParenting ? "Co-Parenting Tracker" : productKey === 'ebook_feminine_ultimate' ? "Ultimate Cleopatra Magnet - Dark Feminine" : productKey === 'ebook_feminine_lovemagnet' ? "Cleopatra Magnet - Dark Feminine + Love Magnet" : productKey === 'universal_darkfeminine_en_audio' ? "Dark Feminine (PDF + Audio) EN" : productKey === 'universal_darkfeminine_en' ? "Dark Feminine (PDF) EN" : productKey === 'universal_darkfeminine_ph_audio' ? "Dark Feminine (PDF + Audio) PH" : productKey === 'universal_darkfeminine_ph' ? "Dark Feminine (PDF) PH" : isDarkFeminine ? "Cleopatra Magnet - Dark Feminine" : "Universal Raja Ranjang";
          const adminName = isDarkFeminine ? "Admin Cleopatra Magnet - Dark Feminine" : (isEnglish || isFilipino || isDutch) ? "Admin eL Vision" : "Renata dari Admin eL Vision Group";

          let waMessage: string;
          // ... (waMessage logic remains the same)
          if (isDutch) {
            waMessage = `Hallo ${userName}! 👋\nBedankt voor je aankoop van *${productNameDisplay}* (${displayAmount}).\n\nHier is je directe downloadlink:\n👉 ${template.downloadLink}\n\nWe hebben het werkboek ook naar je e-mailadres (*${recipientEmail}*) gestuurd. Sla het bestand gerust op voor offline gebruik.\n\nWarme groet,\neL Vision Group`;
          } else if (productKey === 'ebook_feminine_ultimate') {
            waMessage = `Halo kak ${userName}! 👋\nSaya ${adminName}.\n\nTerima kasih atas kepercayaan kakak untuk paket *${productNameDisplay}* senilai ${displayAmount}.\n\nBerikut adalah link download semua materi Ultimate kakak:\n👉 ${template.downloadLink}\n\nDi dalam folder tersedia:\n📖 *Ebook Dark Feminine* — baca dari awal sampai akhir\n🎧 *Audio Love Magnet* — dengarkan setiap malam sebelum tidur (wajib pakai earphone)\n📝 *Workbook 30 Hari* — isi dan kerjakan setiap hari untuk hasil maksimal\n📚 *Bundle Bonus Ebook* — termasuk Ebook Cleopatra Secret\n\nEbook juga sudah kami kirim ke email *${recipientEmail}*. Silahkan cek Inbox/Important Anda.\n\nJika kakak ada pertanyaan atau butuh panduan, langsung balas pesan ini — admin siap membantu.\n\nSalam hangat,\nAdmin Cleopatra Magnet - Dark Feminine`;
          } else if (isEnglish) {
            waMessage = `Hi ${userName}! 👋\nI am ${adminName}.\n\nThank you for purchasing *${productNameDisplay}*.\n\nYour payment of ${displayAmount} has been received.\n\nHere is your exclusive download link:\n👉 ${template.downloadLink}\n\nPlease download and save it! Feel free to reply if you have any questions.\n\nWarm regards,\neL Vision Group`;
          } else if (isFilipino) {
            waMessage = `Halo ${userName}! 👋\nAko si ${adminName}.\n\nSalamat sa iyong pagbili ng *${productNameDisplay}*.\n\nNatanggap na namin ang iyong bayad na ${displayAmount}.\n\nNarito ang iyong eksklusibong download link:\n👉 ${template.downloadLink}\n\nPaki-download at i-save na! Huwag mag-atubiling sumagot kung may katanungan ka.\n\nMainit na pagbati,\neL Vision Group`;
          } else if (productKey === 'universal_saham_ultimate') {
            waMessage = `Halo kak ${userName}! 👋\nSaya Admin dari Saham Ultimate.\n\nTerima kasih atas pembayaran kakak untuk paket *Saham Ultimate*.\n\nPembayaran kakak telah kami terima senilai ${displayAmount}.\n\nBerikut adalah link akses eksklusif untuk mendownload materi kakak:\n👉 ${template.downloadLink}\n\nSilakan di-download dan disimpan ya kak.\n\nEbook juga sudah kami kirim ke email *${recipientEmail}*. Silahkan cek Inbox/Important Anda.\n\nSetelah download, kakak bisa langsung Login ke dashboard Saham Ultimate di sini:\n🔐 https://saham.elvisiongroup.com/auth\n\nJika sudah selesai membaca, bantu kami ya kak dengan memberikan *Review Jujur* kakak di sini:\n⭐ https://saham.elvisiongroup.com/review\n\nJika ada pertanyaan, kakak bisa langsung balas pesan ini.\n\nSemoga data ini membantu kakak dalam berinvestasi di pasar modal Indonesia.\n\nSalam hangat,\nAdmin - Saham Ultimate`;
          } else if (productKey === 'ro33_sesi') {
            const scheduleMatch = productNameInput.match(/\(([^)]+)\)/);
            const jadwal = scheduleMatch ? scheduleMatch[1] : 'sesuai jadwal yang dipilih';
            waMessage = `Halo kak ${userName}! 👋\nSaya Admin Ro33.\n\nPembayaran Anda untuk *Sesi Personal Ro33* telah kami terima senilai *${displayAmount}*.\n\n📅 *Jadwal Sesi Anda:*\n${jadwal}\n\nHarap pastikan Anda siap pada jadwal tersebut. Admin akan menghubungi Anda kembali melalui nomor ini untuk konfirmasi teknis dan link sesi.\n\nJika ada perubahan atau pertanyaan, balas pesan ini langsung.\n\nSalam hangat,\nAdmin - Ro33`;
          } else {
            const signOff = isDarkFeminine ? "Admin Cleopatra Magnet - Dark Feminine" : "Admin - eL Vision Group";
            const bonusText = isDarkFeminine ? "\n\n📚 *Bundle Bonus Ebook* — termasuk Ebook Cleopatra Secret\n" : "";
            waMessage = `Halo kak ${userName}! 👋\nSaya ${adminName}.\n\nTerima kasih atas pembayaran kakak untuk paket *${productNameDisplay}*.\n\nPembayaran kakak telah kami terima senilai ${displayAmount}.\n\nBerikut adalah link akses eksklusif untuk mendownload materi kakak:\n👉 ${template.downloadLink}\n\nSilakan di-download dan disimpan ya kak.${bonusText}\nEbook juga sudah kami kirim ke email *${recipientEmail}*. Silahkan cek Inbox/Important Anda.\n\nJika ada pertanyaan, kakak bisa langsung balas pesan ini.\n\nSalam hangat,\n${signOff}`;
          }

          const waResponse = await fetch(WAPI_URL, {
            method: 'POST',
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ session: WAPI_SESSION, token: WAPI_TOKEN, to: cleanPhone, message: waMessage })
          });

          if (waResponse.ok) {
            waStatus = "✅ Ceklis Send";
            console.log(`✅ Whatsapp sent successfully to buyer ${cleanPhone}`);
          } else {
            waStatus = `❌ Gagal (Status ${waResponse.status})`;
          }
        } catch (waError) {
          waStatus = `❌ Error (WAPI Down/502)`;
        }
      } else {
        waStatus = "⚠️ No Phone Provided";
      }
    }

    // 3. ADMIN WHATSAPP NOTIFICATION (LAST STEP)
    // If this fails, user has already received the Email BCC in step 1.
    const adminPhones = ['6281383838013-1590651777@g.us', '6285664733499', '62895325633487'];
    let shortenedPageUrl = 'Organic / Default';
    let versionDetected = 'Default / Unknown';
    
    if (pageUrl) {
      shortenedPageUrl = pageUrl;
      
      // Detect version from full pageUrl first
      const lowerUrl = pageUrl.toLowerCase();
      if (lowerUrl.includes('value') || lowerUrl.includes('pay')) {
        versionDetected = 'VALUE 💎';
      } else if (lowerUrl.includes('normal')) {
        versionDetected = 'NORMAL 🟢';
      }
      
      const cutoffMatch = shortenedPageUrl.match(/&utm_|&fbclid/);
      if (cutoffMatch) {
        shortenedPageUrl = shortenedPageUrl.substring(0, cutoffMatch.index);
      }
    }

    const adminMessage = `💰 *PEMBELIAN BARU: ${productKey.toUpperCase()}*\n\nNama: ${userName}\nEmail: ${recipientEmail}\nWA: ${userPhone || 'N/A'}\nTotal: ${displayAmount}\nRef: ${reference}\nPageUrl: ${shortenedPageUrl}\nVersion: ${versionDetected}\n\nWhatsapp: ${waStatus}`;



    for (const adminPhone of adminPhones) {
      try {
        const cleanAdminPhone = adminPhone.includes('@g.us') ? adminPhone : adminPhone.replace(/\D/g, '');
        await fetch(WAPI_URL, {
          method: 'POST',
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ session: WAPI_SESSION, token: WAPI_TOKEN, to: cleanAdminPhone, message: adminMessage })
        });
      } catch (waError) {
        console.error(`❌ Admin WA Notification Failed for ${adminPhone}`);
      }
    }

    // 4. FINAL LOG TO CS (EMAIL)
    try {
      await sendMailketingEmail('support@elvisiongroup.com', `[FINAL LOG] ${waStatus === '✅ Ceklis Send' ? 'SUCCESS' : 'ATTENTION'}`, `Pemesanan ${recipientEmail} selesai.\nProduk: ${productDisplayName}\nWhatsApp Status: ${waStatus}`);
    } catch (e) {
      console.error('❌ Failed to send final log to CS:', e);
    }
    })());

    return new Response(JSON.stringify({
      success: true,
      message: 'Email sent successfully',
      mailketing_result: emailResult,
      product_detected: productKey
    }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders }
    });

  } catch (error: any) {
    console.error("❌ Error sending email:", error);
    return new Response(JSON.stringify({ success: false, error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders }
    });
  }
};

serve(handler);
