"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { Book } from "@/types/database";

const availabilityStyles: Record<string, string> = {
  "دستیاب ہے": "bg-primary-fixed text-on-primary-fixed",
  "دستیاب نہیں": "bg-error-container text-on-error-container",
  "صرف تبادلہ": "bg-tertiary-fixed text-on-tertiary-fixed",
};

export default function BookCard({ book }: { book: Book }) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="bg-surface-container-lowest rounded-xl overflow-hidden border border-outline-variant/30 shadow-sm hover:shadow-md transition-shadow flex flex-col"
    >
      <Link href={`/book/${book.id}`} className="relative block aspect-[3/4] bg-surface-container-low">
        {book.cover_image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={book.cover_image_url}
            alt={book.title_urdu}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-on-surface-variant">
            <span className="material-symbols-outlined text-5xl">menu_book</span>
          </div>
        )}
        {book.rental_price ? (
          <span className="absolute top-2 right-2 bg-primary text-white text-xs font-bold px-2 py-1 rounded-full">
            PKR {book.rental_price}
          </span>
        ) : (
          <span className="absolute top-2 right-2 bg-tertiary-fixed text-on-tertiary-fixed text-xs font-bold px-2 py-1 rounded-full">
            مفت (تحفہ)
          </span>
        )}
      </Link>

      <div className="p-4 flex flex-col gap-2 flex-1" dir="rtl">
        <span className="text-label-caps text-on-surface-variant uppercase tracking-wide font-body-md">
          {book.genre}
        </span>
        <Link href={`/book/${book.id}`}>
          <h3 className="font-urdu-title text-lg text-primary leading-snug hover:underline">
            {book.title_urdu}
          </h3>
        </Link>
        {book.title_roman && (
          <p className="text-sm text-on-surface-variant font-body-md" dir="ltr">
            {book.title_roman}
          </p>
        )}
        <p className="font-urdu-body text-sm text-on-surface-variant">
          مصنف: {book.author}
        </p>

        <div className="flex items-center justify-between mt-2 text-sm">
          <span className="flex items-center gap-1 text-on-surface-variant font-urdu-body">
            <span className="material-symbols-outlined text-base">location_on</span>
            {book.owner_city}
          </span>
          <span
            className={`px-2 py-1 rounded-full text-xs font-urdu-body flex items-center gap-1 ${
              availabilityStyles[book.availability] ?? "bg-secondary-container text-on-secondary-container"
            }`}
          >
            {book.availability === "دستیاب ہے" && (
              <span className="material-symbols-outlined text-sm">check_circle</span>
            )}
            {book.availability}
          </span>
        </div>

        <div className="flex items-center justify-between mt-2 pt-2 border-t border-outline-variant/30 text-sm font-urdu-body">
          <span className="flex items-center gap-1 text-primary font-semibold">
            <span className="material-symbols-outlined text-base">person</span>
            {book.owner_name}
          </span>
          <span dir="ltr" className="text-on-surface-variant">
            {book.owner_phone}
          </span>
        </div>

        <a
          href={`tel:${book.owner_phone}`}
          className="mt-3 w-full bg-primary-container text-white text-center py-2 rounded-lg font-urdu-body text-sm flex items-center justify-center gap-2 hover:bg-primary transition-colors"
        >
          رابطہ کریں
          <span className="material-symbols-outlined text-base">call</span>
        </a>
      </div>
    </motion.div>
  );
}
