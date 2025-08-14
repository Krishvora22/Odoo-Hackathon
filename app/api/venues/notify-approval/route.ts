import { type NextRequest, NextResponse } from "next/server"
import { dbConnect, Venue, User } from "@/lib/db"
import { emailService } from "@/lib/email"

export async function POST(request: NextRequest) {
  try {
    await dbConnect()
    const { venueId } = await request.json()

    if (!venueId) {
      return NextResponse.json({ error: "Venue ID is required" }, { status: 400 })
    }

    // Find the venue and populate owner info
    const venue = await Venue.findById(venueId).populate('owner')
    
    if (!venue) {
      return NextResponse.json({ error: "Venue not found" }, { status: 404 })
    }

    if (venue.status !== 'approved') {
      return NextResponse.json({ error: "Venue is not approved" }, { status: 400 })
    }

    // Send approval notification email to owner
    if (venue.owner && venue.owner.email) {
      try {
        const emailData = {
          customerName: venue.owner.name || 'Venue Owner',
          customerEmail: venue.owner.email,
          venueName: venue.name,
          venueLocation: venue.location,
          message: `Your venue "${venue.name}" has been approved and is now visible to users!`
        }

        // Send a simple notification email
        const emailSent = await emailService.sendVenueApprovalNotification(emailData)
        
        console.log(`📧 Venue approval notification sent to ${venue.owner.email}:`, emailSent)
        
        return NextResponse.json({ 
          success: true, 
          message: "Approval notification sent",
          emailSent 
        })
      } catch (emailError) {
        console.error('❌ Failed to send approval notification:', emailError)
        return NextResponse.json({ 
          success: true, 
          message: "Venue approved but notification failed",
          emailSent: false 
        })
      }
    }

    return NextResponse.json({ 
      success: true, 
      message: "Venue approved (no owner email found)",
      emailSent: false 
    })
  } catch (error: any) {
    console.error("❌ Venue approval notification error:", error?.message || error)
    return NextResponse.json({ error: error?.message || "Failed to send approval notification" }, { status: 500 })
  }
}
