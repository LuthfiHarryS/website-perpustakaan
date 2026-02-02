import { Link } from 'react-router-dom'

export function BookCard({ book }) {
  return (
    <Link
      to={`/books/${book._id}`}
      className="group overflow-hidden rounded-2xl bg-white/80 shadow-sm ring-1 ring-black/5 hover:bg-white"
    >
      <div className="aspect-[2/3] w-full overflow-hidden bg-slate-100">
        <img
          src={book.cover_url}
          alt={book.judul}
          className="h-full w-full object-cover transition group-hover:scale-[1.02]"
          loading="lazy"
        />
      </div>
      <div className="p-3">
        <div className="line-clamp-2 text-sm font-semibold text-slate-900">
          {book.judul}
        </div>
      </div>
    </Link>
  )
}


