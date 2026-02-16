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

        CREATE TABLE IF NOT EXISTS stock_categories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT UNIQUE NOT NULL
        );

        CREATE TABLE IF NOT EXISTS stock_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            categoryId INTEGER NOT NULL,
            quantity INTEGER NOT NULL DEFAULT 0,
            minThreshold INTEGER NOT NULL DEFAULT 0,
            lastCheckedDate TEXT,
            notes TEXT,
            FOREIGN KEY (categoryId) REFERENCES stock_categories (id) ON DELETE CASCADE
        );
    `);

    console.log('Database initialized successfully');
};
