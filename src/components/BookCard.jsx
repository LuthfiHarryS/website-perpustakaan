import React from 'react';

const BookCard = ({ book, onClick, index }) => { // Tambah prop 'index'
  if (!book) return null;
  return (
    <div 
        onClick={() => onClick(book)} 
        // Logic: Jika index = 0 (buku pertama), tambahkan class 'tour-book-card'
        className={`card bg-base-100 shadow-xl w-40 md:w-48 flex-shrink-0 cursor-pointer group hover:-translate-y-1 transition-transform duration-300 border border-base-200 ${index === 0 ? 'tour-book-card' : ''}`}
    >
      <figure className="px-3 pt-3 h-56 relative overflow-hidden">
        <img 
            src={`/api-perpustakaan/uploads/${book.cover_depan || 'default.jpg'}`} 
            alt={book.judul} 
            className="rounded-xl h-full w-full object-cover shadow-sm group-hover:scale-105 transition-transform"
            onError={(e) => e.target.src = "https://via.placeholder.com/150?text=No+Cover"} 
        />
      </figure>
      <div className="card-body p-3 text-center items-center">
        <h2 className="font-bold text-sm truncate w-full group-hover:text-primary transition-colors" title={book.judul}>{book.judul || "Tanpa Judul"}</h2>
        <p className="text-xs opacity-70 truncate">{book.penulis || "-"}</p>
        <div className="badge badge-outline badge-xs mt-1">{book.kategori || "Umum"}</div>
      </div>
    </div>
  );
};

export default BookCard;