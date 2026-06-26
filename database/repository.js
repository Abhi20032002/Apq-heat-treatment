import { getDb } from './db';

// Employee Operations
export const addEmployee = async (firstName, lastName, employeeNumber) => {
    const db = await getDb();
    const result = await db.runAsync(
        'INSERT INTO employees (firstName, lastName, employeeNumber) VALUES (?, ?, ?)',
        [firstName, lastName, employeeNumber]
    );
    return result.lastInsertRowId;
};

export const getAllEmployees = async () => {
    const db = await getDb();
    return await db.getAllAsync('SELECT * FROM employees ORDER BY employeeNumber ASC', []);
};

export const deleteEmployee = async (id) => {
    const db = await getDb();
    await db.runAsync('DELETE FROM employees WHERE id = ?', [id]);
};

export const getNextEmployeeId = async () => {
    const db = await getDb();
    const result = await db.getFirstAsync('SELECT MAX(id) as maxId FROM employees', []);
    return (result?.maxId || 0) + 1;
};

// Attendance Operations
export const markAttendance = async (employeeId, date, shift, status) => {
    const db = await getDb();
    // Use INSERT OR REPLACE to handle updates
    await db.runAsync(
        'INSERT OR REPLACE INTO attendance (employeeId, date, shift, status) VALUES (?, ?, ?, ?)',
        [employeeId, date, shift, status]
    );
};

export const getAttendanceByDateAndShift = async (date, shift) => {
    const db = await getDb();
    return await db.getAllAsync(
        'SELECT * FROM attendance WHERE date = ? AND shift = ?',
        [date, shift]
    );
};

export const getDailyReport = async (date) => {
    const db = await getDb();
    return await db.getAllAsync(
        `SELECT 
            status, 
            shift,
            COUNT(*) as count 
         FROM attendance 
         WHERE date = ? 
         GROUP BY status, shift`,
        [date]
    );
};

export const getMonthlyReport = async (yearMonth) => {
    const db = await getDb();
    // yearMonth format: 'YYYY-MM'
    return await db.getAllAsync(
        `SELECT 
            e.firstName, 
            e.lastName, 
            e.employeeNumber,
            SUM(CASE WHEN a.status = 'Present' THEN 1 ELSE 0 END) as presentCount,
            SUM(CASE WHEN a.status = 'Absent' THEN 1 ELSE 0 END) as absentCount
         FROM employees e
         LEFT JOIN attendance a ON e.id = a.employeeId AND a.date LIKE ?
         GROUP BY e.id`,
        [`${yearMonth}%`]
    );
};

export const getMonthlyAttendanceForPDF = async (yearMonth) => {
    const db = await getDb();
    // Returns employee name, dominant shift, and attendance count for PDF report
    return await db.getAllAsync(
        `SELECT 
            e.firstName || ' ' || e.lastName AS employeeName,
            COALESCE(
                (SELECT a2.shift FROM attendance a2 
                 WHERE a2.employeeId = e.id AND a2.date LIKE ? AND a2.status = 'Present'
                 GROUP BY a2.shift ORDER BY COUNT(*) DESC LIMIT 1),
                'Day Shift'
            ) AS shiftType,
            SUM(CASE WHEN a.status = 'Present' THEN 1 ELSE 0 END) AS attendanceCount
         FROM employees e
         LEFT JOIN attendance a ON e.id = a.employeeId AND a.date LIKE ?
         GROUP BY e.id
         ORDER BY e.firstName ASC`,
        [`${yearMonth}%`, `${yearMonth}%`]
    );
};
