import { useEffect, useState } from 'react'
import { apiGet } from '../lib/api.js'
import { BookCard } from '../components/BookCard.jsx'
import { Chatbot } from '../components/Chatbot.jsx'

export function HomePage() {
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let mounted = true
    async function load() {
      try {
        setLoading(true)
        const data = await apiGet('/api/books/random')
        if (!mounted) return
        setBooks(data?.books ?? [])
        setError('')
      } catch (e) {
        if (!mounted) return
        setError(e.message || 'Gagal memuat buku.')
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => {
      mounted = false
    }
  }, [])

  return (
    <div className="space-y-6">
      <section className="panel rounded-3xl p-6 shadow-lg ring-1 ring-black/5">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <div className="text-lg font-semibold text-slate-900">Rekomendasi acak</div>
            <div className="text-sm text-slate-700">
              Refresh halaman untuk mendapatkan 10 buku random baru.
            </div>
          </div>
        </div>

        {loading && <div className="text-sm text-slate-700">Memuat...</div>}
        {error && <div className="text-sm text-red-700">{error}</div>}

        {!loading && !error && (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
            {books.map((b) => (
              <BookCard key={b._id} book={b} />
            ))}
          </div>
        )}
      </section>

      <Chatbot />
    </div>
  )
}


