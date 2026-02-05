import React, { useState, useEffect } from 'react'
import { QRCodeCanvas } from 'qrcode.react'; 
import Joyride, { ACTIONS, EVENTS, STATUS } from 'react-joyride'; 

// Import Data & Utils
import { categoriesList, kelasList, getRelatedKeywords, calculateFine } from './utils/data';

// Import Komponen UI
import Navbar from './components/Navbar';
import BookCard from './components/BookCard';
import HorizontalSection from './components/HorizontalSection';
import ChatBot from './components/ChatBot';
import ImagePreview from './components/ImagePreview';
import HelpModal from './components/HelpModal';

function App() {
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");
  const [page, setPage] = useState("user"); 
  
  // Data State
  const [books, setBooks] = useState([]);
  const [borrowList, setBorrowList] = useState([]);
  
  // UI State
  const [selectedBook, setSelectedBook] = useState(null);
  const [refresh, setRefresh] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(""); 
  const [previewImage, setPreviewImage] = useState(null);
  
  // HELP & TOUR STATE
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showBorrowTutorial, setShowBorrowTutorial] = useState(false); 
  const [runTour, setRunTour] = useState(false);
  const [tourSteps, setTourSteps] = useState([]);
  const [stepIndex, setStepIndex] = useState(0); 

  // Form State
  const [borrowForm, setBorrowForm] = useState({ nama: "", kelas: "", nis: "", tgl_pinjam: "", tgl_kembali: "" });
  const [qrCodeData, setQrCodeData] = useState(""); 
  const [otpInput, setOtpInput] = useState(""); 
  const [searchBorrower, setSearchBorrower] = useState(""); 

  // CMS State
  const [editingId, setEditingId] = useState(null); 
  const [formData, setFormData] = useState({ judul: "", penulis: "", halaman: "", penerbit: "", tahun: "", stok: "", kategori: "", cover_depan: null, cover_belakang: null });
  const [inputErrors, setInputErrors] = useState({}); 

  const [previewDepan, setPreviewDepan] = useState(null);
  const [previewBelakang, setPreviewBelakang] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // --- DATA KELOMPOK (BARU) ---
  const teamMembers = [
    {
        name: "Hansen Mardinansyah Winowatan",
        role: "Backend Developer",
        img: "/team/hansen.jpg", // Pastikan file ada di public/team/hansen.jpg
        ig: "https://www.instagram.com/truesideofhans?igsh=Y3dodnhxdWNnazUy"
    },
    {
        name: "Sulthon Arjuna Reyhan",
        role: "Project Manager",
        img: "/team/sulthon.jpg", // Pastikan file ada di public/team/sulthon.jpg
        ig: "https://www.instagram.com/sultonreyhan?igsh=MWg5NGR1eW9md25mag=="
    },
    {
        name: "Riri Putri Puspitasari",
        role: "Documenter",
        img: "/team/riri.jpg", // Pastikan file ada di public/team/riri.jpg
        ig: "https://www.instagram.com/wororowo?igsh=MXMybXpzbWkzbmxnZw=="
    },
    {
        name: "Luthfi Harry Satrio",
        role: "Frontend Developer",
        img: "/team/luthfi.jpg", // Pastikan file ada di public/team/luthfi.jpg
        ig: "https://www.instagram.com/versolvaan?igsh=OG9ocnpqbnlibmJo"
    }
  ];

  // --- DEFINISI LANGKAH TOUR ---
  const tourStepsSearch = [
    { target: '#tour-search-input', content: 'Ketik judul buku di sini untuk mencari.', disableBeacon: true },
    { target: '#tour-category-select', content: 'Gunakan filter ini untuk memilih kategori buku.', disableBeacon: true }
  ];

  const tourStepsAddBook = [
    { target: '.tour-admin-form-container', content: 'Ini adalah area form untuk menambah atau mengedit buku.', disableBeacon: true },
    { target: '.tour-admin-group-inputs', content: 'Isi Judul, Penulis, Tahun, Stok, dan data lainnya secara lengkap di sini.', disableBeacon: true },
    { target: '.tour-admin-group-covers', content: 'Upload gambar Cover Depan dan Cover Belakang di bagian ini.', disableBeacon: true },
    { target: '.tour-admin-btn-save', content: 'Terakhir, klik tombol Simpan untuk memasukkan buku ke database.', disableBeacon: true }
  ];

  const tourStepsFinishLoan = [
    { target: '.tour-admin-otp-section', content: 'Minta kode OTP dari siswa dan masukkan di sini untuk verifikasi.', disableBeacon: true },
    { target: '.tour-admin-table-active', content: 'Daftar siswa yang sedang meminjam buku ada di tabel ini.', disableBeacon: true },
    { target: '.tour-admin-action-cell', content: 'Cek status di sini. Klik tombol "Selesai" jika buku dikembalikan, atau lihat label status jika sudah selesai.', disableBeacon: true }
  ];

  // --- LOGIKA HELPER ---
  const handleSelectHelp = (type) => {
      setShowHelpModal(false); 
      setStepIndex(0);
      setRunTour(false);

      if (type === 'borrow') {
          setShowBorrowTutorial(true);
      } else {
          setTimeout(() => {
            if (type === 'search') setTourSteps(tourStepsSearch);
            else if (type === 'add_book') setTourSteps(tourStepsAddBook);
            else if (type === 'finish_loan') setTourSteps(tourStepsFinishLoan);
            setRunTour(true);
          }, 300);
      }
  };

  const handleJoyrideCallback = (data) => {
    const { action, index, status, type } = data;
    if ([STATUS.FINISHED, STATUS.SKIPPED].includes(status)) {
      setRunTour(false); setStepIndex(0);
    } else if (type === EVENTS.STEP_AFTER || type === EVENTS.TARGET_NOT_FOUND) {
        const nextIndex = index + (action === ACTIONS.PREV ? -1 : 1);
        setStepIndex(nextIndex);
    }
  };

  // --- FETCH DATA ---
  useEffect(() => {
    fetch("/api-perpustakaan/get_books.php")
      .then(res => res.json())
      .then(data => { if (Array.isArray(data)) setBooks(data); else setBooks([]); })
      .catch(() => setBooks([]));

    if(page === 'cms') {
        fetch("/api-perpustakaan/get_borrowings.php")
          .then(res => res.json())
          .then(data => { if (Array.isArray(data)) setBorrowList(data); else setBorrowList([]); })
          .catch(() => setBorrowList([]));
    }
  }, [refresh, page]);

  useEffect(() => { document.querySelector("html").setAttribute("data-theme", theme); }, [theme]);
  const handleToggleTheme = (e) => { const t = e.target.checked ? "dark" : "light"; setTheme(t); localStorage.setItem("theme", t); };

  // Search Logic
  let exactMatches = [];
  let similarMatches = [];
  if (searchTerm) {
    const lowerSearch = searchTerm.toLowerCase();
    const relatedKeywords = getRelatedKeywords(searchTerm);
    exactMatches = books.filter((book) => (book.judul || "").toLowerCase().includes(lowerSearch) && (selectedCategory === "" || book.kategori === selectedCategory));
    similarMatches = books.filter((book) => {
        const titleLower = (book.judul || "").toLowerCase();
        const matchesRelated = relatedKeywords.some(keyword => titleLower.includes(keyword));
        const alreadyShown = exactMatches.some(exact => exact.id === book.id);
        return matchesRelated && (selectedCategory === "" || book.kategori === selectedCategory) && !alreadyShown;
    });
  } else if (selectedCategory) {
      exactMatches = books.filter(b => b.kategori === selectedCategory);
  }

  // --- HANDLERS ---
  const handleBorrowClick = () => {
    if(parseInt(selectedBook.stok || 0) <= 0) return alert("Stok habis!");
    setBorrowForm({ nama: "", kelas: "", nis: "", tgl_pinjam: "", tgl_kembali: "" });
    setPage("borrow_form");
  };
  const handleBorrowDateChange = (e) => setBorrowForm({ ...borrowForm, [e.target.name]: e.target.value });
  const handleBorrowSubmit = async (e) => {
    e.preventDefault();
    if(!borrowForm.tgl_pinjam || !borrowForm.tgl_kembali) return alert("Lengkapi tanggal!");
    const diffDays = Math.ceil(Math.abs(new Date(borrowForm.tgl_kembali) - new Date(borrowForm.tgl_pinjam)) / (1000 * 60 * 60 * 24));
    if (diffDays > 7) return alert("Maksimal 7 hari!");
    if (new Date(borrowForm.tgl_kembali) < new Date(borrowForm.tgl_pinjam)) return alert("Tanggal kembali salah!");
    try {
        const res = await fetch("/api-perpustakaan/borrow_request.php", { method: "POST", body: JSON.stringify({ ...borrowForm, book_id: selectedBook.id }) });
        const result = await res.json();
        if (result.status === "success") { 
            setQrCodeData(result.otp); 
            setPage("qr_page"); 
        } else alert("Gagal: " + result.message);
    } catch (err) { alert("Error koneksi"); }
  };
  const handleVerifyOtp = async () => {
    try {
        const res = await fetch("/api-perpustakaan/admin_verify.php", { method: "POST", body: JSON.stringify({ otp: otpInput }) });
        const result = await res.json();
        alert(result.message);
        if (result.status === "success") { setOtpInput(""); setRefresh(!refresh); }
    } catch (err) { alert("Error"); }
  };
  const handleReturnBook = async (id) => {
    if(!confirm("Kembalikan buku?")) return;
    try { await fetch("/api-perpustakaan/return_book.php", { method: "POST", body: JSON.stringify({ id }) }); setRefresh(!refresh); } catch (err) { alert("Error"); }
  };
  
  // Handler Biasa & Numeric
  const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
  const handleNumericChange = (e) => {
    const { name, value } = e.target;
    if (value === "" || /^[0-9]+$/.test(value)) {
        setFormData({ ...formData, [name]: value });
    } else {
        setInputErrors((prev) => ({ ...prev, [name]: true }));
        setTimeout(() => { setInputErrors((prev) => ({ ...prev, [name]: false })); }, 2000);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) { setFormData({ ...formData, [e.target.name]: file }); const url = URL.createObjectURL(file); if (e.target.name === "cover_depan") setPreviewDepan(url); if (e.target.name === "cover_belakang") setPreviewBelakang(url); }
  };
  const handleSubmitBook = async (e) => {
    e.preventDefault(); setIsSubmitting(true);
    const data = new FormData();
    Object.keys(formData).forEach(k => { if(formData[k]) data.append(k, formData[k]); });
    if(editingId) data.append("id", editingId);
    let url = editingId ? "/api-perpustakaan/update_book.php" : "/api-perpustakaan/add_book.php";
    try { const res = await fetch(url, { method: "POST", body: data }); const result = await res.json(); if(result.status === 'success') { alert(result.message); setRefresh(!refresh); e.target.reset(); setEditingId(null); setPreviewDepan(null); setPreviewBelakang(null); setFormData({ judul: "", penulis: "", halaman: "", penerbit: "", tahun: "", stok: "", kategori: "", cover_depan: null, cover_belakang: null }); } else { alert(result.message); } } catch(err) { alert("Error Server"); } setIsSubmitting(false);
  };
  const handleEditClick = (book) => { setEditingId(book.id); setFormData(book); setPreviewDepan(`/api-perpustakaan/uploads/${book.cover_depan}`); setPreviewBelakang(`/api-perpustakaan/uploads/${book.cover_belakang}`); };
  const handleDeleteBook = async (id) => { if(confirm("Hapus?")) { await fetch("/api-perpustakaan/delete_book.php", {body: JSON.stringify({id}), method:"POST"}); setRefresh(!refresh); }};
  const handleLoginSubmit = async (e) => { e.preventDefault(); const res = await fetch("/api-perpustakaan/login.php", {method:"POST", body:JSON.stringify({username, password})}); const json = await res.json(); if(json.status === "success") setPage("cms"); else setErrorMsg(json.message); };
  const resetHome = () => { setPage("user"); setSearchTerm(""); setSelectedCategory(""); };

  const downloadQRCode = () => {
    const canvas = document.getElementById("qr-code-canvas");
    if(canvas) {
        const pngUrl = canvas.toDataURL("image/png").replace("image/png", "image/octet-stream");
        let downloadLink = document.createElement("a");
        downloadLink.href = pngUrl;
        downloadLink.download = `QR_PINJAM_${qrCodeData}.png`;
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
    }
  };

  return (
    <div className="min-h-screen bg-base-200 font-sans transition-colors duration-300">
      <Joyride
        steps={tourSteps} run={runTour} stepIndex={stepIndex} continuous={true} showSkipButton={true} showProgress={true} disableOverlayClose={true} callback={handleJoyrideCallback}
        styles={{ options: { primaryColor: '#4F46E5', zIndex: 10000 }}} locale={{ back: 'Kembali', close: 'Tutup', last: 'Selesai', next: 'Lanjut', skip: 'Lewati' }}
      />

      {showBorrowTutorial && (
        <div className="fixed inset-0 z-[120] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden text-gray-800">
                <div className="bg-blue-600 p-4 flex justify-between items-center">
                    <h3 className="text-white font-bold text-xl flex items-center gap-2">📖 Panduan Peminjaman</h3>
                    <button onClick={() => setShowBorrowTutorial(false)} className="btn btn-sm btn-circle btn-ghost text-white">✕</button>
                </div>
                <div className="p-6 space-y-6">
                    <div className="flex gap-4 items-start"><div className="badge badge-primary badge-lg p-3 text-white font-bold">1</div><div><h4 className="font-bold">Pilih Buku</h4><p className="text-sm opacity-70">Cari buku di halaman utama, lalu klik gambar buku untuk melihat detailnya.</p></div></div>
                    <div className="flex gap-4 items-start"><div className="badge badge-primary badge-lg p-3 text-white font-bold">2</div><div><h4 className="font-bold">Cek Stok & Klik Pinjam</h4><p className="text-sm opacity-70">Pastikan stok tersedia. Klik tombol biru "Pinjam Buku Ini" di halaman detail.</p></div></div>
                    <div className="flex gap-4 items-start"><div className="badge badge-primary badge-lg p-3 text-white font-bold">3</div><div><h4 className="font-bold">Isi Formulir</h4><p className="text-sm opacity-70">Lengkapi Nama, Kelas, NIS, dan Tanggal Pinjam/Kembali. Maksimal peminjaman 7 hari.</p></div></div>
                    <div className="flex gap-4 items-start"><div className="badge badge-primary badge-lg p-3 text-white font-bold">4</div><div><h4 className="font-bold">Dapatkan QR Code</h4><p className="text-sm opacity-70">Setelah kirim, kamu akan dapat QR Code. Tunjukkan QR Code ini ke petugas perpustakaan.</p></div></div>
                </div>
                <div className="p-4 bg-gray-50 text-right">
                    <button onClick={() => setShowBorrowTutorial(false)} className="btn bg-blue-600 hover:bg-blue-700 text-white font-bold border-none px-8">Saya Mengerti</button>
                </div>
            </div>
        </div>
      )}

      <ChatBot />
      <ImagePreview image={previewImage} onClose={() => setPreviewImage(null)} />
      <HelpModal isOpen={showHelpModal} onClose={() => setShowHelpModal(false)} onSelectTour={handleSelectHelp} isAdmin={page === 'cms'} />
      <Navbar theme={theme} handleToggleTheme={handleToggleTheme} page={page} setPage={setPage} resetHome={resetHome} onHelpClick={() => setShowHelpModal(true)} />

      <div className="pt-24 px-4 pb-10 max-w-7xl mx-auto flex flex-col">
        {page === "user" && (
            <div className="w-full flex flex-col items-start animate-fade-in">
                <div className="w-full flex flex-col md:flex-row gap-2 my-8 justify-center items-center">
                    <input id="tour-search-input" type="text" className="input input-bordered rounded-full w-full md:max-w-md" placeholder="Cari judul..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                    <select id="tour-category-select" className="select select-bordered rounded-full w-full md:w-56" value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
                        <option value="">Semua Kategori</option>
                        {categoriesList.map((cat, idx) => <option key={idx} value={cat}>{cat}</option>)}
                    </select>
                </div>
                {(searchTerm || selectedCategory) ? (
                    <div className="w-full space-y-10">
                        <div>
                            <h2 className="text-2xl font-bold text-left mb-6 opacity-80 border-b pb-2">{searchTerm ? `Hasil Pencarian: "${searchTerm}"` : `Kategori: ${selectedCategory}`}</h2>
                            {exactMatches.length === 0 ? <div className="text-gray-500 italic">Tidak ditemukan buku dengan judul persis.</div> : <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">{exactMatches.map(book => <BookCard key={book.id} book={book} onClick={(b) => { setSelectedBook(b); setPage("detail"); window.scrollTo(0,0); }} />)}</div>}
                        </div>
                        {searchTerm && similarMatches.length > 0 && (
                            <div className="animate-fade-in">
                                <h2 className="text-2xl font-bold text-left mb-6 opacity-80 border-b pb-2 text-primary">Mungkin Anda juga mencari / Serupa:</h2>
                                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">{similarMatches.map(book => <BookCard key={book.id} book={book} onClick={(b) => { setSelectedBook(b); setPage("detail"); window.scrollTo(0,0); }} />)}</div>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="w-full flex flex-col gap-8">
                        <HorizontalSection title="Koleksi Terbaru" books={books.slice(0, 20)} onBookClick={(b) => { setSelectedBook(b); setPage("detail"); window.scrollTo(0,0); }} />
                        {categoriesList.map(cat => <HorizontalSection key={cat} title={`Kategori: ${cat}`} books={books.filter(b => b.kategori === cat)} onBookClick={(b) => { setSelectedBook(b); setPage("detail"); window.scrollTo(0,0); }} />)}
                    </div>
                )}
            </div>
        )}

        {/* --- HALAMAN ABOUT (DIROMBAK TOTAL) --- */}
        {page === "about" && (
            <div className="w-full animate-fade-in min-h-[70vh] flex flex-col items-center py-10 px-4">
                
                {/* 1. BAGIAN LOGO LIBRA */}
                <div className="text-center mb-16 max-w-2xl">
                    <div className="inline-block bg-blue-600 p-6 rounded-3xl shadow-xl mb-6">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-20 h-20 text-white">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
                        </svg>
                    </div>
                    <h1 className="text-5xl font-extrabold text-primary mb-2">LIBRA</h1>
                    <h2 className="text-xl font-semibold opacity-80 mb-4 tracking-wide">Layanan Informasi Buku & Referensi Akademik</h2>
                    <p className="text-base-content/70 leading-relaxed">
                        Platform perpustakaan digital modern yang dirancang untuk memudahkan akses literasi bagi siswa. Dilengkapi dengan teknologi AI untuk rekomendasi cerdas dan sistem peminjaman berbasis QR Code yang cepat dan efisien.
                    </p>
                </div>

                {/* 2. BAGIAN TIM PENGEMBANG (GRID KESAMPING) */}
                <div className="w-full max-w-6xl">
                    <h3 className="text-3xl font-bold text-center mb-10 border-b pb-4 mx-auto max-w-xs">Tim Pengembang</h3>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                        {teamMembers.map((member, idx) => (
                            <div key={idx} className="card bg-base-100 shadow-xl border border-base-200 hover:-translate-y-2 transition-transform duration-300">
                                <figure className="px-4 pt-6">
                                    <div className="avatar">
                                        <div className="w-32 rounded-full ring ring-primary ring-offset-base-100 ring-offset-2 overflow-hidden">
                                            {/* Foto Anggota */}
                                            <img src={member.img} alt={member.name} className="object-cover" />
                                        </div>
                                    </div>
                                </figure>
                                <div className="card-body items-center text-center p-6">
                                    <h2 className="card-title text-lg font-bold leading-tight min-h-[3rem] items-start">{member.name}</h2>
                                    <div className="badge badge-primary badge-outline mb-4">{member.role}</div>
                                    
                                    <div className="card-actions">
                                        <a href={member.ig} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-circle btn-ghost text-pink-600 hover:bg-pink-50" title="Kunjungi Instagram">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
                                        </a>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <footer className="footer footer-center p-4 text-base-content mt-20 opacity-50">
                    <aside>
                        <p>Copyright © 2026 - LIBRA Smart Library Project</p>
                    </aside>
                </footer>
            </div>
        )}

        {page === "detail" && selectedBook && (
            <div className="w-full animate-fade-in py-6">
                <div className="card bg-base-100 shadow-xl overflow-hidden">
                    <div className="flex flex-col lg:flex-row h-full">
                        <div className="bg-base-200 p-8 flex flex-col items-center justify-center lg:w-1/3 border-r border-base-300">
                            <span className="label-text font-bold mb-4 opacity-70">Cover Depan</span>
                            <img src={`/api-perpustakaan/uploads/${selectedBook.cover_depan}`} className="rounded-lg shadow-lg max-h-80 object-cover cursor-zoom-in hover:scale-105 transition-transform" onClick={() => setPreviewImage(`/api-perpustakaan/uploads/${selectedBook.cover_depan}`)} />
                        </div>
                        <div className="card-body p-8 lg:w-1/3 flex flex-col justify-center items-center text-center">
                            <h1 className="card-title text-4xl mb-2 font-bold">{selectedBook.judul}</h1>
                            <div className="flex justify-center gap-2 mb-6">
                                <div className="badge badge-primary p-3 font-bold border-none">{selectedBook.tahun}</div>
                                <div className="badge badge-secondary p-3 font-bold border-none">{selectedBook.kategori}</div>
                                <div className={`badge p-3 font-bold border-none ${parseInt(selectedBook.stok) > 0 ? 'badge-success' : 'badge-error text-white'}`}>{parseInt(selectedBook.stok) > 0 ? `Stok: ${selectedBook.stok}` : 'Out of Stock'}</div>
                            </div>
                            <div className="space-y-2 text-sm opacity-80 mb-8">
                                <p><strong>Penulis:</strong> {selectedBook.penulis}</p>
                                <p><strong>Penerbit:</strong> {selectedBook.penerbit}</p>
                                <p><strong>Halaman:</strong> {selectedBook.halaman} Hal</p>
                            </div>
                            <div className="flex flex-col gap-3 w-full max-w-xs">
                                <button onClick={handleBorrowClick} className="btn border-none shadow-lg hover:scale-105 transition-all text-white w-full bg-blue-600 hover:bg-blue-700" disabled={parseInt(selectedBook.stok) <= 0}>Pinjam Buku Ini</button>
                                <button onClick={() => setPage("user")} className="btn bg-gray-500 hover:bg-gray-600 text-white border-none shadow-md hover:scale-105 transition-all w-full">Kembali</button>
                            </div>
                        </div>
                        <div className="bg-base-200 p-8 flex flex-col items-center justify-center lg:w-1/3 border-l border-base-300">
                            <span className="label-text font-bold mb-4 opacity-70">Cover Belakang</span>
                            <img src={`/api-perpustakaan/uploads/${selectedBook.cover_belakang}`} className="rounded-lg shadow-lg max-h-80 object-cover cursor-zoom-in hover:scale-105 transition-transform" onClick={() => setPreviewImage(`/api-perpustakaan/uploads/${selectedBook.cover_belakang}`)} />
                        </div>
                    </div>
                </div>
            </div>
        )}

        {page === "borrow_form" && (
            <div className="w-full max-w-2xl mx-auto animate-fade-in">
                <div className="alert alert-warning mb-6 shadow-lg text-sm">
                    <div><h3 className="font-bold">⚠️ Peraturan Peminjaman & Denda</h3><ul className="list-disc list-inside"><li>Terlambat: <b>Rp 25.000 / hari</b>.</li><li>Buku Rusak (Basah/Robek): <b>Rp 100.000</b>.</li><li>Buku Hilang: <b>Ganti buku yang sama</b>.</li><li>Maksimal durasi peminjaman: <b>7 Hari</b>.</li></ul></div>
                </div>
                <div className="card bg-base-100 shadow-xl">
                    <div className="card-body">
                        <h2 className="card-title justify-center mb-6">Form Peminjaman Buku</h2>
                        <h3 className="text-center font-bold text-primary mb-4 uppercase">{selectedBook.judul}</h3>
                        <form onSubmit={handleBorrowSubmit} className="flex flex-col gap-4">
                            <input type="text" name="nama" placeholder="Nama Lengkap Peminjam" className="input input-bordered" required onChange={handleBorrowDateChange} />
                            <select name="kelas" className="select select-bordered" required onChange={handleBorrowDateChange} defaultValue=""><option value="" disabled>Pilih Kelas</option>{kelasList.map(k => <option key={k} value={k}>{k}</option>)}</select>
                            <input type="text" name="nis" placeholder="Nomor Induk Siswa (NIS)" className="input input-bordered" required onChange={handleBorrowDateChange} />
                            <div className="flex gap-4">
                                <div className="form-control w-full"><label className="label py-1"><span className="label-text font-semibold">Tanggal Pinjam</span></label><input type="date" name="tgl_pinjam" className="input input-bordered w-full" required onChange={handleBorrowDateChange} /></div>
                                <div className="form-control w-full"><label className="label py-1"><span className="label-text font-semibold">Tanggal Kembali</span></label><input type="date" name="tgl_kembali" className="input input-bordered w-full" required onChange={handleBorrowDateChange} /></div>
                            </div>
                            <div className="card-actions justify-end mt-4 gap-2">
                                <button type="button" onClick={() => setPage("detail")} className="btn bg-red-500 hover:bg-red-600 text-white border-none shadow hover:scale-105 transition-all">Batal</button>
                                <button type="submit" className="btn bg-green-600 hover:bg-green-700 text-white border-none shadow-lg px-8 hover:scale-105 transition-all">Kirim Permintaan</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        )}

        {page === "qr_page" && (
            <div className="flex flex-col items-center justify-center min-h-[70vh] animate-fade-in text-center px-4">
                <h2 className="text-3xl font-bold mb-2 text-primary">Permintaan Terkirim!</h2>
                <p className="text-sm opacity-70 mb-2 max-w-md">Silakan Screenshot atau Download QR Code ini.</p>
                <div className="alert alert-info shadow-lg max-w-md mb-6 text-xs text-left">
                    <div><span className="font-bold block">💡 Info Penting untuk Scan:</span>Jika pakai <b>Google Lens</b>, jangan tekan tombol "Search". <br/>Cukup arahkan kamera, pilih mode <b>"Teks"</b>, atau tunggu tulisan muncul.</div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-xl border-4 border-base-200">
                    <QRCodeCanvas key={qrCodeData} id="qr-code-canvas" value={`KODE PINJAM: ${qrCodeData}`} size={320} bgColor={"#ffffff"} fgColor={"#000000"} level={"M"} includeMargin={true} />
                </div>
                <div className="mt-6 text-2xl font-mono font-bold tracking-widest bg-base-200 px-6 py-2 rounded-lg">{qrCodeData}</div>
                <div className="flex gap-4 mt-8">
                    <button onClick={downloadQRCode} className="btn bg-green-600 hover:bg-green-700 text-white border-none shadow-md hover:scale-105 transition-all flex items-center gap-2">⬇️ Download QR Code</button>
                    <button onClick={() => setPage("user")} className="btn bg-blue-600 hover:bg-blue-700 text-white border-none shadow-md hover:scale-105 transition-all">Kembali ke Beranda</button>
                </div>
            </div>
        )}

        {page === "cms" && (
            <div className="w-full">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
                    <div className="tour-admin-form-container card bg-base-100 shadow-xl h-fit">
                        <div className="card-body">
                            <h2 className="card-title text-primary">{editingId ? "Edit Buku" : "Tambah Buku"}</h2>
                            <form onSubmit={handleSubmitBook} className="flex flex-col gap-2">
                                <div className="tour-admin-group-inputs flex flex-col gap-2">
                                    <input type="text" name="judul" placeholder="Judul" className="input input-bordered input-sm" required onChange={handleInputChange} value={formData.judul} />
                                    <input type="text" name="penulis" placeholder="Penulis" className="input input-bordered input-sm" required onChange={handleInputChange} value={formData.penulis} />
                                    
                                    <div className="flex gap-2">
                                        <div className="w-1/3 relative"><input type="text" inputMode="numeric" name="halaman" placeholder="Hal" className="input input-bordered input-sm w-full" onChange={handleNumericChange} value={formData.halaman} />{inputErrors.halaman && <div className="absolute -top-8 left-0 bg-red-500 text-white text-[10px] px-2 py-1 rounded shadow-lg animate-bounce">Hanya Angka! ❌</div>}</div>
                                        <div className="w-1/3 relative"><input type="text" inputMode="numeric" name="tahun" placeholder="Tahun" className="input input-bordered input-sm w-full" onChange={handleNumericChange} value={formData.tahun} />{inputErrors.tahun && <div className="absolute -top-8 left-0 bg-red-500 text-white text-[10px] px-2 py-1 rounded shadow-lg animate-bounce">Hanya Angka! ❌</div>}</div>
                                        <div className="w-1/3 relative"><input type="text" inputMode="numeric" name="stok" placeholder="Stok" className="input input-bordered input-sm w-full" onChange={handleNumericChange} value={formData.stok} />{inputErrors.stok && <div className="absolute -top-8 left-0 bg-red-500 text-white text-[10px] px-2 py-1 rounded shadow-lg animate-bounce">Hanya Angka! ❌</div>}</div>
                                    </div>

                                    <select name="kategori" className="select select-bordered select-sm" onChange={handleInputChange} value={formData.kategori} required><option value="" disabled>Kategori</option>{categoriesList.map(c => <option key={c} value={c}>{c}</option>)}</select>
                                    <input type="text" name="penerbit" placeholder="Penerbit" className="input input-bordered input-sm" required onChange={handleInputChange} value={formData.penerbit} />
                                </div>
                                <div className="tour-admin-group-covers">
                                    <div className="form-control w-full mt-2"><label className="label py-1"><span className="label-text font-bold">Cover Depan</span></label>{previewDepan && (<div className="mb-2 p-1 border rounded bg-base-200 flex justify-center"><img src={previewDepan} alt="Preview" className="h-24 object-cover rounded" /></div>)}<input type="file" name="cover_depan" className="file-input file-input-bordered file-input-sm w-full" onChange={handleFileChange} /></div>
                                    <div className="form-control w-full"><label className="label py-1"><span className="label-text font-bold">Cover Belakang</span></label>{previewBelakang && (<div className="mb-2 p-1 border rounded bg-base-200 flex justify-center"><img src={previewBelakang} alt="Preview" className="h-24 object-cover rounded" /></div>)}<input type="file" name="cover_belakang" className="file-input file-input-bordered file-input-sm w-full" onChange={handleFileChange} /></div>
                                </div>
                                <button type="submit" className="tour-admin-btn-save btn bg-green-600 hover:bg-green-700 text-white border-none shadow-sm btn-sm mt-4 hover:scale-105 transition-all">{editingId ? "Update" : "Simpan"}</button>
                                {editingId && <button onClick={() => {setEditingId(null); setPreviewDepan(null); setPreviewBelakang(null);}} className="btn bg-red-500 hover:bg-red-600 text-white border-none shadow-sm btn-sm hover:scale-105 transition-all">Batal</button>}
                            </form>
                        </div>
                    </div>
                    <div className="lg:col-span-2 card bg-base-100 shadow-xl">
                        <div className="card-body p-4">
                            <h2 className="card-title mb-4">Database Buku</h2>
                            <div className="overflow-x-auto h-96">
                                <table className="table table-zebra table-sm">
                                    <thead><tr><th>Cover</th><th>Judul</th><th>Stok</th><th>Aksi</th></tr></thead>
                                    <tbody>{Array.isArray(books) && books.map(b => (<tr key={b.id}><td><img src={`/api-perpustakaan/uploads/${b.cover_depan}`} className="w-8 rounded" /></td><td>{b.judul}<br/><span className="text-[10px] opacity-50">{b.penulis}</span></td><td>{b.stok}</td><td><button className="btn btn-ghost btn-xs text-warning" onClick={() => handleEditClick(b)}>Edit</button><button className="btn btn-ghost btn-xs text-error" onClick={() => handleDeleteBook(b.id)}>Hapus</button></td></tr>))}</tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="divider">MANAJEMEN PEMINJAMAN</div>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="tour-admin-otp-section card bg-base-100 shadow-xl h-fit border-l-4 border-accent">
                        <div className="card-body">
                            <h2 className="card-title">Verifikasi OTP</h2>
                            <p className="text-xs opacity-70 mb-2">Input kode OTP dari siswa:</p>
                            <div className="flex gap-2">
                                <input type="text" placeholder="Cth: 123456" className="input input-bordered w-full" value={otpInput} onChange={(e) => setOtpInput(e.target.value)} />
                                <button onClick={handleVerifyOtp} className="btn bg-indigo-600 hover:bg-indigo-700 text-white border-none shadow-md hover:scale-105 transition-all">Cek</button>
                            </div>
                        </div>
                    </div>
                    <div className="tour-admin-table-active lg:col-span-2 card bg-base-100 shadow-xl">
                        <div className="card-body p-4">
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="card-title">Peminjam Aktif</h2>
                                <input type="text" placeholder="Cari Nama..." className="input input-bordered input-sm" value={searchBorrower} onChange={(e) => setSearchBorrower(e.target.value)} />
                            </div>
                            <div className="overflow-x-auto">
                                <table className="table table-sm">
                                    <thead><tr><th>Peminjam</th><th>Buku</th><th>Pinjam</th><th>Kembali</th><th>Denda</th><th>Status</th></tr></thead>
                                    <tbody>{(Array.isArray(borrowList) ? borrowList : []).filter(l => (l.nama_peminjam || "").toLowerCase().includes(searchBorrower.toLowerCase())).map(loan => (
                                        <tr key={loan.id}>
                                            <td><div className="font-bold">{loan.nama_peminjam}</div><div className="text-[10px] opacity-50">{loan.kelas}</div></td>
                                            <td className="max-w-[150px] truncate">{loan.judul}</td>
                                            <td>{loan.tgl_pinjam}</td>
                                            <td>{loan.tgl_kembali}</td>
                                            <td>{loan.status === 'dikembalikan' ? <span className="text-success">-</span> : <span className={calculateFine(loan.tgl_kembali) > 0 ? "text-error font-bold" : "text-success"}>{calculateFine(loan.tgl_kembali) > 0 ? `Rp ${calculateFine(loan.tgl_kembali).toLocaleString()}` : "-"}</span>}</td>
                                            <td className="tour-admin-action-cell">{loan.status === 'meminjam' ? (<button onClick={() => handleReturnBook(loan.id)} className="btn btn-xs btn-outline btn-success hover:scale-105 transition-all">Selesai</button>) : (<span className="badge badge-ghost">Dikembalikan</span>)}</td>
                                        </tr>))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )}

        {page === "login" && (
            <div className="flex justify-center items-center h-[70vh]">
                <div className="card w-96 bg-base-100 shadow-xl">
                    <div className="card-body">
                        <h2 className="card-title justify-center text-2xl font-bold mb-4">Login Admin</h2>
                        {errorMsg && <div className="alert alert-error text-xs py-2 mb-2">{errorMsg}</div>}
                        <form onSubmit={handleLoginSubmit}>
                            <input type="text" placeholder="Username" className="input input-bordered w-full mb-2" value={username} onChange={(e) => setUsername(e.target.value)} />
                            <input type="password" placeholder="Password" className="input input-bordered w-full mb-6" value={password} onChange={(e) => setPassword(e.target.value)} />
                            <div className="card-actions justify-end gap-2">
                                <button type="button" onClick={() => setPage("user")} className="btn bg-gray-500 hover:bg-gray-600 text-white border-none shadow hover:scale-105 transition-all">Batal</button>
                                <button type="submit" className="btn bg-blue-600 hover:bg-blue-700 text-white border-none shadow hover:scale-105 transition-all">Masuk</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        )}
      </div>
    </div>
  )
}

export default App