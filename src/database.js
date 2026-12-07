export async function initializeDatabase(db) {
  await db.execAsync(`
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY, owner TEXT NOT NULL, name TEXT NOT NULL,
  UNIQUE(owner, id), UNIQUE(owner, name)
);
CREATE TABLE IF NOT EXISTS authors (
  id INTEGER PRIMARY KEY, owner TEXT NOT NULL, name TEXT NOT NULL,
  UNIQUE(owner, id)
);
CREATE TABLE IF NOT EXISTS books (
  id INTEGER PRIMARY KEY, owner TEXT NOT NULL, title TEXT NOT NULL,
  author_id INTEGER NOT NULL, category_id INTEGER NOT NULL,
  UNIQUE(owner, id),
  FOREIGN KEY(owner, author_id) REFERENCES authors(owner, id),
  FOREIGN KEY(owner, category_id) REFERENCES categories(owner, id)
);
CREATE TABLE IF NOT EXISTS readers (
  id INTEGER PRIMARY KEY, owner TEXT NOT NULL, name TEXT NOT NULL,
  matricule TEXT NOT NULL, UNIQUE(owner, id), UNIQUE(owner, matricule)
);
CREATE TABLE IF NOT EXISTS loans (
  id INTEGER PRIMARY KEY, owner TEXT NOT NULL,
  book_id INTEGER NOT NULL, reader_id INTEGER NOT NULL,
  borrowed_on TEXT NOT NULL, due_on TEXT NOT NULL, returned_on TEXT,
  CHECK(due_on >= borrowed_on),
  CHECK(returned_on IS NULL OR returned_on >= borrowed_on),
  FOREIGN KEY(owner, book_id) REFERENCES books(owner, id),
  FOREIGN KEY(owner, reader_id) REFERENCES readers(owner, id)
);
CREATE UNIQUE INDEX IF NOT EXISTS one_active_loan_per_book
  ON loans(owner, book_id) WHERE returned_on IS NULL;
`);
}
