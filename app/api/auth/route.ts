import { NextResponse } from 'next/server';
import { UserDB } from '@/lib/mysql'; // Using MySQL instead of SQLite
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-this-in-production';

export async function POST(req: Request) {
  try {
    const { employeeId, password } = await req.json();
    
    if (!employeeId || !password) {
      return NextResponse.json({ 
        success: false, 
        error: 'Employee ID and password are required' 
      }, { status: 400 });
    }
    
    // Find user by employee ID
    const user = await UserDB.findByEmployeeId(employeeId);
    
    if (!user) {
      return NextResponse.json({ 
        success: false, 
        error: 'Invalid employee ID or password' 
      }, { status: 401 });
    }
    
    // Verify password
    const isValidPassword = await UserDB.verifyPassword(password, user.password);
    
    if (!isValidPassword) {
      return NextResponse.json({ 
        success: false, 
        error: 'Invalid employee ID or password' 
      }, { status: 401 });
    }
    
    // Create JWT token
    const token = jwt.sign(
      { 
        userId: user.id, 
        employeeId: user.employeeId, 
        name: user.name, 
        role: user.role 
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    return NextResponse.json({ 
      success: true, 
      message: 'Login successful',
      user: {
        id: user.id,
        employeeId: user.employeeId,
        name: user.name,
        role: user.role
      },
      token
    });
  } catch (error) {
    console.error('Authentication error:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Authentication failed' 
    }, { status: 500 });
  }
}