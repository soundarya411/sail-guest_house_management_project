// Direct database connection for employee lookup
import getConnection from './mysql';

export async function getEmployeeFromDatabase(employeeId: string) {
  try {
    console.log('Direct DB call for:', employeeId);

    const connection = await getConnection();

    const [rows] = await connection.execute(
      'SELECT employeeId, name, role, department, phone, email, address, dateOfJoining, createdAt FROM users WHERE employeeId = ?',
      [employeeId]
    );

    // connection.end() removed since we use a pool
    console.log('DB result:', rows);

    if (!rows || (rows as any[]).length === 0) {
      return { success: false, error: 'Employee not found' };
    }

    const employee = (rows as any[])[0];

    return {
      success: true,
      employee: {
        employeeId: employee.employeeId,
        name: employee.name,
        role: employee.role,
        department: employee.department || 'Not specified',
        phone: employee.phone || 'Not provided',
        email: employee.email || 'Not provided',
        address: employee.address || 'Not provided',
        dateOfJoining: employee.dateOfJoining,
        memberSince: employee.createdAt
      }
    };

  } catch (error) {
    console.error('Database connection error:', error);
    return {
      success: false,
      error: 'Database connection failed'
    };
  }
}
