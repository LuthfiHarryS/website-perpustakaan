import React from 'react';

const HelpModal = ({ isOpen, onClose, onSelectTour, isAdmin }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 transition-all duration-300">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl p-6 relative transform transition-all scale-100 text-gray-800">
        
        <button onClick={onClose} className="btn btn-sm btn-circle btn-ghost absolute right-3 top-3 text-gray-500 hover:bg-gray-100">✕</button>
        
        <div className="text-center mb-8 mt-2">
            <h3 className="font-bold text-3xl text-gray-800 mb-2">
                {isAdmin ? "Bantuan Admin 🛠️" : "Pusat Bantuan 💡"}
            </h3>
            <p className="text-gray-500">Pilih panduan di bawah ini:</p>
        </div>
        
        <div className="grid grid-cols-1 gap-4">
          
          {/* --- JIKA MODE ADMIN --- */}
          {isAdmin ? (
            <>
                <div onClick={() => onSelectTour('add_book')} className="flex items-center gap-4 p-4 border rounded-xl hover:bg-purple-50 hover:border-purple-300 cursor-pointer transition-all group">
                    <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">📚</div>
                    <div className="text-left">
                        <h4 className="font-bold text-gray-800 group-hover:text-purple-700">Cara Menambah Buku</h4>
                        <p className="text-xs text-gray-500">Input data buku baru ke sistem.</p>
                    </div>
                    <div className="ml-auto text-gray-400 group-hover:text-purple-500">➜</div>
                </div>

                <div onClick={() => onSelectTour('finish_loan')} className="flex items-center gap-4 p-4 border rounded-xl hover:bg-orange-50 hover:border-orange-300 cursor-pointer transition-all group">
                    <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">✅</div>
                    <div className="text-left">
                        <h4 className="font-bold text-gray-800 group-hover:text-orange-700">Selesaikan Peminjaman</h4>
                        <p className="text-xs text-gray-500">Verifikasi pengembalian buku siswa.</p>
                    </div>
                    <div className="ml-auto text-gray-400 group-hover:text-orange-500">➜</div>
                </div>
            </>
          ) : (
            /* --- JIKA MODE USER (SISWA) --- */
            <>
                <div onClick={() => onSelectTour('borrow')} className="flex items-center gap-4 p-4 border rounded-xl hover:bg-blue-50 hover:border-blue-300 cursor-pointer transition-all group">
                    <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">📖</div>
                    <div className="text-left">
                        <h4 className="font-bold text-gray-800 group-hover:text-blue-700">Cara Meminjam Buku</h4>
                        <p className="text-xs text-gray-500">Panduan langkah meminjam buku fisik.</p>
                    </div>
                    <div className="ml-auto text-gray-400 group-hover:text-blue-500">➜</div>
                </div>

                <div onClick={() => onSelectTour('search')} className="flex items-center gap-4 p-4 border rounded-xl hover:bg-green-50 hover:border-green-300 cursor-pointer transition-all group">
                    <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">🔍</div>
                    <div className="text-left">
                        <h4 className="font-bold text-gray-800 group-hover:text-green-700">Cara Mencari Buku</h4>
                        <p className="text-xs text-gray-500">Tips menggunakan fitur pencarian.</p>
                    </div>
                    <div className="ml-auto text-gray-400 group-hover:text-green-500">➜</div>
                </div>
            </>
          )}

        </div>
        <div className="mt-6 text-center text-xs text-gray-400">Klik di luar kotak untuk menutup</div>
      </div>
      <div className="absolute inset-0 -z-10" onClick={onClose}></div>
    </div>
  );
};

export default HelpModal;