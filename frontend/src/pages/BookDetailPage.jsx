import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { apiGet } from '../lib/api.js'

export function BookDetailPage() {
  const { id } = useParams()
  const [book, setBook] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let mounted = true
    async function load() {
      try {
        setLoading(true)
        const data = await apiGet(`/api/books/${id}`)
        if (!mounted) return
        setBook(data?.book ?? null)
        setError('')
      } catch (e) {
        if (!mounted) return
        setError(e.message || 'Gagal memuat detail buku.')
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => {
      mounted = false
    }
  }, [id])

  return (
    <div className="space-y-5">
      <div>
        <Link to="/books" className="text-sm font-medium text-white/90 hover:text-white">
          ← Kembali ke daftar buku
        </Link>
      </div>

      <section className="panel rounded-3xl p-6 shadow-lg ring-1 ring-black/5">
        {loading && <div className="text-sm text-slate-700">Memuat...</div>}
        {error && <div className="text-sm text-red-700">{error}</div>}

        {!loading && !error && book && (
          <div className="grid gap-6 md:grid-cols-[200px,1fr]">
            <div className="mx-auto w-full max-w-[200px] overflow-hidden rounded-2xl bg-slate-100">
              <img
                src={book.cover_url}
                alt={book.judul}
                className="h-auto w-full object-cover"
              />
            </div>

            <div>
              <div className="text-2xl font-semibold text-slate-900">{book.judul}</div>
              <div className="mt-1 text-sm text-slate-700">{book.pengarang}</div>

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <Info label="Genre" value={(book.genre || []).join(', ')} />
                <Info label="Tahun terbit" value={String(book.tahun_terbit)} />
                <Info label="Penerbit" value={book.penerbit} />
                <Info label="Bahasa" value={book.bahasa} />
                <Info label="Jumlah halaman" value={String(book.jumlah_halaman)} />
                <Info label="Status" value={book.status} />
              </div>

              <div className="mt-6">
                <div className="text-sm font-semibold text-slate-900">Sinopsis</div>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-800">
                  {book.sinopsis}
                </p>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}

function Info({ label, value }) {
  return (
    <div className="rounded-2xl bg-white/70 p-4 ring-1 ring-black/5">
      <div className="text-xs font-semibold uppercase tracking-wide text-slate-600">
        {label}
      </div>
      <div className="mt-1 text-sm text-slate-900">{value || '-'}</div>
    </div>
  )
}


