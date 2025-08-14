import { type NextRequest, NextResponse } from "next/server"
import { invoiceService } from "@/lib/invoice"
import { BookingEmailData } from "@/lib/email"

export async function POST(request: NextRequest) {
  try {
    console.log("🔍 Invoice generation request received")
    
    const bookingData = await request.json()
    console.log("📦 Received booking data for invoice:", JSON.stringify(bookingData, null, 2))

    if (!bookingData.bookingId) {
      return NextResponse.json({ error: "Booking ID is required" }, { status: 400 })
    }

    // Prepare email data for invoice generation
    const emailData: BookingEmailData = {
      customerName: bookingData.customerName || 'Customer',
      customerEmail: bookingData.customerEmail || 'customer@example.com',
      bookingId: bookingData.bookingId,
      venueName: bookingData.venueName,
      venueLocation: bookingData.venueLocation,
      courtName: bookingData.courtName,
      sport: bookingData.sport,
      bookingDate: new Date(bookingData.date).toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      bookingTime: bookingData.time,
      duration: bookingData.duration,
      totalAmount: bookingData.totalAmount,
      bookingUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/bookings`,
      venueUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/venues`,
    }

    // Generate invoice HTML
    const invoiceHTML = invoiceService.generateInvoice(emailData)

    console.log("✅ Invoice generated successfully")

    // Return the invoice as HTML file
    return new NextResponse(invoiceHTML, {
      status: 200,
      headers: {
        'Content-Type': 'text/html',
        'Content-Disposition': `attachment; filename="invoice-${bookingData.bookingId}.html"`,
      },
    })
  } catch (error: any) {
    console.error("❌ Invoice generation error:", error?.message || error)
    console.error("❌ Full error object:", error)
    return NextResponse.json({ error: error?.message || "Failed to generate invoice" }, { status: 500 })
  }
}
