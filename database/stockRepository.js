import { getDb } from './db';

// Category Operations
export const addCategory = async (name) => {
    const db = await getDb();
    const result = await db.runAsync(
        'INSERT INTO stock_categories (name) VALUES (?)',
        [name]
    );
    return result.lastInsertRowId;
};

export const getAllCategories = async () => {
    const db = await getDb();
    return await db.getAllAsync('SELECT * FROM stock_categories ORDER BY name ASC', []);
};

export const deleteCategory = async (id) => {
    const db = await getDb();
    await db.runAsync('DELETE FROM stock_categories WHERE id = ?', [id]);
};

// Stock Item Operations
export const addStockItem = async (name, categoryId, quantity, minThreshold, notes) => {
    const db = await getDb();
    const result = await db.runAsync(
        'INSERT INTO stock_items (name, categoryId, quantity, minThreshold, notes, lastCheckedDate) VALUES (?, ?, ?, ?, ?, ?)',
        [name, categoryId, quantity, minThreshold, notes, new Date().toISOString().split('T')[0]]
    );
    return result.lastInsertRowId;
};

export const updateStockItem = async (id, name, categoryId, quantity, minThreshold, notes) => {
    const db = await getDb();
    await db.runAsync(
        'UPDATE stock_items SET name = ?, categoryId = ?, quantity = ?, minThreshold = ?, notes = ? WHERE id = ?',
        [name, categoryId, quantity, minThreshold, notes, id]
    );
};

export const deleteStockItem = async (id) => {
    const db = await getDb();
    await db.runAsync('DELETE FROM stock_items WHERE id = ?', [id]);
};

export const getAllStockItems = async () => {
    const db = await getDb();
    return await db.getAllAsync(`
        SELECT i.*, c.name as categoryName 
        FROM stock_items i 
        JOIN stock_categories c ON i.categoryId = c.id 
        ORDER BY i.name ASC
    `, []);
};

export const markItemChecked = async (id) => {
    const db = await getDb();
    const today = new Date().toISOString().split('T')[0];
    await db.runAsync('UPDATE stock_items SET lastCheckedDate = ? WHERE id = ?', [today, id]);
};

// Statistics & Reports
export const getStockSummary = async () => {
    const db = await getDb();
    const totalItems = await db.getFirstAsync('SELECT COUNT(*) as count FROM stock_items', []);
    const lowStockItems = await db.getFirstAsync('SELECT COUNT(*) as count FROM stock_items WHERE quantity <= minThreshold', []);

    const today = new Date().toISOString();
    const thisMonth = today.substring(0, 7); // YYYY-MM
    const checkedThisMonth = await db.getFirstAsync('SELECT COUNT(*) as count FROM stock_items WHERE lastCheckedDate LIKE ?', [`${thisMonth}%`]);

    const categoryStats = await db.getAllAsync(`
        SELECT c.name, COUNT(i.id) as count 
        FROM stock_categories c 
        LEFT JOIN stock_items i ON c.id = i.categoryId 
        GROUP BY c.id
    `, []);

    return {
        total: totalItems?.count || 0,
        lowStock: lowStockItems?.count || 0,
        checkedThisMonth: checkedThisMonth?.count || 0,
        categoryStats
    };
};
