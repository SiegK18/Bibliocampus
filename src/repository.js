import { sections } from './sections';

export class LibraryError extends Error {}

function getSection(table) {
  const section = sections.find((item) => item.table === table);
  if (!section) throw new LibraryError('Rubrique inconnue.');
  return section;
}

export async function loadRecords(db, owner) {
  const entries = await Promise.all(sections.map(async ({ table }) => [
    table, await db.getAllAsync(`SELECT * FROM ${table} WHERE owner = ? ORDER BY id DESC`, owner),
  ]));
  return Object.fromEntries(entries);
}

function normalize(field, value) {
  if (field.ref) {
    if (Number.isSafeInteger(value) && value > 0) return value;
    throw new LibraryError(`Sélectionnez une valeur pour « ${field.label} ».`);
  }
  const cleaned = (value ?? '').trim();
  if (!cleaned && field.optional) return null;
  if (!cleaned) throw new LibraryError(`Renseignez « ${field.label} ».`);
  if (field.date) {
    const date = new Date(`${cleaned}T00:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(cleaned) || Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== cleaned) {
      throw new LibraryError(`Saisissez une date valide pour « ${field.label} » (AAAA-MM-JJ).`);
    }
  }
  return cleaned;
}

export async function saveRecord(db, owner, table, draft) {
  const { fields } = getSection(table);
  const columns = fields.map(({ key }) => key);
  const values = fields.map((field) => normalize(field, draft[field.key]));
  if (table === 'loans') {
    const [, , start, due, returned] = values;
    if (due < start || (returned && returned < start)) {
      throw new LibraryError('Les dates de retour doivent être égales ou postérieures à la date de prêt.');
    }
  }
  try {
    if (draft.id) {
      await db.runAsync(`UPDATE ${table} SET ${columns.map((key) => key + ' = ?').join(', ')} WHERE owner = ? AND id = ?`,
        ...values, owner, draft.id);
    } else {
      await db.runAsync(`INSERT INTO ${table} (owner, ${columns.join(', ')}) VALUES (?, ${columns.map(() => '?').join(', ')})`,
        owner, ...values);
    }
  } catch (error) {
    if (String(error).includes('UNIQUE constraint failed')) {
      const message = { loans: 'Ce livre est déjà en prêt.', readers: 'Ce matricule existe déjà.', categories: 'Cette catégorie existe déjà.' };
      if (message[table]) throw new LibraryError(message[table]);
    }
    if (String(error).includes('FOREIGN KEY constraint failed')) throw new LibraryError('Une fiche liée est introuvable.');
    throw error;
  }
}

export async function deleteRecord(db, owner, table, id) {
  getSection(table);
  try {
    await db.runAsync(`DELETE FROM ${table} WHERE owner = ? AND id = ?`, owner, id);
  } catch (error) {
    if (String(error).includes('FOREIGN KEY constraint failed')) {
      throw new LibraryError('Cette fiche est utilisée par une autre rubrique. Modifiez ou supprimez les fiches liées.');
    }
    throw error;
  }
}
