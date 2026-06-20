"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  getBookById,
  getSimilarBooks,
  getComments,
  createComment,
} from "@/lib/books";
import type { Book, Comment } from "@/types/database";
import BookCard from "@/components/BookCard";
import FadeIn from "@/components/FadeIn";

function waLink(phone: string) {
  const digits = phone.replace(/[^0-9]/g, "");
  // Convert local 03XX to international 92 prefix for WhatsApp deep link
  const intl = digits.startsWith("0") ? "92" + digits.slice(1) : digits;
  return `https://wa.me/${intl}`;
}

export default function BookDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const [book, setBook] = useState<Book | null>(null);
  const [similar, setSimilar] = useState<Book[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [activeImage, setActiveImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getBookById(id)
      .then((b) => {
        if (!b) {
          setNotFound(true);
          return;
        }
        setBook(b);
        return Promise.all([
          getSimilarBooks(b.genre, b.id),
          getComments(b.id),
        ]).then(([sim, com]) => {
          setSimilar(sim);
          setComments(com);
        });
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleCommentSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!book || !name.trim() || !text.trim()) return;
    setSubmitting(true);
    try {
      const newComment = await createComment({
        book_id: book.id,
        reviewer_name: name.trim(),
        comment_text: text.trim(),
      });
      setComments((prev) => [newComment, ...prev]);
      setName("");
      setText("");
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-container-max mx-auto px-margin-mobile md:px-stack-lg py-20 text-center font-urdu-body text-on-surface-variant">
        لوڈ ہو رہا ہے...
      </div>
    );
  }

  if (notFound || !book) {
    return (
      <div className="max-w-container-max mx-auto px-margin-mobile md:px-stack-lg py-20 text-center">
        <p className="font-urdu-body text-on-surface-variant mb-4">
          یہ کتاب نہیں ملی۔
        </p>
        <Link href="/" className="text-primary font-urdu-body hover:underline">
          ہوم پیج پر واپس جائیں
        </Link>
      </div>
    );
  }

  const images = [book.cover_image_url, ...(book.gallery_image_urls ?? [])].filter(
    Boolean
  ) as string[];

  return (
    <div dir="rtl" className="max-w-container-max mx-auto px-margin-mobile md:px-stack-lg py-8">
      {/* Breadcrumb */}
      <p className="text-sm text-on-surface-variant font-urdu-body mb-6">
        <Link href="/" className="hover:text-primary">
          ہوم
        </Link>{" "}
        / {book.genre} / {book.title_urdu}
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Left: Book Info (in RTL this visually sits on the right via flex order, matches reference) */}
        <FadeIn className="order-2 lg:order-1">
          <h1 className="font-urdu-title text-display-lg-mobile md:text-display-lg text-primary mb-2">
            {book.title_urdu}
          </h1>
          {book.title_roman && (
            <p className="text-on-surface-variant mb-4" dir="ltr">
              {book.title_roman}
            </p>
          )}
          <p className="font-urdu-body text-on-surface-variant mb-4">
            مصنف: {book.author}
          </p>

          <div className="flex gap-2 mb-6 flex-wrap">
            <span className="bg-secondary-container text-on-secondary-container px-3 py-1 rounded-full text-sm font-urdu-body">
              {book.genre}
            </span>
            <span className="bg-secondary-container text-on-secondary-container px-3 py-1 rounded-full text-sm font-urdu-body">
              {book.availability}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 py-4 border-t border-b border-outline-variant/30 mb-6 text-sm font-urdu-body">
            <div>
              <p className="text-on-surface-variant">حالت</p>
              <p className="text-primary font-bold">{book.condition}</p>
            </div>
            {book.publisher && (
              <div>
                <p className="text-on-surface-variant">پبلشر</p>
                <p className="text-primary font-bold">{book.publisher}</p>
              </div>
            )}
            {book.publication_year && (
              <div>
                <p className="text-on-surface-variant">اشاعت کا سال</p>
                <p className="text-primary font-bold">{book.publication_year}</p>
              </div>
            )}
            {book.rental_price && (
              <div>
                <p className="text-on-surface-variant">کرایہ (فی ہفتہ)</p>
                <p className="text-primary font-bold">PKR {book.rental_price}</p>
              </div>
            )}
          </div>

          {book.description && (
            <>
              <h2 className="font-urdu-title text-urdu-title text-primary mb-3">
                خلاصہ
              </h2>
              <p className="font-urdu-body text-on-surface-variant leading-loose mb-8">
                {book.description}
              </p>
            </>
          )}

          {/* Owner Contact Card */}
          <div className="bg-surface-container-low rounded-xl p-4 flex items-center justify-between gap-4 flex-wrap">
            <div className="flex gap-3">
              <a
                href={`tel:${book.owner_phone}`}
                className="border border-primary text-primary px-4 py-2 rounded-lg font-urdu-body text-sm flex items-center gap-2 hover:bg-primary hover:text-white transition-colors"
              >
                <span className="material-symbols-outlined text-base">call</span>
                کال کریں
              </a>
              <a
                href={waLink(book.owner_phone)}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-primary-container text-white px-4 py-2 rounded-lg font-urdu-body text-sm flex items-center gap-2 hover:bg-primary transition-colors"
              >
                <span className="material-symbols-outlined text-base">chat</span>
                واٹس ایپ کریں
              </a>
            </div>
            <div className="text-right">
              <p className="font-urdu-body font-bold text-primary">
                {book.owner_name}
              </p>
              <p className="text-sm text-on-surface-variant flex items-center gap-1 justify-end">
                <span className="material-symbols-outlined text-sm">location_on</span>
                {book.owner_city}، پاکستان
              </p>
            </div>
            <Link
            href={`/book/${book.id}/edit`}
            className="mt-3 inline-flex items-center gap-2 text-sm text-on-surface-variant hover:text-primary font-urdu-body"
          >
            <span className="material-symbols-outlined text-base">sync_alt</span>
            کیا یہ آپ کی کتاب ہے؟ دستیابی کی حیثیت تبدیل کریں
          </Link>
          </div>
        </FadeIn>

        {/* Right: Image Gallery */}
        <FadeIn className="order-1 lg:order-2">
          <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-surface-container-low mb-4">
            <span className="absolute top-3 left-3 z-10 bg-tertiary-fixed text-on-tertiary-fixed text-xs px-3 py-1 rounded-full font-urdu-body">
              {book.condition}
            </span>
            <AnimatePresence mode="wait">
              {images[activeImage] ? (
                <motion.img
                  key={activeImage}
                  src={images[activeImage]}
                  alt={book.title_urdu}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <span className="material-symbols-outlined text-6xl text-on-surface-variant">
                    menu_book
                  </span>
                </div>
              )}
            </AnimatePresence>
          </div>
          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {images.map((img, i) => (
                <button
                  key={img + i}
                  onClick={() => setActiveImage(i)}
                  className={`aspect-square rounded-lg overflow-hidden border-2 transition-colors ${
                    activeImage === i ? "border-primary" : "border-transparent"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </FadeIn>
      </div>

      {/* Comments */}
      <section className="mt-16 grid grid-cols-1 lg:grid-cols-2 gap-10">
        <FadeIn>
          <h2 className="font-urdu-title text-headline-md text-primary mb-6">
            قارئین کی آراء
          </h2>
          {comments.length === 0 ? (
            <p className="font-urdu-body text-on-surface-variant">
              ابھی کوئی رائے نہیں۔ پہلی رائے آپ کی ہو سکتی ہے۔
            </p>
          ) : (
            <div className="space-y-4">
              {comments.map((c) => (
                <div
                  key={c.id}
                  className="bg-surface-container-lowest border border-outline-variant/30 rounded-lg p-4"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-on-surface-variant">
                      {new Date(c.created_at).toLocaleDateString("ur-PK")}
                    </span>
                    <p className="font-urdu-body font-bold text-primary">
                      {c.reviewer_name}
                    </p>
                  </div>
                  <p className="font-urdu-body text-on-surface-variant">
                    {c.comment_text}
                  </p>
                </div>
              ))}
            </div>
          )}
        </FadeIn>

        <FadeIn delay={0.1}>
          <div className="bg-surface-container-low rounded-xl p-6">
            <h3 className="font-urdu-body text-primary mb-4">نئی رائے دیں</h3>
            <form onSubmit={handleCommentSubmit} className="space-y-4">
              <div>
                <label className="font-urdu-body text-on-surface-variant text-sm block mb-1">
                  آپ کا نام
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="input-underline w-full py-2 font-urdu-body bg-transparent"
                  placeholder="نام لکھیں..."
                />
              </div>
              <div>
                <label className="font-urdu-body text-on-surface-variant text-sm block mb-1">
                  آپ کی رائے
                </label>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  required
                  rows={3}
                  className="w-full bg-white border-2 border-outline-variant rounded-xl p-3 font-urdu-body focus:border-primary focus:ring-0 transition-colors"
                  placeholder="اپنی رائے کا اظہار کریں..."
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="bg-primary text-white px-6 py-3 rounded-xl font-urdu-body w-full disabled:opacity-60"
              >
                {submitting ? "جمع ہو رہا ہے..." : "ارسال کریں"}
              </button>
            </form>
          </div>
        </FadeIn>
      </section>

      {/* Similar Books */}
      {similar.length > 0 && (
        <section className="mt-16">
          <h2 className="font-urdu-title text-headline-md text-primary mb-6 text-center">
            اسی طرح کی مزید کتابیں
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {similar.map((b, i) => (
              <FadeIn key={b.id} delay={i * 0.05}>
                <BookCard book={b} />
              </FadeIn>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
