"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { getBookById, updateBook, uploadBookImage } from "@/lib/books";
import { GENRES, CITIES, CONDITIONS, type BookCondition, type Book } from "@/types/database";

export default function EditBookPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [loading, setLoading] = useState(true);
  const [book, setBook] = useState<Book | null>(null);

  // Phone verification gate
  const [verified, setVerified] = useState(false);
  const [phoneAttempt, setPhoneAttempt] = useState("");
  const [verifyError, setVerifyError] = useState<string | null>(null);

  // Form fields (populated once verified)
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [titleUrdu, setTitleUrdu] = useState("");
  const [titleRoman, setTitleRoman] = useState("");
  const [author, setAuthor] = useState("");
  const [genre, setGenre] = useState("");
  const [condition, setCondition] = useState<BookCondition | "">("");
  const [price, setPrice] = useState("");
  const [available, setAvailable] = useState(true);
  const [ownerName, setOwnerName] = useState("");
  const [ownerCity, setOwnerCity] = useState("");
  const [description, setDescription] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    getBookById(id)
      .then((b) => setBook(b))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [id]);

  function normalizePhone(p: string) {
    return p.replace(/[\s-]/g, "");
  }

  function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setVerifyError(null);
    if (!book) return;

    if (normalizePhone(phoneAttempt) === normalizePhone(book.owner_phone)) {
      setVerified(true);
      // Pre-fill form with existing listing data
      setTitleUrdu(book.title_urdu);
      setTitleRoman(book.title_roman ?? "");
      setAuthor(book.author);
      setGenre(book.genre);
      setCondition(book.condition);
      setPrice(book.rental_price ? String(book.rental_price) : "");
      setAvailable(book.availability === "دستیاب ہے");
      setOwnerName(book.owner_name);
      setOwnerCity(book.owner_city);
      setDescription(book.description ?? "");
      setImagePreview(book.cover_image_url);
    } else {
      setVerifyError(
        "یہ فون نمبر اس کتاب کے ریکارڈ سے مطابقت نہیں رکھتا۔ براہ کرم وہی نمبر درج کریں جو لسٹنگ کے وقت دیا گیا تھا۔"
      );
    }
  }

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!book) return;

    if (!condition) {
      setError("براہ کرم کتاب کی حالت منتخب کریں۔");
      return;
    }

    setSubmitting(true);
    try {
      let coverUrl = book.cover_image_url;
      if (imageFile) {
        coverUrl = await uploadBookImage(imageFile);
      }

      await updateBook(book.id, {
        title_urdu: titleUrdu.trim(),
        title_roman: titleRoman.trim() || null,
        author: author.trim(),
        genre,
        condition,
        description: description.trim() || null,
        rental_price: price ? Number(price) : null,
        availability: available ? "دستیاب ہے" : "دستیاب نہیں",
        owner_name: ownerName.trim(),
        owner_city: ownerCity,
        cover_image_url: coverUrl,
      });

      setSuccess(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
      setTimeout(() => router.push(`/book/${book.id}`), 1500);
    } catch (err) {
      console.error(err);
      setError("تبدیلی محفوظ کرنے میں مسئلہ پیش آیا۔ دوبارہ کوشش کریں۔");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="py-20 text-center font-urdu-body text-on-surface-variant">
        لوڈ ہو رہا ہے...
      </div>
    );
  }

  if (!book) {
    return (
      <div className="py-20 text-center" dir="rtl">
        <p className="font-urdu-body text-on-surface-variant mb-4">
          یہ کتاب نہیں ملی۔
        </p>
        <Link href="/" className="text-primary font-urdu-body hover:underline">
          ہوم پیج پر واپس جائیں
        </Link>
      </div>
    );
  }

  // --- Phone verification gate ---
  if (!verified) {
    return (
      <div className="pb-20 px-margin-mobile md:px-0" dir="rtl">
        <div className="max-w-md mx-auto bg-white/80 backdrop-blur-sm rounded-xl p-8 shadow-sm border border-outline-variant/30 mt-12 text-center">
          <span className="material-symbols-outlined text-4xl text-primary mb-4 block">
            lock
          </span>
          <h1 className="font-urdu-title text-headline-md-mobile text-primary mb-2">
            لسٹنگ میں ترمیم کریں
          </h1>
          <p className="font-urdu-body text-on-surface-variant mb-6">
            تصدیق کے لیے وہی رابطہ نمبر درج کریں جو &quot;{book.title_urdu}&quot;
            لسٹ کرتے وقت دیا گیا تھا۔
          </p>
          <form onSubmit={handleVerify} className="space-y-4">
            <input
              dir="ltr"
              type="tel"
              required
              value={phoneAttempt}
              onChange={(e) => setPhoneAttempt(e.target.value)}
              placeholder="03XX-XXXXXXX"
              className="input-underline w-full py-2 text-center font-urdu-body bg-transparent"
            />
            {verifyError && (
              <p className="text-error text-sm font-urdu-body">{verifyError}</p>
            )}
            <button
              type="submit"
              className="bg-primary text-white w-full py-3 rounded-xl font-urdu-body"
            >
              تصدیق کریں
            </button>
          </form>
          <Link
            href={`/book/${book.id}`}
            className="inline-block mt-6 text-sm text-on-surface-variant hover:text-primary font-urdu-body"
          >
            کتاب کے صفحے پر واپس جائیں
          </Link>
        </div>
      </div>
    );
  }

  // --- Full edit form (same structure as List a Book, pre-filled) ---
  return (
    <div className="pb-20 px-margin-mobile md:px-0" dir="rtl">
      <div className="max-w-3xl mx-auto bg-white/80 backdrop-blur-sm rounded-xl p-8 md:p-12 shadow-sm border border-outline-variant/30 mt-8">
        <div className="text-center mb-12">
          <h2 className="font-urdu-title text-display-lg-mobile md:text-display-lg text-primary mb-4">
            اپنی لسٹنگ میں ترمیم کریں
          </h2>
          <p className="font-urdu-body text-on-surface-variant">
            تفصیلات اپ ڈیٹ کریں اور تبدیلیاں محفوظ کریں
          </p>
        </div>

        <AnimatePresence>
          {success && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="bg-primary-container/10 border border-primary-container p-6 rounded-lg mb-8 flex items-center gap-4 text-primary"
            >
              <span
                className="material-symbols-outlined"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                check_circle
              </span>
              <p className="font-urdu-title text-urdu-title">
                تبدیلیاں کامیابی سے محفوظ ہو گئیں
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {error && (
          <div className="bg-error-container/40 border border-error p-4 rounded-lg mb-8 text-on-error-container font-urdu-body">
            {error}
          </div>
        )}

        <form className="space-y-10" onSubmit={handleSubmit}>
          {/* Image Upload */}
          <div className="flex flex-col items-center">
            <label className="font-urdu-body text-primary mb-4 self-start">
              کتاب کی تصویر تبدیل کریں
            </label>
            <label className="w-full aspect-[3/4] md:w-64 bg-surface-container-low border-2 border-dashed border-outline-variant rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-surface-container transition-colors group overflow-hidden relative">
              {imagePreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={imagePreview}
                  alt="پیش منظر"
                  className="absolute inset-0 w-full h-full object-cover"
                />
              ) : (
                <>
                  <div className="bg-white p-4 rounded-full shadow-sm mb-4 group-hover:scale-110 transition-transform">
                    <span className="material-symbols-outlined text-4xl text-primary">
                      add_a_photo
                    </span>
                  </div>
                  <span className="font-urdu-body text-on-surface-variant">
                    تصویر منتخب کریں
                  </span>
                </>
              )}
              <input
                accept="image/*"
                className="hidden"
                type="file"
                onChange={handleImageChange}
              />
            </label>
          </div>

          {/* Book Basic Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="flex flex-col">
              <label className="font-urdu-body text-on-surface-variant mb-2">
                کتاب کا نام (اردو)
              </label>
              <input
                className="input-underline py-2 font-urdu-body bg-transparent"
                required
                type="text"
                value={titleUrdu}
                onChange={(e) => setTitleUrdu(e.target.value)}
              />
            </div>
            <div className="flex flex-col">
              <label className="font-urdu-body text-on-surface-variant mb-2">
                کتاب کا نام (رومن)
              </label>
              <input
                className="input-underline py-2 font-urdu-body bg-transparent"
                type="text"
                value={titleRoman}
                onChange={(e) => setTitleRoman(e.target.value)}
              />
            </div>
            <div className="flex flex-col">
              <label className="font-urdu-body text-on-surface-variant mb-2">
                مصنف کا نام
              </label>
              <input
                className="input-underline py-2 font-urdu-body bg-transparent"
                required
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
              />
            </div>
            <div className="flex flex-col">
              <label className="font-urdu-body text-on-surface-variant mb-2">
                صنف (Genre)
              </label>
              <select
                className="input-underline py-2 font-urdu-body bg-transparent"
                required
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
              >
                <option value="">صنف منتخب کریں</option>
                {GENRES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Condition & Pricing */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            <div className="flex flex-col">
              <label className="font-urdu-body text-on-surface-variant mb-4">
                کتاب کی حالت
              </label>
              <div className="flex flex-wrap gap-4">
                {CONDITIONS.map((c) => (
                  <label
                    key={c}
                    className="flex items-center gap-2 cursor-pointer group"
                  >
                    <input
                      className="text-primary focus:ring-primary h-5 w-5"
                      name="condition"
                      type="radio"
                      checked={condition === c}
                      onChange={() => setCondition(c)}
                    />
                    <span className="font-urdu-body text-primary group-hover:text-primary-container transition-colors">
                      {c}
                    </span>
                  </label>
                ))}
              </div>
            </div>
            <div className="flex flex-col">
              <label className="font-urdu-body text-on-surface-variant mb-2">
                کرایہ (PKR فی ہفتہ)
              </label>
              <div className="flex items-center border-b-2 border-outline-variant focus-within:border-primary transition-colors">
                <span className="font-urdu-body text-on-surface-variant pl-2">
                  روپے
                </span>
                <input
                  className="w-full bg-transparent border-none focus:ring-0 py-2 font-urdu-body text-left"
                  dir="ltr"
                  type="number"
                  min="0"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Availability Toggle */}
          <div className="flex items-center justify-between p-4 bg-surface-container-low rounded-lg">
            <span className="font-urdu-body text-primary">
              کیا کتاب فی الحال دستیاب ہے؟
            </span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                checked={available}
                onChange={(e) => setAvailable(e.target.checked)}
                className="sr-only peer"
                type="checkbox"
              />
              <div className="w-11 h-6 bg-outline-variant peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-container" />
            </label>
          </div>

          {/* Owner Info (phone is locked — it's the identity key) */}
          <div className="pt-6 border-t border-outline-variant/30">
            <h3 className="font-urdu-title text-urdu-title text-primary mb-6">
              مالک کی تفصیلات
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="flex flex-col">
                <label className="font-urdu-body text-on-surface-variant mb-2">
                  نام
                </label>
                <input
                  className="input-underline py-2 font-urdu-body bg-transparent"
                  required
                  type="text"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                />
              </div>
              <div className="flex flex-col">
                <label className="font-urdu-body text-on-surface-variant mb-2">
                  رابطہ نمبر
                </label>
                <input
                  className="input-underline py-2 font-urdu-body text-left bg-transparent opacity-60 cursor-not-allowed"
                  dir="ltr"
                  type="tel"
                  value={book.owner_phone}
                  disabled
                  title="رابطہ نمبر تبدیل نہیں کیا جا سکتا کیونکہ یہ تصدیق کے لیے استعمال ہوتا ہے"
                />
              </div>
              <div className="flex flex-col">
                <label className="font-urdu-body text-on-surface-variant mb-2">
                  شہر
                </label>
                <select
                  className="input-underline py-2 font-urdu-body bg-transparent"
                  value={ownerCity}
                  onChange={(e) => setOwnerCity(e.target.value)}
                >
                  {CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="flex flex-col">
            <label className="font-urdu-body text-on-surface-variant mb-2">
              کتاب کے بارے میں مزید تفصیل (اختیاری)
            </label>
            <textarea
              className="w-full bg-transparent border-2 border-outline-variant rounded-xl p-4 font-urdu-body focus:border-primary focus:ring-0 transition-colors"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Submit */}
          <button
            className="w-full bg-primary hover:bg-primary-container text-white py-5 rounded-xl font-urdu-title text-urdu-title shadow-lg transition-all active:scale-[0.98] flex items-center justify-center gap-3 disabled:opacity-60"
            type="submit"
            disabled={submitting}
          >
            <span className="material-symbols-outlined">save</span>
            <span>{submitting ? "محفوظ ہو رہا ہے..." : "تبدیلیاں محفوظ کریں"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}