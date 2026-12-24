import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { SavedDesign, UploadedImage } from '@/types';

interface InviteCraftDB extends DBSchema {
  designs: { key: string; value: SavedDesign; indexes: { updatedAt: number } };
  uploads: { key: string; value: UploadedImage; indexes: { createdAt: number } };
}

let connection: Promise<IDBPDatabase<InviteCraftDB>> | undefined;

export function database() {
  connection ??= openDB<InviteCraftDB>('invitecraft', 1, {
    upgrade(db) {
      db.createObjectStore('designs', { keyPath: 'id' }).createIndex('updatedAt', 'updatedAt');
      db.createObjectStore('uploads', { keyPath: 'id' }).createIndex('createdAt', 'createdAt');
    },
    terminated() {
      connection = undefined;
    },
  });
  connection.catch(() => { connection = undefined; });
  return connection;
}
