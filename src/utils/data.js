// --- DATABASE KATA KUNCI (SINONIM) ---
export const synonymGroups = [
    ['wanita', 'perempuan', 'cewe', 'woman', 'girl', 'lady', 'ibu', 'gadis', 'putri'],
    ['pria', 'laki', 'cowo', 'man', 'boy', 'bapak', 'putra'],
    ['uang', 'duit', 'money', 'finance', 'kekayaan', 'kaya', 'bisnis', 'ekonomi'],
    ['hantu', 'setan', 'ghost', 'horror', 'seram', 'mistis', 'gaib', 'scary', 'creepy'],
    ['sejarah', 'history', 'masa lalu', 'kuno', 'purba', 'historical'],
    ['komputer', 'computer', 'teknologi', 'tech', 'coding', 'program', 'ai', 'robot'],
    ['cinta', 'love', 'romance', 'sayang', 'jodoh', 'asmara', 'romantis', 'baper'],
    // Keyword STOK & PENULIS (Campur Indo/Inggris)
    ['stok', 'stock', 'sisa', 'jumlah', 'ada gak', 'tersedia', 'available', 'much', 'many'], 
    ['penulis', 'author', 'pengarang', 'karya siapa', 'writer', 'who wrote', 'by whom'],
    // Keyword REKOMENDASI
    ['saran', 'rekomendasi', 'recommend', 'suggestion', 'bingung', 'bagus', 'what to read', 'random'],
    // Keyword KONTEKS (Merujuk ke buku sebelumnya)
    ['itu', 'tersebut', 'ini', 'nya', 'buku tadi', 'that', 'this', 'it'] 
  ];
  
  export const getRelatedKeywords = (term) => {
    const lowerTerm = term.toLowerCase();
    let allKeywords = [];
    synonymGroups.forEach(group => {
      if (group.some(word => lowerTerm.includes(word))) {
        allKeywords = [...allKeywords, ...group];
      }
    });
    return allKeywords;
  };
  
  // Fungsi Helper: Hapus spasi biar pencarian "harrypotter" (tanpa spasi) tetap ketemu
  export const normalizeText = (text) => {
      return text.toLowerCase().replace(/[^a-zA-Z0-9]/g, '');
  };

  // ... (Sisa fungsi calculateFine, categoriesList, kelasList biarkan tetap sama)
  export const calculateFine = (dueDate) => {
    if (!dueDate) return 0;
    try {
        const today = new Date();
        const due = new Date(dueDate);
        if (isNaN(due.getTime())) return 0; 
        
        today.setHours(0,0,0,0);
        due.setHours(0,0,0,0);
        
        if (today > due) {
            const diffTime = Math.abs(today - due);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
            return diffDays * 25000;
        }
    } catch (e) { return 0; }
    return 0;
  };
  
  export const categoriesList = ["Agama", "Bahasa", "Biografi", "Budaya", "E-Modul", "Edukasi", "Filsafat", "Karya Tulis", "Komik", "Novel", "Psikologi", "Sains", "Sejarah", "Self Improvement", "Teknologi"];
  
  export const kelasList = [ "10 IPA 1", "10 IPA 2", "10 IPA 3", "10 IPA 4", "10 IPS 1", "10 IPS 2", "10 IPS 3", "11 IPA 1", "11 IPA 2", "11 IPA 3", "11 IPS 1", "11 IPS 2", "11 IPS 3", "12 IPA 1", "12 IPA 2", "12 IPA 3", "12 IPA 4", "12 IPA 5", "12 IPS 1", "12 IPS 2", "12 IPS 3" ];