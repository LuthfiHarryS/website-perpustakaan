import { Route, Routes } from 'react-router-dom'
import { useMemo, useState } from 'react'

import { Header } from './components/Header.jsx'
import { SearchModal } from './components/SearchModal.jsx'
import { GENRES } from './constants/genres.js'

import { HomePage } from './pages/HomePage.jsx'
import { BooksPage } from './pages/BooksPage.jsx'
import { BookDetailPage } from './pages/BookDetailPage.jsx'
import { NotFoundPage } from './pages/NotFoundPage.jsx'

export default function App() {
  const [searchOpen, setSearchOpen] = useState(false)
  const genres = useMemo(() => GENRES, [])

  return (
    <div className="min-h-screen">
      <Header onOpenSearch={() => setSearchOpen(true)} />
      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        genres={genres}
      />

      <main className="mx-auto w-full max-w-6xl px-4 pb-10 pt-6">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/books" element={<BooksPage genres={genres} />} />
          <Route path="/books/:id" element={<BookDetailPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </div>
  )
}
