'use server'

export async function fetchEmployeeAction(employeeId: string) {
  // Import mysql2 dynamically to avoid hydration issues
  const mysql = await import('mysql2/promise');
  
  try {
    console.log('Server action called for:', employeeId);
    
    const connection = await mysql.default.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'sail_guesthouse'
    });

    const [rows] = await connection.execute(
      'SELECT employeeId, name, role, department, phone, email, address, dateOfJoining, createdAt FROM users WHERE employeeId = ?',
      [employeeId]
    );

    await connection.end();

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
    console.error('Server action database error:', error);
    return { 
      success: false, 
      error: 'Database connection failed' 
    };
  }
}
