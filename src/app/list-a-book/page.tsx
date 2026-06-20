"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { createBook, uploadBookImage } from "@/lib/books";
import { GENRES, CITIES, CONDITIONS, type BookCondition } from "@/types/database";

export default function ListABookPage() {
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
  const [ownerPhone, setOwnerPhone] = useState("");
  const [ownerCity, setOwnerCity] = useState(CITIES[0]);
  const [editPin, setEditPin] = useState("");
  const [description, setDescription] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  function resetForm() {
    setImageFile(null);
    setImagePreview(null);
    setTitleUrdu("");
    setTitleRoman("");
    setAuthor("");
    setGenre("");
    setCondition("");
    setPrice("");
    setAvailable(true);
    setOwnerName("");
    setOwnerPhone("");
    setOwnerCity(CITIES[0]);
    setEditPin("");
    setDescription("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!condition) {
      setError("براہ کرم کتاب کی حالت منتخب کریں۔");
      return;
    }
    const phonePattern = /^0\d{2,4}-?\d{6,8}$/;
    if (!phonePattern.test(ownerPhone.trim())) {
      setError("براہ کرم درست فون نمبر درج کریں (مثلاً 03XX-XXXXXXX)۔");
      return;
    }
    const pinPattern = /^\d{4}$/;
    if (!pinPattern.test(editPin.trim())) {
      setError("براہ کرم 4 ہندسوں کا پن کوڈ درج کریں (مثلاً 1234)۔ یہ بعد میں ترمیم کے لیے درکار ہوگا۔");
      return;
    }

    setSubmitting(true);
    try {
      let coverUrl: string | null = null;
      if (imageFile) {
        coverUrl = await uploadBookImage(imageFile);
      }

      await createBook({
        title_urdu: titleUrdu.trim(),
        title_roman: titleRoman.trim() || null,
        author: author.trim(),
        genre,
        condition,
        description: description.trim() || null,
        publisher: null,
        publication_year: null,
        isbn: null,
        rental_price: price ? Number(price) : null,
        availability: available ? "دستیاب ہے" : "دستیاب نہیں",
        owner_name: ownerName.trim(),
        owner_phone: ownerPhone.trim(),
        owner_city: ownerCity,
        edit_pin: editPin.trim(),
        cover_image_url: coverUrl,
        gallery_image_urls: [],
      });

      setSuccess(true);
      resetForm();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      console.error(err);
      setError("کتاب لسٹ کرنے میں مسئلہ پیش آیا۔ دوبارہ کوشش کریں۔");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="relative pb-20 px-margin-mobile md:px-0 min-h-screen bg-cover bg-center bg-fixed"
      style={{ backgroundImage: "url('/list-book.jpg')" }}
      dir="rtl"
    >
      {/* Dark overlay to keep background from competing with content */}
      <div className="absolute inset-0 bg-black/50" />

      <div className="relative max-w-3xl mx-auto rounded-xl mt-8 overflow-hidden shadow-2xl border border-outline-variant/30">
        {/* Blurred background image for the form card itself */}
        <div
          className="absolute inset-0 bg-cover bg-center scale-110 blur-md"
          style={{ backgroundImage: "url('/list-book.jpg')" }}
        />
        {/* Light wash on top of the blurred image so form content stays readable, while the blur is still visible */}
        <div className="absolute inset-0 bg-white/40" />

        <div className="relative p-8 md:p-12">
        {/* Form Header */}
        <div className="text-center mb-12">
          <h2 className="font-urdu-title text-display-lg-mobile md:text-display-lg text-primary mb-4">
            اپنی کتاب لسٹ کریں
          </h2>
          <p className="font-urdu-body text-on-surface-variant">
            اپنی پسندیدہ کتابیں دوسروں کے ساتھ بانٹیں اور علم کا سفر جاری رکھیں
          </p>
        </div>

        {/* Success Message */}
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
                آپ کی کتاب کامیابی سے لسٹ ہو گئی ہے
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
              کتاب کی تصویر اپ لوڈ کریں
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
                placeholder="مثلاً: بانگِ درا"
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
                placeholder="e.g. Bang-e-Dra"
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
                placeholder="مثلاً: علامہ اقبال"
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
                  placeholder="100"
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

          {/* Owner Info */}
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
                  placeholder="اپنا نام لکھیں"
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
                  className="input-underline py-2 font-urdu-body text-left bg-transparent"
                  dir="ltr"
                  placeholder="03XX-XXXXXXX"
                  required
                  type="tel"
                  value={ownerPhone}
                  onChange={(e) => setOwnerPhone(e.target.value)}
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
              <div className="flex flex-col">
                <label className="font-urdu-body text-on-surface-variant mb-2">
                  پن کوڈ (4 ہندسے)
                </label>
                <input
                  className="input-underline py-2 font-urdu-body text-left bg-transparent"
                  dir="ltr"
                  placeholder="1234"
                  required
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={editPin}
                  onChange={(e) => setEditPin(e.target.value.replace(/\D/g, ""))}
                />
                <p className="text-xs text-on-surface-variant mt-1 font-urdu-body">
                  یہ کوڈ یاد رکھیں — بعد میں لسٹنگ میں ترمیم کرنے کے لیے درکار ہوگا
                </p>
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
              placeholder="کتاب کی حالت، موضوع یا کوئی اور خاص بات بیان کریں..."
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
            <span
              className="material-symbols-outlined"
              style={{ fontVariationSettings: "'FILL' 0" }}
            >
              book
            </span>
            <span>{submitting ? "جمع ہو رہا ہے..." : "کتاب لسٹ کریں"}</span>
          </button>
        </form>
        </div>
      </div>
    </div>
  );
}