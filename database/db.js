import * as SQLite from 'expo-sqlite';

const dbName = 'attendance.db';
let dbInstance = null;

export const getDb = async () => {
    if (!dbInstance) {
        dbInstance = await SQLite.openDatabaseAsync(dbName);
    }
    return dbInstance;
};

export const initDb = async () => {
    const db = await getDb();

    // Using a single execAsync for schema creation to minimize race conditions
    await db.execAsync(`
        PRAGMA journal_mode = WAL;
        PRAGMA foreign_keys = ON;

        CREATE TABLE IF NOT EXISTS employees (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            firstName TEXT NOT NULL,
            lastName TEXT NOT NULL,
            employeeNumber TEXT UNIQUE NOT NULL
        );

        CREATE TABLE IF NOT EXISTS attendance (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            employeeId INTEGER NOT NULL,
            date TEXT NOT NULL,
            shift TEXT NOT NULL,
            status TEXT NOT NULL,
            FOREIGN KEY (employeeId) REFERENCES employees (id) ON DELETE CASCADE,
            UNIQUE(employeeId, date, shift)
        );
    `);

    console.log('Database initialized successfully');
};
