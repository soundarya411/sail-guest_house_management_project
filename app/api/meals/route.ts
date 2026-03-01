import { NextResponse } from 'next/server';
import { MealDB } from '@/lib/mysql'; // Using MySQL instead of SQLite

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');
    
    let meals;
    if (category) {
      meals = await MealDB.getByCategory(category);
    } else {
      meals = await MealDB.getAll();
    }
    
    return NextResponse.json({ success: true, data: meals });
  } catch (error) {
    console.error('Failed to fetch meals:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Failed to fetch meals' 
    }, { status: 500 });
  }
}