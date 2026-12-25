import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { PendingDeletion, SavedDesign, UploadedImage } from '@/types';

interface InviteCraftDB extends DBSchema {
  designs: { key: string; value: SavedDesign; indexes: { updatedAt: number } };
  deletions: { key: string; value: PendingDeletion };
  uploads: { key: string; value: UploadedImage; indexes: { createdAt: number } };
}

let connection: Promise<IDBPDatabase<InviteCraftDB>> | undefined;

export function database() {
  connection ??= openDB<InviteCraftDB>('invitecraft', 2, {
    upgrade(db, from) {
      if (from < 2) db.createObjectStore('deletions', { keyPath: 'id' });
      if (from >= 1) return;
      db.createObjectStore('designs', { keyPath: 'id' }).createIndex('updatedAt', 'updatedAt');
      db.createObjectStore('uploads', { keyPath: 'id' }).createIndex('createdAt', 'createdAt');
    },
    // Let a newer version of the site in another tab upgrade the database.
    blocking(_current, _blocked, event) {
      (event.target as IDBDatabase).close();
      connection = undefined;
    },
    terminated() {
      connection = undefined;
    },
  });
  connection.catch(() => { connection = undefined; });
  return connection;
}
