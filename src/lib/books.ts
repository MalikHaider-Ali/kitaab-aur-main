import { supabase } from "@/lib/supabase";
import type { Book, NewBook, Comment, NewComment } from "@/types/database";

/** Fetch latest books for the home page grid. Optionally filter by genre. */
export async function getBooks(opts?: {
  genre?: string;
  limit?: number;
}): Promise<Book[]> {
  let query = supabase
    .from("books")
    .select("*")
    .order("created_at", { ascending: false });

  if (opts?.genre && opts.genre !== "تمام کتابیں") {
    query = query.eq("genre", opts.genre);
  }
  if (opts?.limit) {
    query = query.limit(opts.limit);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

/** Fetch a single book by id, for the Book Detail page. */
export async function getBookById(id: string): Promise<Book | null> {
  const { data, error } = await supabase
    .from("books")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null; // no rows
    throw error;
  }
  return data;
}

/** Similar books: same genre, excluding the current book. */
export async function getSimilarBooks(
  genre: string,
  excludeId: string,
  limit = 6
): Promise<Book[]> {
  const { data, error } = await supabase
    .from("books")
    .select("*")
    .eq("genre", genre)
    .neq("id", excludeId)
    .limit(limit);

  if (error) throw error;
  return data ?? [];
}

/** Full text + filter search for the Search Results page. */
export async function searchBooks(params: {
  query?: string;
  genre?: string;
  condition?: string;
  city?: string;
  availability?: string;
  author?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "newest" | "price_asc" | "price_desc" | "city";
  page?: number;
  pageSize?: number;
}): Promise<{ books: Book[]; count: number }> {
  const {
    query,
    genre,
    condition,
    city,
    availability,
    author,
    minPrice,
    maxPrice,
    sort = "newest",
    page = 1,
    pageSize = 20,
  } = params;

  let q = supabase.from("books").select("*", { count: "exact" });

  if (query && query.trim()) {
    q = q.textSearch("search_vector", query.trim(), {
      type: "websearch",
      config: "simple",
    });
  }
  if (genre) q = q.eq("genre", genre);
  if (condition) q = q.eq("condition", condition);
  if (city) q = q.eq("owner_city", city);
  if (availability) q = q.eq("availability", availability);
  if (author) q = q.ilike("author", `%${author}%`);
  if (minPrice !== undefined) q = q.gte("rental_price", minPrice);
  if (maxPrice !== undefined) q = q.lte("rental_price", maxPrice);

  switch (sort) {
    case "price_asc":
      q = q.order("rental_price", { ascending: true, nullsFirst: false });
      break;
    case "price_desc":
      q = q.order("rental_price", { ascending: false, nullsFirst: false });
      break;
    case "city":
      q = q.order("owner_city", { ascending: true });
      break;
    default:
      q = q.order("created_at", { ascending: false });
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  q = q.range(from, to);

  const { data, error, count } = await q;
  if (error) throw error;
  return { books: data ?? [], count: count ?? 0 };
}

/** Insert a new book listing from the public "List a Book" form. */
export async function createBook(book: NewBook): Promise<Book> {
  const { data, error } = await supabase
    .from("books")
    .insert(book)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Update an existing book listing. Call only after verifying the visitor's
 * entered phone number matches the listing's owner_phone (see the edit page) —
 * this function itself does not check identity.
 */
export async function updateBook(
  id: string,
  updates: Partial<NewBook>
): Promise<Book> {
  const { data, error } = await supabase
    .from("books")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/** Upload a book cover/gallery image to Supabase Storage, return its public URL. */
export async function uploadBookImage(file: File): Promise<string> {
  const ext = file.name.split(".").pop();
  const filePath = `${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage
    .from("book-images")
    .upload(filePath, file);

  if (error) throw error;

  const { data } = supabase.storage.from("book-images").getPublicUrl(filePath);
  return data.publicUrl;
}

/** Comments for a book detail page. */
export async function getComments(bookId: string): Promise<Comment[]> {
  const { data, error } = await supabase
    .from("comments")
    .select("*")
    .eq("book_id", bookId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function createComment(comment: NewComment): Promise<Comment> {
  const { data, error } = await supabase
    .from("comments")
    .insert(comment)
    .select()
    .single();

  if (error) throw error;
  return data;
}
