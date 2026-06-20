"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { getBooks } from "@/lib/books";
import type { Book } from "@/types/database";
import BookCard from "@/components/BookCard";
import GenreFilter from "@/components/GenreFilter";
import FadeIn from "@/components/FadeIn";

const steps = [
  {
    icon: "search",
    title: "۱. کتاب تلاش کریں",
    desc: "ہماری وسیع فہرست میں سے اپنی پسندیدہ کتاب اور مصنف منتخب کریں۔",
  },
  {
    icon: "chat_bubble",
    title: "۲. رابطہ کریں",
    desc: "کتاب کے مالک سے براہ راست رابطہ کریں اور تفصیلات طے کریں۔",
  },
  {
    icon: "handshake",
    title: "۳. تبادلہ مکمل کریں",
    desc: "اپنی پرانی کتابیں دیں یا نئی کتابیں حاصل کریں، علم بانٹیں۔",
  },
];

export default function HomePage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [genre, setGenre] = useState("تمام کتابیں");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getBooks({ genre, limit: 12 })
      .then(setBooks)
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [genre]);

  return (
    <div dir="rtl">
      {/* Hero Banner */}
      <section className="px-margin-mobile md:px-stack-lg pt-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-container-max mx-auto relative overflow-hidden rounded-xl"
        >
          {/* Background photo */}
          <div className="absolute inset-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/hero-book.jpg"
              alt=""
              className="w-full h-full object-cover"
            />
            {/* Dark/green tint so Urdu text stays readable over the photo */}
            <div className="absolute inset-0 bg-primary/55" />
          </div>

          <div className="relative p-8 md:p-12">
            <h1 className="font-urdu-title text-display-lg-mobile md:text-display-lg text-white mb-4">
              اپنی کتاب کا سفر شروع کریں
            </h1>
            <p className="font-urdu-body text-primary-fixed-dim max-w-2xl mb-6">
             ایک نئی جگہ جہاں اردو کتابیں نئی منزلوں میں جاتی ہیں اور کہانیاں کبھی ختم نہیں ہوتیں۔
            </p>
            <div className="flex flex-row-reverse gap-4 flex-wrap">
              <Link
                href="/search"
                className="bg-tertiary-fixed-dim text-on-tertiary-fixed px-6 py-3 rounded-full font-urdu-body hover:opacity-90 transition-opacity"
              >
                ابھی تلاش کریں
              </Link>
              <Link
                href="/list-a-book"
                className="bg-white/10 backdrop-blur-sm border border-white text-white px-6 py-3 rounded-full font-urdu-body hover:bg-white hover:text-primary transition-colors"
              >
                 کتاب لسٹ کریں
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Genre Filters */}
      <section className="mt-stack-lg max-w-container-max mx-auto">
        <div className="flex items-center justify-between px-margin-mobile md:px-stack-lg mb-2">
          <span className="font-urdu-body text-on-surface-variant text-sm">
            اصناف:
          </span>
        </div>
        <GenreFilter active={genre} onChange={setGenre} />
      </section>

      {/* Book Grid */}
      <section className="max-w-container-max mx-auto px-margin-mobile md:px-stack-lg mt-stack-md">
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/search"
            className="text-sm font-urdu-body text-on-primary bg-primary px-4 py-2 rounded-full hover:bg-primary/90 transition-colors"
          >
            سب دیکھیں
          </Link>
          <h2 className="font-urdu-title text-headline-md text-primary">
            تازہ ترین اضافے
          </h2>
        </div>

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
          <p className="font-urdu-body text-on-surface-variant text-center py-20">
            اس صنف میں ابھی کوئی کتاب موجود نہیں۔
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            {books.slice(0,9).map((book, i) => (
              <FadeIn key={book.id} delay={i * 0.05}>
                <BookCard book={book} />
              </FadeIn>
            ))}
          </div>
        )}
      </section>

      {/* How It Works */}
      <section className="mt-stack-lg bg-primary-container py-16 px-margin-mobile md:px-stack-lg">
        <div className="max-w-container-max mx-auto text-center text-white">
          <FadeIn>
            <h2 className="font-urdu-title text-headline-md mb-2">
              یہ کیسے کام کرتا ہے؟
            </h2>
            <p className="font-urdu-body text-primary-fixed-dim mb-12">
              کتابوں کا تبادلہ اب اور بھی آسان
            </p>
          </FadeIn>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {steps.map((step, i) => (
              <FadeIn key={step.title} delay={i * 0.1}>
                <div className="flex flex-col items-center gap-4">
                  <div className="bg-white/10 rounded-full p-4">
                    <span className="material-symbols-outlined text-3xl">
                      {step.icon}
                    </span>
                  </div>
                  <h3 className="font-urdu-body font-bold">{step.title}</h3>
                  <p className="font-urdu-body text-sm text-primary-fixed-dim max-w-xs">
                    {step.desc}
                  </p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* Community CTA */}
      <section className="max-w-2xl mx-auto px-margin-mobile md:px-stack-lg my-stack-lg text-center">
        <FadeIn>
          <div className="bg-secondary-container/40 rounded-xl p-10">
            <span className="material-symbols-outlined text-4xl text-primary mb-4 block">
              auto_stories
            </span>
            <h2 className="font-urdu-title text-headline-md-mobile text-primary mb-2">
              ادبی کمیونٹی کا حصہ بنیں
            </h2>
            <p className="font-urdu-body text-on-surface-variant mb-6">
              نئی آنے والی کتابوں اور ادبی نشستوں کی معلومات حاصل کرنے کے لیے
              اپنا ای میل درج کریں۔
            </p>
            <div className="flex flex-col sm:flex-row-reverse gap-3 justify-center">
              <button className="bg-primary text-white px-6 py-3 rounded-full font-urdu-body">
                شامل ہوں
              </button>
              <input
                dir="ltr"
                type="email"
                placeholder="آپ کا ای میل"
                className="input-underline px-2 py-3 font-urdu-body flex-1 max-w-xs"
              />
            </div>
          </div>
        </FadeIn>
      </section>
    </div>
  );
}
