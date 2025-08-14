import { dbConnect, Venue, User } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

// GET /api/venues - List all venues
export async function GET() {
  await dbConnect();
  const venues = await Venue.find();
  return NextResponse.json(venues);
}

// POST /api/venues - Create a new venue
export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    const data = await request.json();
    
    // Check if the user creating the venue is an admin
    let isAdmin = false;
    if (data.owner) {
      const owner = await User.findById(data.owner);
      isAdmin = owner?.role === 'admin';
    }
    
    // If admin is creating the venue, automatically approve it
    if (isAdmin) {
      data.status = 'approved';
      console.log('🔧 Admin creating venue - auto-approving');
    }
    
    const venue = await Venue.create(data);
    console.log(`✅ Venue created with status: ${venue.status}`);
    
    return NextResponse.json(venue, { status: 201 });
  } catch (error) {
    console.error('❌ Error creating venue:', error);
    return NextResponse.json({ error: 'Failed to create venue' }, { status: 500 });
  }
}
