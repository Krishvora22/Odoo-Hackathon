import { type NextRequest, NextResponse } from "next/server"
import { emailService, type BookingEmailData } from "@/lib/email"
import { dbConnect, Booking, TimeSlot, User } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    console.log("🔍 Booking cancellation request received")
    
    await dbConnect()
    console.log("✅ Database connected successfully")
    
    const { bookingId, reason } = await request.json()
    console.log("📦 Received cancellation data:", { bookingId, reason })

    if (!bookingId) {
      return NextResponse.json({ error: "Booking ID is required" }, { status: 400 })
    }

    // Find the booking
    const booking = await Booking.findById(bookingId).populate('user venue court')
    
    if (!booking) {
      console.log("❌ Booking not found:", bookingId)
      return NextResponse.json({ error: "Booking not found" }, { status: 404 })
    }

    console.log("✅ Booking found:", booking._id)

    // Check if booking is already cancelled
    if (booking.status === 'cancelled') {
      return NextResponse.json({ error: "Booking is already cancelled" }, { status: 400 })
    }

    // Check if booking is in the past
    const bookingDateTime = new Date(`${booking.date}T${booking.time}`)
    if (bookingDateTime < new Date()) {
      return NextResponse.json({ error: "Cannot cancel past bookings" }, { status: 400 })
    }

    // Calculate refund amount (90% refund, 10% cancellation fee)
    const cancellationFee = booking.totalAmount * 0.1
    const refundAmount = booking.totalAmount - cancellationFee

    // Update booking status to cancelled
    const updatedBooking = await Booking.findByIdAndUpdate(
      bookingId,
      {
        status: 'cancelled',
        cancelledAt: new Date(),
        cancellationReason: reason || 'User requested cancellation',
        refundAmount: refundAmount,
        cancellationFee: cancellationFee
      },
      { new: true }
    )

    console.log("✅ Booking status updated to cancelled")

    // Free up the time slot
    const timeslotUpdate = await TimeSlot.findOneAndUpdate(
      { 
        court: booking.court, 
        date: booking.date, 
        time: booking.time 
      },
      { isAvailable: true }
    )
    console.log("✅ Timeslot freed up:", timeslotUpdate ? "found and updated" : "not found")

    // Send cancellation email
    let emailSent = false
    try {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
      const emailData: BookingEmailData = {
        customerName: booking.customerName || booking.user?.name || 'Customer',
        customerEmail: booking.customerEmail || booking.user?.email || 'customer@example.com',
        bookingId: String(booking._id),
        venueName: booking.venueName || booking.venue?.name || 'Venue',
        venueLocation: booking.venueLocation || booking.venue?.location || 'Location',
        venueAddress: booking.venueAddress || "Address not provided",
        venuePhone: booking.venuePhone || "+1 (555) 123-4567",
        courtName: booking.courtName || booking.court?.name || 'Court',
        sport: booking.sport || booking.court?.sport || 'Sport',
        bookingDate: new Date(booking.date).toLocaleDateString("en-US", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        }),
        bookingTime: booking.time,
        duration: booking.duration,
        totalAmount: booking.totalAmount,
        bookingUrl: `${appUrl}/bookings`,
        venueUrl: `${appUrl}/venues/${booking.venue}`,
        // Add cancellation specific data
        isCancellation: true,
        refundAmount: refundAmount,
        cancellationFee: cancellationFee,
        cancellationReason: reason || 'User requested cancellation'
      }

      emailSent = await emailService.sendBookingCancellation(emailData)
      console.log("📧 Cancellation email sent:", emailSent)
    } catch (e) {
      console.warn('❌ Cancellation email sending failed', e)
    }

    console.log("🎉 Booking cancellation completed successfully")
    return NextResponse.json({ 
      success: true, 
      booking: updatedBooking, 
      emailSent,
      refundAmount: refundAmount,
      cancellationFee: cancellationFee,
      message: "Booking cancelled successfully"
    })
  } catch (error: any) {
    console.error("❌ Booking cancellation error:", error?.message || error)
    console.error("❌ Full error object:", error)
    return NextResponse.json({ error: error?.message || "Failed to cancel booking" }, { status: 500 })
  }
}
