export const DB_NAME = 'craft-gallery-local';
export const DB_VERSION = 1;

export const BACKUP_VERSION = '1.0';
export const BACKUP_FILENAME_PREFIX = 'craft-gallery-backup-';

export const ALL_STORE_NAMES = ['artifacts', 'exhibitions', 'annotations', 'tours', 'files'] as const;
export type EntityStoreName = 'artifacts' | 'exhibitions' | 'annotations' | 'tours';

export const DATA_ENTITY_STORES: EntityStoreName[] = ['artifacts', 'exhibitions', 'annotations', 'tours'];
