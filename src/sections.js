const field = (key, label, options = {}) => ({ key, label, ...options });

export const sections = [
  { table: 'loans', title: 'Prêts', primary: 'book_id', fields: [
    field('book_id', 'Livre', { ref: 'books' }),
    field('reader_id', 'Lecteur', { ref: 'readers' }),
    field('borrowed_on', 'Date de prêt', { date: true }),
    field('due_on', 'Retour prévu', { date: true }),
    field('returned_on', 'Retour effectif', { date: true, optional: true }),
  ] },
  { table: 'books', title: 'Livres', primary: 'title', fields: [
    field('title', 'Titre'),
    field('author_id', 'Auteur', { ref: 'authors' }),
    field('category_id', 'Catégorie', { ref: 'categories' }),
  ] },
  { table: 'readers', title: 'Lecteurs', primary: 'name', fields: [
    field('name', 'Nom complet'),
    field('matricule', 'Matricule'),
  ] },
  { table: 'authors', title: 'Auteurs', primary: 'name', fields: [
    field('name', 'Nom complet'),
  ] },
  { table: 'categories', title: 'Catégories', primary: 'name', fields: [
    field('name', 'Libellé'),
  ] },
];
