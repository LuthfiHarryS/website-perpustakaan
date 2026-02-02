import { Link, useLocation } from 'react-router-dom'

const TITLE = 'PERPUSTAKAAN SMAN ……'

export function Header({ onOpenSearch }) {
  const location = useLocation()

  return (
    <header className="bg-white/60 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <div className="flex items-center gap-4">
          <Link
            to="/books"
            className="text-sm font-medium text-slate-800 hover:text-slate-950"
          >
            Daftar buku
          </Link>
          <span className="hidden text-xs text-slate-500 md:inline">
            {location.pathname === '/' ? 'Beranda' : ''}
          </span>
        </div>

        <div className="text-center">
          <div className="text-xl font-semibold tracking-wide text-slate-900 md:text-2xl">
            {TITLE}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSearch}
            className="grid size-10 place-items-center rounded-full border border-slate-900/20 bg-white/70 text-lg text-slate-900 hover:bg-white"
            aria-label="Cari buku"
            title="Cari buku"
          >
            🔍
          </button>
          <button
            type="button"
            className="grid size-10 place-items-center rounded-full border border-slate-900/20 bg-white/70 text-lg text-slate-900 hover:bg-white"
            aria-label="Bantuan"
            title="Bantuan"
            onClick={() => {
              alert(
                'Tips:\n- Klik 🔍 untuk cari judul\n- Buka "Daftar buku" untuk filter genre & sorting\n- Tanyakan chatbot: "Rekomendasi buku self improvement"',
              )
            }}
          >
            ❓
          </button>
        </div>
      </div>
    </header>
  )
}


