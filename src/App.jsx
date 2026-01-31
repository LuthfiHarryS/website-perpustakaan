import React, { useState, useEffect, useRef } from 'react'
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import { QRCodeSVG } from 'qrcode.react';

// --- COMPONENT: BOOK CARD ---
const BookCard = ({ book, onClick }) => {
  if (!book) return null;
  return (
    <div onClick={() => onClick(book)} className="card bg-base-100 shadow-xl w-40 md:w-48 flex-shrink-0 cursor-pointer group hover:-translate-y-1 transition-transform duration-300 border border-base-200">
      <figure className="px-3 pt-3 h-56 relative overflow-hidden">
        <img 
            src={`/api-perpustakaan/uploads/${book.cover_depan || 'default.jpg'}`} 
            alt={book.judul} 
            className="rounded-xl h-full w-full object-cover shadow-sm group-hover:scale-105 transition-transform"
            onError={(e) => e.target.src = "https://via.placeholder.com/150?text=No+Cover"} 
        />
      </figure>
      <div className="card-body p-3 text-center">
        <h2 className="font-bold text-sm truncate w-full group-hover:text-primary transition-colors" title={book.judul}>{book.judul || "Tanpa Judul"}</h2>
        <p className="text-xs opacity-70 truncate">{book.penulis || "-"}</p>
        <div className="badge badge-outline badge-xs mx-auto mt-1">{book.kategori || "Umum"}</div>
      </div>
    </div>
  );
};

// --- COMPONENT: HORIZONTAL SCROLL ---
const HorizontalSection = ({ title, books, onBookClick }) => {
  const scrollRef = useRef(null);
  const [showLeft, setShowLeft] = useState(false);
  const [showRight, setShowRight] = useState(false);

  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setShowLeft(scrollLeft > 0);
      setShowRight(scrollLeft < scrollWidth - clientWidth - 1);
    }
  };

  useEffect(() => { checkScroll(); window.addEventListener('resize', checkScroll); return () => window.removeEventListener('resize', checkScroll); }, [books]);
  const scroll = (offset) => { if (scrollRef.current) { scrollRef.current.scrollBy({ left: offset, behavior: 'smooth' }); setTimeout(checkScroll, 300); } };

  if (!books || books.length === 0) return null;

  return (
    <div className="w-full mb-10 relative group/section">
      <h2 className="text-2xl font-bold text-left mb-4 opacity-80 px-1">{title}</h2>
      {showLeft && <button onClick={() => scroll(-300)} className="absolute left-0 top-[55%] -translate-y-1/2 z-10 btn btn-circle btn-sm bg-base-100/80 backdrop-blur shadow-lg border-none hover:bg-white text-primary">❮</button>}
      <div ref={scrollRef} onScroll={checkScroll} className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide px-1 scroll-smooth" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
        {books.map((book) => <BookCard key={book.id || Math.random()} book={book} onClick={onBookClick} />)}
      </div>
      {showRight && <button onClick={() => scroll(300)} className="absolute right-0 top-[55%] -translate-y-1/2 z-10 btn btn-circle btn-sm bg-base-100/80 backdrop-blur shadow-lg border-none hover:bg-white text-primary">❯</button>}
    </div>
  );
};

// --- APP UTAMA ---
function App() {
  const categoriesList = ["Agama", "Bahasa", "Biografi", "Budaya", "E-Modul", "Edukasi", "Filsafat", "Karya Tulis", "Komik", "Novel", "Psikologi", "Sains", "Sejarah", "Self Improvement", "Teknologi"];
  const kelasList = [ "10 IPA 1", "10 IPA 2", "10 IPA 3", "10 IPA 4", "10 IPS 1", "10 IPS 2", "10 IPS 3", "11 IPA 1", "11 IPA 2", "11 IPA 3", "11 IPS 1", "11 IPS 2", "11 IPS 3", "12 IPA 1", "12 IPA 2", "12 IPA 3", "12 IPA 4", "12 IPA 5", "12 IPS 1", "12 IPS 2", "12 IPS 3" ];

  const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");
  const [page, setPage] = useState("user"); 
  
  const [books, setBooks] = useState([]);
  const [borrowList, setBorrowList] = useState([]);
  
  const [selectedBook, setSelectedBook] = useState(null);
  const [refresh, setRefresh] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(""); 
  const [previewImage, setPreviewImage] = useState(null); 

  // Form State
  const [borrowForm, setBorrowForm] = useState({ nama: "", kelas: "", nis: "", tgl_pinjam: "", tgl_kembali: "" });
  const [qrCodeData, setQrCodeData] = useState("QR_TEST"); 
  const [otpInput, setOtpInput] = useState(""); 
  const [searchBorrower, setSearchBorrower] = useState(""); 

  const [editingId, setEditingId] = useState(null); 
  const [formData, setFormData] = useState({ judul: "", penulis: "", halaman: "", penerbit: "", tahun: "", stok: "", kategori: "", cover_depan: null, cover_belakang: null });
  const [previewDepan, setPreviewDepan] = useState(null);
  const [previewBelakang, setPreviewBelakang] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // --- FETCH DATA ---
  useEffect(() => {
    fetch("/api-perpustakaan/get_books.php")
      .then(res => res.json())
      .then(data => {
          if (Array.isArray(data)) setBooks(data);
          else setBooks([]);
      })
      .catch(() => setBooks([]));

    if(page === 'cms') {
        fetch("/api-perpustakaan/get_borrowings.php")
          .then(res => res.json())
          .then(data => {
              if (Array.isArray(data)) setBorrowList(data);
              else setBorrowList([]);
          })
          .catch(() => setBorrowList([]));
    }
  }, [refresh, page]);

  useEffect(() => { document.querySelector("html").setAttribute("data-theme", theme); }, [theme]);
  const handleToggleTheme = (e) => { const t = e.target.checked ? "dark" : "light"; setTheme(t); localStorage.setItem("theme", t); };

  const filteredBooks = books.filter((book) => {
    return (book.judul || "").toLowerCase().includes(searchTerm.toLowerCase()) && (selectedCategory === "" || book.kategori === selectedCategory);
  });

  const handleBorrowClick = () => {
    if(parseInt(selectedBook.stok || 0) <= 0) return alert("Stok habis!");
    setBorrowForm({ nama: "", kelas: "", nis: "", tgl_pinjam: "", tgl_kembali: "" });
    setPage("borrow_form");
  };

  const handleBorrowDateChange = (e) => {
    setBorrowForm({ ...borrowForm, [e.target.name]: e.target.value });
  };

  const handleBorrowSubmit = async (e) => {
    e.preventDefault();
    if(!borrowForm.tgl_pinjam || !borrowForm.tgl_kembali) return alert("Lengkapi tanggal!");
    
    const start = new Date(borrowForm.tgl_pinjam);
    const end = new Date(borrowForm.tgl_kembali);
    const diffDays = Math.ceil(Math.abs(end - start) / (1000 * 60 * 60 * 24));
    
    if (diffDays > 7) return alert("Maksimal 7 hari!");
    if (end < start) return alert("Tanggal kembali salah!");

    const payload = { ...borrowForm, book_id: selectedBook.id };
    try {
        const res = await fetch("/api-perpustakaan/borrow_request.php", { method: "POST", body: JSON.stringify(payload) });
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
    } catch (err) { alert("Gagal verifikasi"); }
  };

  const handleReturnBook = async (id) => {
    if(!confirm("Kembalikan buku?")) return;
    try {
        await fetch("/api-perpustakaan/return_book.php", { method: "POST", body: JSON.stringify({ id }) });
        setRefresh(!refresh);
    } catch (err) { alert("Error"); }
  };

  const calculateFine = (dueDate) => {
    if (!dueDate) return 0;
    const today = new Date();
    const due = new Date(dueDate);
    today.setHours(0,0,0,0); due.setHours(0,0,0,0);
    if (today > due) {
        const diffDays = Math.ceil(Math.abs(today - due) / (1000 * 60 * 60 * 24)); 
        return diffDays * 25000;
    }
    return 0;
  };

  const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
  
  // --- HANDLER FILE DENGAN PREVIEW ---
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    const name = e.target.name;
    if (file) {
        setFormData({ ...formData, [name]: file });
        // Buat URL preview
        const url = URL.createObjectURL(file);
        if (name === "cover_depan") setPreviewDepan(url);
        if (name === "cover_belakang") setPreviewBelakang(url);
    }
  };

  const handleSubmitBook = async (e) => {
    e.preventDefault(); setIsSubmitting(true);
    const data = new FormData();
    Object.keys(formData).forEach(k => {
        if(formData[k]) data.append(k, formData[k]);
    });
    if(editingId) data.append("id", editingId);
    let url = editingId ? "/api-perpustakaan/update_book.php" : "/api-perpustakaan/add_book.php";
    
    try {
        const res = await fetch(url, { method: "POST", body: data });
        const result = await res.json();
        if(result.status === 'success') {
            alert(result.message);
            setRefresh(!refresh); 
            e.target.reset(); 
            setEditingId(null); 
            setPreviewDepan(null); 
            setPreviewBelakang(null);
            setFormData({ judul: "", penulis: "", halaman: "", penerbit: "", tahun: "", stok: "", kategori: "", cover_depan: null, cover_belakang: null });
        } else {
            alert("Gagal: " + result.message);
        }
    } catch(err) { alert("Error Server"); }
    setIsSubmitting(false);
  };

  const handleEditClick = (book) => {
    setEditingId(book.id); 
    setFormData({
        judul: book.judul, penulis: book.penulis, 
        halaman: book.halaman, penerbit: book.penerbit, 
        tahun: book.tahun, stok: book.stok, kategori: book.kategori, 
        cover_depan: null, cover_belakang: null
    });
    // Set preview ke gambar dari server saat edit
    setPreviewDepan(`/api-perpustakaan/uploads/${book.cover_depan}`);
    setPreviewBelakang(`/api-perpustakaan/uploads/${book.cover_belakang}`);
  };

  const handleDeleteBook = async (id) => { if(confirm("Hapus?")) { await fetch("/api-perpustakaan/delete_book.php", {body: JSON.stringify({id}), method:"POST"}); setRefresh(!refresh); }};
  const handleLoginSubmit = async (e) => { e.preventDefault(); const res = await fetch("/api-perpustakaan/login.php", {method:"POST", body:JSON.stringify({username, password})}); const json = await res.json(); if(json.status === "success") setPage("cms"); else setErrorMsg(json.message); };
  const resetHome = () => { setPage("user"); setSearchTerm(""); setSelectedCategory(""); };

  return (
    <div className="min-h-screen bg-base-200 font-sans transition-colors duration-300">
      
      {/* PREVIEW IMAGE MODAL */}
      {previewImage && (
        <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm flex items-center justify-center">
            <TransformWrapper>
                {({ zoomIn, zoomOut }) => (
                    <>
                        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-[101] flex gap-4">
                            <button onClick={() => zoomOut()} className="btn btn-circle bg-white text-black font-bold">-</button>
                            <button onClick={() => zoomIn()} className="btn btn-circle bg-white text-black font-bold">+</button>
                            <button onClick={() => setPreviewImage(null)} className="btn btn-circle bg-red-500 text-white font-bold">✕</button>
                        </div>
                        <TransformComponent wrapperStyle={{width:"100vw", height:"100vh"}} contentStyle={{display:"flex", justifyContent:"center", alignItems:"center"}}>
                            <img src={previewImage} className="max-w-[90vw] max-h-[90vh] object-contain" />
                        </TransformComponent>
                    </>
                )}
            </TransformWrapper>
        </div>
      )}

      {/* NAVBAR */}
      <div className="navbar bg-base-100 shadow-sm fixed top-0 z-50">
        <div className="navbar-start">
            <div className="dropdown">
                <div tabIndex={0} role="button" className="btn btn-ghost btn-circle"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h7" /></svg></div>
                <ul tabIndex={0} className="menu menu-sm dropdown-content bg-base-100 rounded-box z-1 mt-3 w-52 p-2 shadow">
                    <li><a onClick={resetHome}>Homepage</a></li>
                    {page === "cms" ? <li><a onClick={() => setPage("user")} className="text-error font-bold">LOGOUT</a></li> : <li><a onClick={() => setPage("login")} className="text-primary font-bold">LOGIN ADMIN</a></li>}
                </ul>
            </div>
        </div>
        <div className="navbar-center"><a className="btn btn-ghost text-xl cursor-pointer" onClick={resetHome}>{page === "cms" ? "CMS Perpustakaan" : "Perpustakaan SMA"}</a></div>
        <div className="navbar-end">
            <button className="btn btn-ghost btn-circle" onClick={() => alert("Halaman Help akan segera hadir!")}>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            </button>
            <label className="swap swap-rotate btn btn-ghost btn-circle">
                <input type="checkbox" onChange={handleToggleTheme} checked={theme === "dark"} />
                <svg className="swap-off fill-current w-6 h-6" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M5.64,17l-.71.71a1,1,0,0,0,0,1.41,1,1,0,0,0,1.41,0l.71-.71A1,1,0,0,0,5.64,17ZM5,12a1,1,0,0,0-1-1H3a1,1,0,0,0,0,2H4A1,1,0,0,0,5,12Zm7-7a1,1,0,0,0,1-1V3a1,1,0,0,0-2,0V4A1,1,0,0,0,12,5ZM5.64,7.05a1,1,0,0,0,.7.29,1,1,0,0,0,.71-.29,1,1,0,0,0,0-1.41l-.71-.71A1,1,0,0,0,4.93,6.34Zm12,.29a1,1,0,0,0,.7-.29l.71-.71a1,1,0,1,0-1.41-1.41L17,5.64a1,1,0,0,0,0,1.41A1,1,0,0,0,17.66,7.34ZM21,11H20a1,1,0,0,0,0,2h1a1,1,0,0,0,0-2Zm-9,8a1,1,0,0,0-1,1v1a1,1,0,0,0,2,0V20A1,1,0,0,0,12,19ZM18.36,17A1,1,0,0,0,17,18.36l.71.71a1,1,0,0,0,1.41,0,1,1,0,0,0,0-1.41ZM12,6.5A5.5,5.5,0,1,0,17.5,12,5.51,5.51,0,0,0,12,6.5Zm0,9A3.5,3.5,0,1,1,15.5,12,3.5,3.5,0,0,1,12,15.5Z"/></svg>
                <svg className="swap-on fill-current w-6 h-6" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M21.64,13a1,1,0,0,0-1.05-.14,8.05,8.05,0,0,1-3.37.73A8.15,8.15,0,0,1,9.08,5.49a8.59,8.59,0,0,1,.25-2A1,1,0,0,0,8,2.36,10.14,10.14,0,1,0,21.64,13Zm-9.5,6.69A8.14,8.14,0,0,1,7.08,5.22v.27A10.15,10.15,0,0,0,17.22,15.63a9.79,9.79,0,0,0,2.1-.22A8.11,8.11,0,0,1,12.14,19.73Z"/></svg>
            </label>
        </div>
      </div>

      <div className="pt-24 px-4 pb-10 max-w-7xl mx-auto flex flex-col">
        {/* ... (USER HOME, DETAIL, BORROW FORM SAMA SEPERTI SEBELUMNYA) ... */}
        {page === "user" && (
            <div className="w-full flex flex-col items-start animate-fade-in">
                <div className="w-full flex flex-col md:flex-row gap-2 my-8 justify-center items-center">
                    <input type="text" className="input input-bordered rounded-full w-full md:max-w-md" placeholder="Cari judul..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                    <select className="select select-bordered rounded-full w-full md:w-56" value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
                        <option value="">Semua Kategori</option>
                        {categoriesList.map((cat, idx) => <option key={idx} value={cat}>{cat}</option>)}
                    </select>
                </div>
                {searchTerm || selectedCategory ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6 w-full">
                        {filteredBooks.map(book => <BookCard key={book.id} book={book} onClick={(b) => { setSelectedBook(b); setPage("detail"); window.scrollTo(0,0); }} />)}
                    </div>
                ) : (
                    <div className="w-full flex flex-col gap-8">
                        <HorizontalSection title="Koleksi Terbaru" books={books.slice(0, 20)} onBookClick={(b) => { setSelectedBook(b); setPage("detail"); window.scrollTo(0,0); }} />
                        {categoriesList.map(cat => <HorizontalSection key={cat} title={`Kategori: ${cat}`} books={books.filter(b => b.kategori === cat)} onBookClick={(b) => { setSelectedBook(b); setPage("detail"); window.scrollTo(0,0); }} />)}
                    </div>
                )}
            </div>
        )}

        {page === "detail" && selectedBook && (
            <div className="w-full animate-fade-in py-6">
                <div className="card lg:card-side bg-base-100 shadow-xl overflow-hidden">
                    <div className="bg-base-200 p-8 flex flex-col items-center justify-center gap-6 lg:w-1/3">
                        <img src={`/api-perpustakaan/uploads/${selectedBook.cover_depan}`} className="rounded-lg shadow-lg max-h-80 object-cover cursor-zoom-in" onClick={() => setPreviewImage(`/api-perpustakaan/uploads/${selectedBook.cover_depan}`)} />
                        <img src={`/api-perpustakaan/uploads/${selectedBook.cover_belakang}`} className="rounded-lg shadow-lg max-h-80 object-cover cursor-zoom-in" onClick={() => setPreviewImage(`/api-perpustakaan/uploads/${selectedBook.cover_belakang}`)} />
                    </div>
                    <div className="card-body lg:w-2/3">
                        <h1 className="card-title text-4xl mb-2 font-bold">{selectedBook.judul}</h1>
                        <div className="flex gap-2 mb-6">
                            <div className="badge badge-primary p-3 font-bold border-none">{selectedBook.tahun}</div>
                            <div className="badge badge-secondary p-3 font-bold border-none">{selectedBook.kategori}</div>
                            <div className={`badge p-3 font-bold border-none ${parseInt(selectedBook.stok) > 0 ? 'badge-success' : 'badge-error text-white'}`}>
                                {parseInt(selectedBook.stok) > 0 ? `Stok: ${selectedBook.stok}` : 'Out of Stock'}
                            </div>
                        </div>
                        <div className="card-actions justify-end mt-10 gap-4">
                            <button onClick={() => setPage("user")} className="btn bg-gray-500 hover:bg-gray-600 text-white border-none shadow-md hover:scale-105 transition-all">Kembali</button>
                            <button onClick={handleBorrowClick} className={`btn border-none shadow-lg hover:scale-105 transition-all text-white ${parseInt(selectedBook.stok) > 0 ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-400 cursor-not-allowed'}`} disabled={parseInt(selectedBook.stok) <= 0}>
                                {parseInt(selectedBook.stok) > 0 ? 'Pinjam Buku Ini' : 'Stok Habis'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        )}

        {page === "borrow_form" && (
            <div className="w-full max-w-2xl mx-auto animate-fade-in">
                <div className="alert alert-warning mb-6 shadow-lg text-sm">
                    <div>
                        <h3 className="font-bold">⚠️ Peraturan Peminjaman & Denda</h3>
                        <ul className="list-disc list-inside">
                            <li>Terlambat: <b>Rp 25.000 / hari</b>.</li>
                            <li>Buku Rusak (Basah/Robek): <b>Rp 100.000</b>.</li>
                            <li>Buku Hilang: <b>Ganti buku yang sama</b>.</li>
                            <li>Maksimal durasi peminjaman: <b>7 Hari</b>.</li>
                        </ul>
                    </div>
                </div>
                <div className="card bg-base-100 shadow-xl">
                    <div className="card-body">
                        <h2 className="card-title justify-center mb-6">Form Peminjaman Buku</h2>
                        <h3 className="text-center font-bold text-primary mb-4 uppercase">{selectedBook.judul}</h3>
                        <form onSubmit={handleBorrowSubmit} className="flex flex-col gap-4">
                            <input type="text" name="nama" placeholder="Nama Lengkap Peminjam" className="input input-bordered" required onChange={handleBorrowDateChange} />
                            <select name="kelas" className="select select-bordered" required onChange={handleBorrowDateChange} defaultValue="">
                                <option value="" disabled>Pilih Kelas</option>
                                {kelasList.map(k => <option key={k} value={k}>{k}</option>)}
                            </select>
                            <input type="text" name="nis" placeholder="Nomor Induk Siswa (NIS)" className="input input-bordered" required onChange={handleBorrowDateChange} />
                            <div className="flex gap-4">
                                <div className="w-1/2">
                                    <label className="label"><span className="label-text">Tanggal Pinjam</span></label>
                                    <input type="date" name="tgl_pinjam" className="input input-bordered w-full" required onChange={handleBorrowDateChange} />
                                </div>
                                <div className="w-1/2">
                                    <label className="label"><span className="label-text">Tanggal Kembali (Max 7 Hari)</span></label>
                                    <input type="date" name="tgl_kembali" className="input input-bordered w-full" required onChange={handleBorrowDateChange} />
                                </div>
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
            <div className="flex flex-col items-center justify-center h-[60vh] animate-fade-in text-center">
                <h2 className="text-3xl font-bold mb-4 text-primary">Permintaan Terkirim!</h2>
                <div className="bg-white p-4 rounded-xl shadow-xl">
                    <QRCodeSVG value={qrCodeData} size={256} />
                </div>
                <div className="mt-4 text-xl font-mono font-bold tracking-widest">{qrCodeData}</div>
                <button onClick={() => setPage("user")} className="btn bg-blue-600 hover:bg-blue-700 text-white border-none mt-8 shadow-md hover:scale-105 transition-all">Kembali ke Beranda</button>
            </div>
        )}

        {/* === PAGE 5: CMS / ADMIN === */}
        {page === "cms" && (
            <div className="w-full">
                {/* INPUT BUKU DENGAN LABEL DAN PREVIEW */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
                    <div className="card bg-base-100 shadow-xl h-fit">
                        <div className="card-body">
                            <h2 className="card-title text-primary">{editingId ? "Edit Buku" : "Tambah Buku"}</h2>
                            <form onSubmit={handleSubmitBook} className="flex flex-col gap-2">
                                <input type="text" name="judul" placeholder="Judul" className="input input-bordered input-sm" required onChange={handleInputChange} value={formData.judul} />
                                <input type="text" name="penulis" placeholder="Penulis" className="input input-bordered input-sm" required onChange={handleInputChange} value={formData.penulis} />
                                <div className="flex gap-2">
                                    <input type="text" name="halaman" placeholder="Hal" className="input input-bordered input-sm w-1/3" onChange={handleInputChange} value={formData.halaman} />
                                    <input type="number" name="tahun" placeholder="Tahun" className="input input-bordered input-sm w-1/3" onChange={handleInputChange} value={formData.tahun} />
                                    <input type="number" name="stok" placeholder="Stok" className="input input-bordered input-sm w-1/3" onChange={handleInputChange} value={formData.stok} />
                                </div>
                                <select name="kategori" className="select select-bordered select-sm" onChange={handleInputChange} value={formData.kategori} required>
                                    <option value="" disabled>Kategori</option>
                                    {categoriesList.map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                                <input type="text" name="penerbit" placeholder="Penerbit" className="input input-bordered input-sm" required onChange={handleInputChange} value={formData.penerbit} />
                                
                                {/* INPUT FILE COVER DEPAN */}
                                <div className="form-control w-full mt-2">
                                    <label className="label py-1"><span className="label-text font-bold">Cover Depan</span></label>
                                    {previewDepan && (
                                        <div className="mb-2 p-1 border rounded bg-base-200 flex justify-center">
                                            <img src={previewDepan} alt="Preview" className="h-24 object-cover rounded" />
                                        </div>
                                    )}
                                    <input type="file" name="cover_depan" className="file-input file-input-bordered file-input-sm w-full" onChange={handleFileChange} />
                                </div>

                                {/* INPUT FILE COVER BELAKANG */}
                                <div className="form-control w-full">
                                    <label className="label py-1"><span className="label-text font-bold">Cover Belakang</span></label>
                                    {previewBelakang && (
                                        <div className="mb-2 p-1 border rounded bg-base-200 flex justify-center">
                                            <img src={previewBelakang} alt="Preview" className="h-24 object-cover rounded" />
                                        </div>
                                    )}
                                    <input type="file" name="cover_belakang" className="file-input file-input-bordered file-input-sm w-full" onChange={handleFileChange} />
                                </div>

                                <button type="submit" className="btn bg-green-600 hover:bg-green-700 text-white border-none shadow-sm btn-sm mt-4 hover:scale-105 transition-all">{editingId ? "Update" : "Simpan"}</button>
                                {editingId && <button onClick={() => {setEditingId(null); setPreviewDepan(null); setPreviewBelakang(null);}} className="btn bg-red-500 hover:bg-red-600 text-white border-none shadow-sm btn-sm hover:scale-105 transition-all">Batal</button>}
                            </form>
                        </div>
                    </div>
                    {/* ... BAGIAN TABEL BUKU TETAP SAMA ... */}
                    <div className="lg:col-span-2 card bg-base-100 shadow-xl">
                        <div className="card-body p-4">
                            <h2 className="card-title mb-4">Database Buku</h2>
                            <div className="overflow-x-auto h-96">
                                <table className="table table-zebra table-sm">
                                    <thead><tr><th>Cover</th><th>Judul</th><th>Stok</th><th>Aksi</th></tr></thead>
                                    <tbody>
                                        {Array.isArray(books) && books.map(b => (
                                            <tr key={b.id}>
                                                <td><img src={`/api-perpustakaan/uploads/${b.cover_depan}`} className="w-8 rounded" /></td>
                                                <td>{b.judul}<br/><span className="text-[10px] opacity-50">{b.penulis}</span></td>
                                                <td>{b.stok}</td>
                                                <td>
                                                    <button className="btn btn-ghost btn-xs text-warning" onClick={() => handleEditClick(b)}>Edit</button>
                                                    <button className="btn btn-ghost btn-xs text-error" onClick={() => handleDeleteBook(b.id)}>Hapus</button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>

                {/* PEMINJAMAN */}
                <div className="divider">MANAJEMEN PEMINJAMAN</div>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="card bg-base-100 shadow-xl h-fit border-l-4 border-accent">
                        <div className="card-body">
                            <h2 className="card-title">Verifikasi OTP</h2>
                            <p className="text-xs opacity-70 mb-2">Input kode OTP dari siswa:</p>
                            <div className="flex gap-2">
                                <input type="text" placeholder="Cth: 123456" className="input input-bordered w-full" value={otpInput} onChange={(e) => setOtpInput(e.target.value)} />
                                <button onClick={handleVerifyOtp} className="btn bg-indigo-600 hover:bg-indigo-700 text-white border-none shadow-md hover:scale-105 transition-all">Cek</button>
                            </div>
                        </div>
                    </div>
                    <div className="lg:col-span-2 card bg-base-100 shadow-xl">
                        <div className="card-body p-4">
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="card-title">Peminjam Aktif</h2>
                                <input type="text" placeholder="Cari Nama..." className="input input-bordered input-sm" value={searchBorrower} onChange={(e) => setSearchBorrower(e.target.value)} />
                            </div>
                            <div className="overflow-x-auto">
                                <table className="table table-sm">
                                    <thead><tr><th>Peminjam</th><th>Buku</th><th>Kembali</th><th>Denda</th><th>Status</th></tr></thead>
                                    <tbody>
                                        {(Array.isArray(borrowList) ? borrowList : [])
                                            .filter(l => (l.nama_peminjam || "").toLowerCase().includes(searchBorrower.toLowerCase()))
                                            .map(loan => (
                                                <tr key={loan.id}>
                                                    <td>
                                                        <div className="font-bold">{loan.nama_peminjam}</div>
                                                        <div className="text-[10px] opacity-50">{loan.kelas}</div>
                                                    </td>
                                                    <td className="max-w-[150px] truncate">{loan.judul}</td>
                                                    <td>{loan.tgl_kembali}</td>
                                                    <td className={calculateFine(loan.tgl_kembali) > 0 ? "text-error font-bold" : "text-success"}>
                                                        {calculateFine(loan.tgl_kembali) > 0 ? `Rp ${calculateFine(loan.tgl_kembali).toLocaleString()}` : "-"}
                                                    </td>
                                                    <td>
                                                        {loan.status === 'meminjam' ? (
                                                            <button onClick={() => handleReturnBook(loan.id)} className="btn btn-xs btn-outline btn-success hover:scale-105 transition-all">Selesai</button>
                                                        ) : (
                                                            <span className="badge badge-ghost">Dikembalikan</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        {(!Array.isArray(borrowList) || borrowList.length === 0) && (
                                            <tr><td colSpan="5" className="text-center py-4 opacity-50">Belum ada data peminjaman.</td></tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )}

        {/* LOGIN PAGE */}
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