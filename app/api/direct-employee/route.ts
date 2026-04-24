import { NextRequest, NextResponse } from 'next/server';
import getConnection from '@/lib/mysql';

export async function POST(request: NextRequest) {
  try {
    const { employeeId } = await request.json();
    console.log('Direct Employee API called for:', employeeId);

    if (!employeeId) {
      return NextResponse.json({
        success: false,
        error: 'Employee ID is required'
      }, { status: 400 });
    }

    // Connect to XAMPP MySQL database
    const connection = await getConnection();

    // Fetch employee from database
    const [rows] = await connection.execute(
      'SELECT employeeId, name, role, department, phone, email, address, dateOfJoining, createdAt FROM users WHERE employeeId = ?',
      [employeeId]
    );

    // connection.end() removed since we use a pool
    console.log('Direct API Database result:', rows);

    if (!rows || (rows as any[]).length === 0) {
      return NextResponse.json({
        success: false,
        error: 'Employee not found in database'
      }, { status: 404 });
    }

    const employee = (rows as any[])[0];

    return NextResponse.json({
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
    });

  } catch (error) {
    console.error('Direct API Database error:', error);
    return NextResponse.json({
      success: false,
      error: 'Database connection failed'
    }, { status: 500 });
  }
}
