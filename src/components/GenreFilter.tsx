"use client";

import { GENRES } from "@/types/database";

const ALL = "تمام کتابیں";

export default function GenreFilter({
  active,
  onChange,
}: {
  active: string;
  onChange: (genre: string) => void;
}) {
  const options = [ALL, ...GENRES];

  return (
    <div
      dir="rtl"
      className="flex flex-row-reverse gap-3 overflow-x-auto scrollbar-hide px-margin-mobile md:px-stack-lg py-4 border-b border-outline-variant/30"
    >
      {options.map((genre) => (
        <button
          key={genre}
          onClick={() => onChange(genre)}
          className={`whitespace-nowrap px-4 py-2 rounded-full font-urdu-body text-sm transition-colors border ${
            active === genre
              ? "bg-primary text-white border-primary"
              : "bg-surface text-on-surface-variant border-outline-variant hover:border-primary"
          }`}
        >
          {genre}
        </button>
      ))}
    </div>
  );
}
