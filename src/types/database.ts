export type BookCondition = "بالکل نئی" | "بہتر حالت" | "پرانی";

export type Availability = "دستیاب ہے" | "دستیاب نہیں" | "صرف تبادلہ";

export interface Book {
  id: string;
  created_at: string;

  title_urdu: string;
  title_roman: string | null;
  author: string;
  genre: string;
  condition: BookCondition;
  description: string | null;
  publisher: string | null;
  publication_year: number | null;
  isbn: string | null;

  rental_price: number | null;
  availability: Availability;

  owner_name: string;
  owner_phone: string;
  owner_city: string;
  edit_pin: string;

  cover_image_url: string | null;
  gallery_image_urls: string[] | null;
}

export type NewBook = Omit<Book, "id" | "created_at">;

export interface Comment {
  id: string;
  created_at: string;
  book_id: string;
  reviewer_name: string;
  comment_text: string;
}

export type NewComment = Omit<Comment, "id" | "created_at">;

export const GENRES = [
  "ناول",
  "ڈائجسٹ",
  "افسانہ",
  "شاعری",
  "مذہبی",
  "تاریخ",
  "سوانح عمری",
  "ادب",
  "دیگر",
] as const;

export const CITIES: string[] = [
  "لاہور",
  "کراچی",
  "اسلام آباد",
  "فیصل آباد",
  "ملتان",
  "راولپنڈی",
  "پشاور",
  "کوئٹہ",
];

export const CONDITIONS: BookCondition[] = ["بالکل نئی", "بہتر حالت", "پرانی"];

export const AVAILABILITY_OPTIONS: Availability[] = [
  "دستیاب ہے",
  "دستیاب نہیں",
  "صرف تبادلہ",
];
