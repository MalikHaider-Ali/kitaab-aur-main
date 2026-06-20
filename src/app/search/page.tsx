"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { searchBooks } from "@/lib/books";
import type { Book } from "@/types/database";
import BookCard from "@/components/BookCard";
import FadeIn from "@/components/FadeIn";
import { GENRES, CITIES, CONDITIONS, AVAILABILITY_OPTIONS } from "@/types/database";

const PAGE_SIZE = 20;

function SearchResultsInner() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialQuery = searchParams.get("q") ?? "";

  const [query, setQuery] = useState(initialQuery)
  const [page, setPage] = useState(1);

  const [books, setBooks] = useState<Book[]>([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    searchBooks({
      query,
      page,
      pageSize: PAGE_SIZE,
    })
      .then(({ books, count }) => {
        setBooks(books);
        setCount(count);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [query, page]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPage(1);
    router.replace(`/search?q=${encodeURIComponent(query)}`);
  }

  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));

  return (
    <div dir="rtl" className="max-w-container-max mx-auto px-margin-mobile md:px-stack-lg py-8">
      <form onSubmit={handleSearchSubmit} className="mb-8">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="کتاب، مصنف یا صنف تلاش کریں..."
          className="input-underline w-full py-3 px-2 font-urdu-body text-lg bg-transparent"
        />
      </form>

      
        {/* Results */}
        <div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-[3/4.6] bg-surface-container-low rounded-xl animate-pulse"
                />
              ))}
            </div>
          ) : books.length === 0 ? (
            <div className="text-center py-20">
              <span className="material-symbols-outlined text-5xl text-on-surface-variant mb-4 block">
                search_off
              </span>
              <p className="font-urdu-body text-on-surface-variant">
                کوئی کتاب نہیں ملی۔ براہ کرم فلٹرز تبدیل کر کے دوبارہ کوشش کریں۔
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {books.map((book, i) => (
                <FadeIn key={book.id} delay={i * 0.03}>
                  <BookCard book={book} />
                </FadeIn>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-10">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-2 rounded-lg border border-outline-variant disabled:opacity-40 font-urdu-body"
              >
                پچھلا
              </button>
              <span className="font-urdu-body text-on-surface-variant px-2">
                صفحہ {page} از {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-2 rounded-lg border border-outline-variant disabled:opacity-40 font-urdu-body"
              >
                اگلا
              </button>
            </div>
          )}
        </div>
      </div>
  );
}

export default function SearchResultsPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center font-urdu-body">لوڈ ہو رہا ہے...</div>}>
      <SearchResultsInner />
    </Suspense>
  );
}
