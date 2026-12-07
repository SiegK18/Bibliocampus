import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import assert from 'node:assert/strict';

const root = fileURLToPath(new URL('../', import.meta.url));
const moduleURL = source => `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
const sectionsURL = moduleURL(await readFile(`${root}/src/sections.js`, 'utf8'));
const repositorySource = (await readFile(`${root}/src/repository.js`, 'utf8'))
  .replace("'./sections'", JSON.stringify(sectionsURL));
const { saveRecord, loadRecords, deleteRecord } = await import(moduleURL(repositorySource));
const { initializeDatabase } = await import(moduleURL(await readFile(`${root}/src/database.js`, 'utf8')));
const sqlite = new DatabaseSync(':memory:');
const db = {
  execAsync: async sql => sqlite.exec(sql),
  runAsync: async (sql, ...params) => sqlite.prepare(sql).run(...params),
  getAllAsync: async (sql, ...params) => sqlite.prepare(sql).all(...params),
};
const results = [];
const check = async (name, action) => { await action(); results.push({ test: name, result: 'PASS' }); };
const owner = 'local-test-account';
await initializeDatabase(db);
await check('Exactly five business tables', async () => {
  assert.deepEqual(sqlite.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all().map(r => r.name),
    ['authors', 'books', 'categories', 'loans', 'readers']);
});
await check('Create category, author, book and reader through repository', async () => {
  await saveRecord(db, owner, 'categories', { name: 'Informatique' });
  await saveRecord(db, owner, 'authors', { name: 'Robert C. Martin' });
  await saveRecord(db, owner, 'books', { title: 'Clean Code', author_id: 1, category_id: 1 });
  await saveRecord(db, owner, 'readers', { name: 'Amina Kabeya', matricule: 'GL042' });
  const data = await loadRecords(db, owner);
  for (const table of ['categories', 'authors', 'books', 'readers']) assert.equal(data[table].length, 1);
});
const loan = { book_id: 1, reader_id: 1, borrowed_on: '2026-12-05', due_on: '2026-12-19', returned_on: '' };
await check('Create first loan', async () => {
  await saveRecord(db, owner, 'loans', loan);
  assert.equal((await loadRecords(db, owner)).loans[0].returned_on, null);
});
await check('Reject a second active loan with application message', async () => {
  await assert.rejects(saveRecord(db, owner, 'loans', loan), /Ce livre est déjà en prêt/);
});
await check('Record return', async () => {
  await saveRecord(db, owner, 'loans', { ...loan, id: 1, returned_on: '2026-12-06' });
  assert.equal((await loadRecords(db, owner)).loans[0].returned_on, '2026-12-06');
});
await check('Loan the same book again after return', async () => {
  await saveRecord(db, owner, 'loans', { ...loan, borrowed_on: '2026-12-07', due_on: '2026-12-21' });
  const loans = (await loadRecords(db, owner)).loans;
  assert.equal(loans.length, 2);
  assert.equal(loans.filter(r => r.returned_on === null).length, 1);
});
await check('Reject removal of referenced book', async () => {
  await assert.rejects(deleteRecord(db, owner, 'books', 1), /Cette fiche est utilisée/);
});
await check('Reject impossible loan dates and duplicate matricule', async () => {
  await assert.rejects(saveRecord(db, owner, 'loans', { ...loan, due_on: '2026-12-01' }), /dates de retour/);
  await assert.rejects(saveRecord(db, owner, 'readers', { name: 'Duplicate', matricule: 'GL042' }), /matricule existe déjà/);
});
await check('Isolate accounts on reads, updates and foreign keys', async () => {
  assert.equal((await loadRecords(db, 'other-account')).books.length, 0);
  await saveRecord(db, 'other-account', 'books', { id: 1, title: 'Unauthorized edit', author_id: 1, category_id: 1 });
  assert.equal((await loadRecords(db, owner)).books[0].title, 'Clean Code');
  await assert.rejects(saveRecord(db, 'other-account', 'loans', loan), /fiche liée est introuvable/);
});
await check('Delete loan through repository', async () => {
  await deleteRecord(db, owner, 'loans', 2);
  assert.equal((await loadRecords(db, owner)).loans.length, 1);
});
sqlite.close();
console.log(JSON.stringify({ environment: 'Windows Node SQLite, application source loaded unchanged; not an Android UI test', results }, null, 2));

