import React, { useState, useEffect, useRef } from 'react';
import BookCard from './BookCard';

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
        {books.map((book, idx) => ( // Ambil idx (index)
            <BookCard 
                key={book.id || Math.random()} 
                book={book} 
                onClick={onBookClick} 
                index={idx} // Kirim index ke BookCard
            />
        ))}
      </div>
      {showRight && <button onClick={() => scroll(300)} className="absolute right-0 top-[55%] -translate-y-1/2 z-10 btn btn-circle btn-sm bg-base-100/80 backdrop-blur shadow-lg border-none hover:bg-white text-primary">❯</button>}
    </div>
  );
};

export default HorizontalSection;