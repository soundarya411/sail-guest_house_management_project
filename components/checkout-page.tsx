"use client"

import { useState, useRef } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { format } from "date-fns"
import {
  ArrowLeft,
  CheckCircle2,
  Printer,
  Download,
  LogOut,
  User,
  Building2,
  Calendar,
  CreditCard,
  Utensils,
  ClipboardList,
  Loader2,
} from "lucide-react"
import { checkoutBookingAction } from "@/app/actions/booking-actions"
import { toPng } from "html-to-image"

interface CheckoutBooking {
  id: number
  guestName: string | null
  employeeId: string | null
  guestHouse: string
  roomNumber: string
  checkIn: string
  checkOut: string
  status: string
  totalAmount: number
  createdAt: string
  meals?: any
}

interface CheckoutPageProps {
  booking: CheckoutBooking
  onBack: () => void
  onDone: () => void
  onMenu?: () => void
}

export function CheckoutPage({ booking, onBack, onDone, onMenu }: CheckoutPageProps) {
  const [isProcessing, setIsProcessing] = useState(false)
  const [isCheckedOut, setIsCheckedOut] = useState(false)
  const [error, setError] = useState("")
  const receiptRef = useRef<HTMLDivElement | null>(null)

  const checkInDate = new Date(booking.checkIn)
  const checkOutDate = new Date(booking.checkOut)
  const days = Math.max(
    1,
    Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24))
  )

  const meals = (() => {
    try {
      return typeof booking.meals === "string" ? JSON.parse(booking.meals) : booking.meals
    } catch {
      return null
    }
  })()
  const hasMeals = meals && Array.isArray(meals) && meals.length > 0

  const mealTotal =
    hasMeals
      ? Array.from(new Set<string>(meals.map((m: any) => m.mealName as string))).length
      : 0

  const guestHousePrefix = booking.guestHouse?.toLowerCase().includes("stainless") ? "SH" : "MNH"
  const checkoutReceiptId = `CO-${guestHousePrefix}${booking.id.toString().padStart(4, "0")}`
  const nowFormatted = format(new Date(), "dd MMM yyyy, h:mm a")

  const handleConfirmCheckout = async () => {
    setIsProcessing(true)
    setError("")
    try {
      const result = await checkoutBookingAction(booking.id)
      if (result.success) {
        setIsCheckedOut(true)
      } else {
        setError(result.error || "Failed to process checkout. Please try again.")
      }
    } catch {
      setError("An unexpected error occurred. Please try again.")
    } finally {
      setIsProcessing(false)
    }
  }

  const handlePrint = () => window.print()

  const handleDownload = async () => {
    if (receiptRef.current) {
      try {
        const dataUrl = await toPng(receiptRef.current, {
          cacheBust: true,
          backgroundColor: "#ffffff",
        })
        const link = document.createElement("a")
        link.download = `checkout-receipt-${checkoutReceiptId}.png`
        link.href = dataUrl
        link.click()
      } catch (err) {
        console.error("Error generating checkout receipt image:", err)
      }
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 print:bg-white">
      <style dangerouslySetInnerHTML={{
        __html: `
        @media print {
          @page { size: A4 portrait; margin: 10mm; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .print-hidden { display: none !important; }
        }
      `}} />

      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50 py-3 print-hidden">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={onBack} className="text-[#002060]">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <Image src="/sail-logo.png" alt="SAIL Logo" width={36} height={36} className="object-contain" />
            <h1 className="text-lg font-bold text-[#002060] hidden sm:block">
              Guest Check-Out
            </h1>
          </div>
          <Button
            variant="outline"
            className="border-[#002060] text-[#002060] hover:bg-[#002060] hover:text-white print-hidden"
            onClick={onBack}
          >
            <ClipboardList className="mr-2 h-4 w-4" />
            Bookings
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-3xl">
        {!isCheckedOut ? (
          /* ── PRE-CHECKOUT VIEW ─────────────────────────────────── */
          <div className="space-y-6">
            {/* Title */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#002060] flex items-center justify-center">
                <LogOut className="h-5 w-5 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-[#002060]">Guest Check-Out</h2>
                <p className="text-sm text-gray-500">Review booking details and confirm departure</p>
              </div>
            </div>

            {/* Booking ID Banner */}
            <div className="bg-[#002060] text-white rounded-xl px-6 py-4 flex justify-between items-center shadow-md">
              <div>
                <p className="text-xs text-blue-200 uppercase tracking-wider">Booking Reference</p>
                <p className="text-2xl font-bold mt-0.5">{guestHousePrefix}{booking.id.toString().padStart(4, "0")}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-blue-200 uppercase tracking-wider">Status</p>
                <span className={`mt-1 inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                  booking.status === "checked_out"
                    ? "bg-gray-400 text-white"
                    : "bg-green-400 text-white"
                }`}>
                  {booking.status === "checked_out" ? "Checked Out" : "Active"}
                </span>
              </div>
            </div>

            {/* Info Cards Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Guest Info */}
              <Card className="border-l-4 border-l-[#002060]">
                <CardHeader className="pb-2 pt-4 px-5">
                  <CardTitle className="text-sm font-semibold text-gray-500 flex items-center gap-2">
                    <User className="h-4 w-4" /> Guest Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-5 pb-4 space-y-1">
                  <p className="text-base font-bold text-gray-800">{booking.guestName || "Unknown Guest"}</p>
                  <p className="text-sm text-gray-500">Employee ID: <span className="font-medium text-gray-700">{booking.employeeId || "N/A"}</span></p>
                </CardContent>
              </Card>

              {/* Room Info */}
              <Card className="border-l-4 border-l-indigo-500">
                <CardHeader className="pb-2 pt-4 px-5">
                  <CardTitle className="text-sm font-semibold text-gray-500 flex items-center gap-2">
                    <Building2 className="h-4 w-4" /> Accommodation
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-5 pb-4 space-y-1">
                  <p className="text-base font-bold text-gray-800">{booking.guestHouse}</p>
                  <p className="text-sm text-gray-500">Room: <span className="font-medium text-gray-700">{booking.roomNumber}</span></p>
                </CardContent>
              </Card>
            </div>

            {/* Stay Duration */}
            <Card>
              <CardHeader className="pb-2 pt-4 px-5">
                <CardTitle className="text-sm font-semibold text-gray-500 flex items-center gap-2">
                  <Calendar className="h-4 w-4" /> Stay Duration
                </CardTitle>
              </CardHeader>
              <CardContent className="px-5 pb-4">
                <div className="flex items-center justify-between">
                  <div className="text-center">
                    <p className="text-xs text-gray-400 uppercase mb-1">Check-In</p>
                    <p className="font-semibold text-gray-800">{format(checkInDate, "dd MMM yyyy")}</p>
                    <p className="text-xs text-gray-500">{format(checkInDate, "EEEE")}</p>
                  </div>
                  <div className="flex-1 flex flex-col items-center px-4">
                    <div className="w-full border-t-2 border-dashed border-[#002060] relative">
                      <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#002060] text-white text-xs px-2 py-0.5 rounded-full whitespace-nowrap">
                        {days} {days === 1 ? "Night" : "Nights"}
                      </span>
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-400 uppercase mb-1">Check-Out</p>
                    <p className="font-semibold text-gray-800">{format(checkOutDate, "dd MMM yyyy")}</p>
                    <p className="text-xs text-gray-500">{format(checkOutDate, "EEEE")}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Meals */}
            {hasMeals && (
              <Card>
                <CardHeader className="pb-2 pt-4 px-5">
                  <CardTitle className="text-sm font-semibold text-gray-500 flex items-center gap-2">
                    <Utensils className="h-4 w-4" /> Meals Consumed
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-5 pb-4">
                  <div className="flex flex-wrap gap-2">
                    {Array.from(new Set<string>(meals.map((m: any) => m.mealName as string))).map(
                      (name: string, i: number) => (
                        <span
                          key={i}
                          className="bg-blue-50 text-blue-700 border border-blue-200 text-xs px-3 py-1 rounded-full"
                        >
                          {name}
                        </span>
                      )
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Final Bill */}
            <Card className="border-2 border-[#002060]">
              <CardHeader className="bg-[#002060] rounded-t-xl pb-3 pt-4 px-5">
                <CardTitle className="text-white flex items-center gap-2 text-base">
                  <CreditCard className="h-4 w-4" /> Final Bill Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="px-5 py-4 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Total Amount Charged</span>
                  <span className="font-semibold">₹{booking.totalAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="border-t pt-3 flex justify-between text-lg font-bold text-[#002060]">
                  <span>Grand Total</span>
                  <span>₹{booking.totalAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
                </div>
              </CardContent>
            </Card>

            {/* Error */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
                {error}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row justify-between gap-3 print-hidden">
              <Button
                variant="outline"
                className="border-[#002060] text-[#002060] hover:bg-[#002060] hover:text-white"
                onClick={onBack}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Bookings
              </Button>
              <Button
                className="bg-[#002060] hover:bg-[#003090] text-white px-8 py-5 text-base font-semibold shadow-lg"
                onClick={handleConfirmCheckout}
                disabled={isProcessing || booking.status === "checked_out"}
              >
                {isProcessing ? (
                  <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Processing…</>
                ) : (
                  <><LogOut className="mr-2 h-5 w-5" /> Confirm Check-Out</>
                )}
              </Button>
            </div>
          </div>
        ) : (
          /* ── POST-CHECKOUT RECEIPT VIEW ───────────────────────── */
          <div className="space-y-6">
            {/* Success Banner */}
            <div className="flex flex-col items-center text-center py-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-3">
                <CheckCircle2 className="h-9 w-9 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800">Check-Out Successful!</h2>
              <p className="text-gray-500 mt-1">The guest has been successfully checked out.</p>
            </div>

            {/* Printable Receipt */}
            <Card ref={receiptRef} className="print:shadow-none print:border-none">
              <CardContent className="p-6 print:p-2 space-y-5">
                {/* Receipt Header */}
                <div className="flex justify-between items-start border-b pb-4">
                  <div className="flex items-center gap-3">
                    <Image src="/sail-logo.png" alt="SAIL Logo" width={50} height={50} className="object-contain print:w-10 print:h-10" />
                    <div>
                      <p className="font-bold text-[#002060] text-sm">SAIL Guest House</p>
                      <p className="text-xs text-gray-500">Management System</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-[#002060] text-base">Check-Out Receipt</p>
                    <p className="text-xs text-gray-500">Receipt No: {checkoutReceiptId}</p>
                    <p className="text-xs text-gray-500">Date: {nowFormatted}</p>
                  </div>
                </div>

                {/* Guest & Booking Info */}
                <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm border-b pb-4">
                  <div>
                    <span className="text-gray-500">Booking ID:</span>
                    <span className="font-semibold ml-2">{guestHousePrefix}{booking.id.toString().padStart(4, "0")}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Guest Name:</span>
                    <span className="font-semibold ml-2">{booking.guestName || "N/A"}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Employee ID:</span>
                    <span className="font-semibold ml-2">{booking.employeeId || "N/A"}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Guest House:</span>
                    <span className="font-semibold ml-2">{booking.guestHouse}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Room No:</span>
                    <span className="font-semibold ml-2">{booking.roomNumber}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Duration:</span>
                    <span className="font-semibold ml-2">{days} Night(s)</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Check-In:</span>
                    <span className="font-semibold ml-2">{format(checkInDate, "dd MMM yyyy")}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Check-Out:</span>
                    <span className="font-semibold ml-2">{format(new Date(), "dd MMM yyyy")}</span>
                  </div>
                </div>

                {/* Meals Summary */}
                {hasMeals && (
                  <div className="border-b pb-4">
                    <p className="text-sm font-semibold text-gray-700 mb-2">Meals Consumed</p>
                    <div className="flex flex-wrap gap-1">
                      {Array.from(new Set<string>(meals.map((m: any) => m.mealName as string))).map(
                        (name: string, i: number) => (
                          <span key={i} className="text-xs bg-gray-100 border rounded px-2 py-0.5">{name}</span>
                        )
                      )}
                    </div>
                  </div>
                )}

                {/* Bill Summary */}
                <div className="space-y-2 text-sm">
                  <p className="font-semibold text-gray-700 mb-1">Bill Summary</p>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Total Amount</span>
                    <span className="font-medium">₹{booking.totalAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t font-bold text-[#002060]">
                    <span>Amount Paid</span>
                    <span>₹{booking.totalAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>

                {/* Footer */}
                <div className="text-center text-xs text-gray-400 border-t pt-4">
                  <p>Thank you for staying at SAIL Guest House!</p>
                  <p className="mt-0.5">For queries: guesthouse@sail.in</p>
                </div>
              </CardContent>
            </Card>

            {/* Receipt Action Buttons */}
            <div className="flex flex-col sm:flex-row justify-center gap-3 print-hidden">
              <Button
                variant="outline"
                className="border-[#002060] text-[#002060] hover:bg-[#002060] hover:text-white"
                onClick={handlePrint}
              >
                <Printer className="mr-2 h-4 w-4" />
                Print Receipt
              </Button>
              <Button
                variant="outline"
                className="border-[#002060] text-[#002060] hover:bg-[#002060] hover:text-white"
                onClick={handleDownload}
              >
                <Download className="mr-2 h-4 w-4" />
                Download Receipt
              </Button>
              <Button
                className="bg-[#002060] hover:bg-[#003090] text-white"
                onClick={onDone}
              >
                <ClipboardList className="mr-2 h-4 w-4" />
                Back to Bookings
              </Button>
              {onMenu && (
                <Button
                  variant="outline"
                  className="border-gray-400 text-gray-600 hover:bg-gray-100"
                  onClick={onMenu}
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Menu
                </Button>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
