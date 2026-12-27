import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { ProjectRecord } from '../types/editor'

interface EmoteForgeDB extends DBSchema {
  projects: {
    key: string
    value: ProjectRecord
    indexes: {
      'by-updated': number
      'by-category': string
    }
  }
}

const DB_NAME = 'emoteforge-db'
const DB_VERSION = 1

let dbPromise: Promise<IDBPDatabase<EmoteForgeDB>> | null = null

function getDb() {
  if (!dbPromise) {
    dbPromise = openDB<EmoteForgeDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('projects')) {
          const store = db.createObjectStore('projects', { keyPath: 'id' })
          store.createIndex('by-updated', 'updatedAt')
          store.createIndex('by-category', 'category')
        }
      },
    })
  }
  return dbPromise
}

export async function saveProject(project: ProjectRecord): Promise<void> {
  const db = await getDb()
  await db.put('projects', project)
}

export async function getAllProjects(): Promise<ProjectRecord[]> {
  const db = await getDb()
  const items = await db.getAll('projects')
  return items.sort((a, b) => b.updatedAt - a.updatedAt)
}

export async function getProjectById(id: string): Promise<ProjectRecord | undefined> {
  const db = await getDb()
  return db.get('projects', id)
}

export async function deleteProject(id: string): Promise<void> {
  const db = await getDb()
  await db.delete('projects', id)
}

export async function toggleFavoriteProject(id: string): Promise<ProjectRecord | undefined> {
  const db = await getDb()
  const item = await db.get('projects', id)
  if (!item) return undefined
  const updated: ProjectRecord = {
    ...item,
    isFavorite: !item.isFavorite,
    updatedAt: Date.now(),
  }
  await db.put('projects', updated)
  return updated
}

export async function renameProject(id: string, name: string): Promise<ProjectRecord | undefined> {
  const db = await getDb()
  const item = await db.get('projects', id)
  if (!item) return undefined
  const updated: ProjectRecord = {
    ...item,
    name: name.trim() || item.name,
    updatedAt: Date.now(),
  }
  await db.put('projects', updated)
  return updated
}
