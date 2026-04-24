"use client"

import { useRef } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Check, Download, Printer, ClipboardList } from "lucide-react"
import { format } from "date-fns"
import { toPng } from "html-to-image"

interface BookingData {
  checkIn: Date;
  checkOut: Date;
  bookingType: "personal" | "official";
  employeeData: {
    name: string;
    id: string;
    department: string;
    designation: string;
  };
  guestHouse: string;
  room: {
    number: string;
    type: string;
  } | any[];
  meals: {
    selectedMeals: Record<string, number[]>;
  };
  payment: {
    method: "card" | "salary";
    roomCharges: number;
    mealCharges: number;
    totalCharges: number;
    advancePayment?: number;
    remainingPayment?: number;
  };
}

export function ConfirmationPage({
  bookingData,
  onDone,
  onBack,
  onViewBookings,
}: {
  bookingData: BookingData;
  onDone: () => void;
  onBack?: () => void;
  onViewBookings?: () => void;
}) {
  const receiptRef = useRef<HTMLDivElement | null>(null)


  const guestHousePrefix = bookingData.guestHouse?.toLowerCase().includes("stainless") ? "SH" : "MNH"
  const bookingId = `${guestHousePrefix}${Math.floor(Math.random() * 10000).toString().padStart(4, "0")}`

  const days = Math.ceil((bookingData.checkOut.getTime() - bookingData.checkIn.getTime()) / (1000 * 60 * 60 * 24))


  const findMealItem = (mealType: string, itemId: number) => {

    return { name: `Meal Item ${itemId}`, price: 0 }
  }


  const getSelectedMeals = (bookingData: BookingData) => {
    const meals: { type: string; id: number }[] = [];

    if (!bookingData?.meals?.selectedMeals) {
      return meals;
    }

    for (const mealType of Object.keys(bookingData.meals.selectedMeals)) {
      for (const itemId of bookingData.meals.selectedMeals[mealType]) {
        meals.push({
          type: mealType.charAt(0).toUpperCase() + mealType.slice(1),
          id: itemId,
        });
      }
    }

    return meals;
  };

  const handlePrint = () => {
    window.print()
  }

  const handleDownload = async () => {
    if (receiptRef.current) {
      try {
        const dataUrl = await toPng(receiptRef.current, { cacheBust: true, backgroundColor: '#ffffff' })
        const link = document.createElement("a")
        link.download = `receipt-${bookingId}.png`
        link.href = dataUrl
        link.click()
      } catch (err) {
        console.error("Error generating receipt image:", err)
      }
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-white print:bg-white print:m-0 print:p-0">
      <style dangerouslySetInnerHTML={{
        __html: `
        @media print {
          @page { size: A4 portrait; margin: 5mm; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; background: white; }
          .print\\:transform-scale { transform: scale(0.95); transform-origin: top center; }
        }
      `}} />
      <header className="bg-white shadow-sm sticky top-0 z-50 py-4 print:hidden">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <div className="flex items-center">
            <Image src="/sail-logo.png" alt="SAIL Logo" width={40} height={40} className="object-contain" />
            <h1 className="text-xl font-bold text-[#002060] ml-4 hidden sm:block">Guest House Management System</h1>
          </div>
          {onViewBookings && (
            <Button
              variant="outline"
              className="border-[#002060] text-[#002060] hover:bg-[#002060] hover:text-white"
              onClick={onViewBookings}
            >
              <ClipboardList className="mr-2 h-4 w-4" />
              Bookings
            </Button>
          )}
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto print:max-w-none print:transform-scale">
          <Card ref={receiptRef} className="print:shadow-none print:border-none">
            <CardHeader className="bg-green-50">
              <CardTitle className="text-green-700 flex items-center">
                <Check className="mr-2" size={20} />
                Booking Confirmed
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 print:p-0">
              <div className="text-center py-6">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Check className="text-green-600" size={32} />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Thank You for Your Booking!</h3>
                <p className="text-gray-600 mb-6">
                  Your booking has been confirmed. A confirmation has been sent to your registered email address.
                </p>
              </div>

              <div id="receipt-content" className="p-6 border rounded-lg mb-6 bg-white print:p-2 print:border-none print:m-0">
                <div className="flex justify-between items-center mb-6 print:mb-2">
                  <div>
                    <Image src="/sail-logo.png" alt="SAIL Logo" width={60} height={60} className="object-contain print:w-12 print:h-12" />
                  </div>
                  <div className="text-right">
                    <h3 className="font-bold text-lg text-[#002060] print:text-base">Booking Receipt</h3>
                    <p className="text-sm text-gray-600 print:text-xs">Date: {format(new Date(), "dd MMM yyyy, h:mm a")}</p>
                  </div>
                </div>

                <div className="border-b pb-4 mb-4 print:pb-2 print:mb-2 text-sm print:text-xs">
                  <h4 className="font-medium mb-2 print:mb-1">Booking Details</h4>
                  <div className="grid grid-cols-2 gap-2 print:gap-1">
                    <div>
                      <span className="text-gray-600">Booking ID:</span>
                      <span className="font-medium ml-2">{bookingId}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Booking Type:</span>
                      <span className="font-medium ml-2">
                        {bookingData.bookingType === "personal" ? "Personal" : "Official"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="border-b pb-4 mb-4 print:pb-2 print:mb-2 text-sm print:text-xs">
                  <h4 className="font-medium mb-2 print:mb-1">Guest Information</h4>
                  <div className="grid grid-cols-2 gap-2 print:gap-1">
                    <div>
                      <span className="text-gray-600">Name:</span>
                      <span className="font-medium ml-2">{bookingData.employeeData.name}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Employee ID:</span>
                      <span className="font-medium ml-2">{bookingData.employeeData.id}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Department:</span>
                      <span className="font-medium ml-2">{bookingData.employeeData.department}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Designation:</span>
                      <span className="font-medium ml-2">{bookingData.employeeData.designation}</span>
                    </div>
                  </div>
                </div>

                <div className="border-b pb-4 mb-4 print:pb-2 print:mb-2 text-sm print:text-xs">
                  <h4 className="font-medium mb-2 print:mb-1">Stay Details</h4>
                  <div className="grid grid-cols-2 gap-2 print:gap-1">
                    <div>
                      <span className="text-gray-600">Guest House:</span>
                      <span className="font-medium ml-2">{bookingData.guestHouse}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Room Number:</span>
                      <span className="font-medium ml-2">{Array.isArray(bookingData.room) ? bookingData.room.map(r => r.number).join(', ') : bookingData.room?.number || ''}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Room Type:</span>
                      <span className="font-medium ml-2">{Array.isArray(bookingData.room) ? bookingData.room.map(r => r.type).join(', ') : bookingData.room?.type || ''}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Duration:</span>
                      <span className="font-medium ml-2">{days} day(s)</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Check-in:</span>
                      <span className="font-medium ml-2">{format(bookingData.checkIn, "dd MMM yyyy, h:mm a")}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Check-out:</span>
                      <span className="font-medium ml-2">{format(bookingData.checkOut, "dd MMM yyyy, h:mm a")}</span>
                    </div>
                  </div>
                </div>

                <div className="border-b pb-4 mb-4 print:pb-2 print:mb-2 text-sm print:text-xs">
                  <h4 className="font-medium mb-2 print:mb-1">Selected Meals</h4>
                  {getSelectedMeals(bookingData).length > 0 ? (
                    <ul className="list-disc pl-5 space-y-1 print:space-y-0 text-sm print:text-xs">
                      {getSelectedMeals(bookingData).map((meal, index) => (
                        <li key={index}>
                          {meal.type}: {meal.id}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-gray-600 print:text-xs">No meals selected</p>
                  )}
                </div>

                <div className="border-b pb-4 mb-4 print:pb-2 print:mb-2 text-sm print:text-xs">
                  <h4 className="font-medium mb-2 print:mb-1">Payment Details</h4>
                  <div className="grid grid-cols-2 gap-2 print:gap-1 text-sm print:text-xs">
                    <div>
                      <span className="text-gray-600">Payment Method:</span>
                      <span className="font-medium ml-2">
                        {bookingData.payment.method === "card" ? "Card Payment" : "Salary Deduction"}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600">Room Charges:</span>
                      <span className="font-medium ml-2">₹{bookingData.payment.roomCharges.toFixed(2)}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Meal Charges:</span>
                      <span className="font-medium ml-2">₹{bookingData.payment.mealCharges.toFixed(2)}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Total Amount:</span>
                      <span className="font-medium ml-2">₹{bookingData.payment.totalCharges.toFixed(2)}</span>
                    </div>
                    {bookingData.payment.method === "card" && (
                      <>
                        <div>
                          <span className="text-gray-600">Advance Payment:</span>
                          <span className="font-medium ml-2">₹{bookingData.payment.advancePayment?.toFixed(2) || "0.00"}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Remaining Payment:</span>
                          <span className="font-medium ml-2">₹{bookingData.payment.remainingPayment?.toFixed(2) ?? "0.00"}</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                <div className="text-center mt-6 print:mt-2 text-sm print:text-xs">
                  <p className="text-gray-600">
                    For any queries, please contact the guest house management at guesthouse@sail.in
                  </p>
                  <p className="font-medium mt-2 print:mt-1">Thank you for choosing SAIL Guest House!</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row justify-center gap-4 print:hidden">
                {onBack && (
                  <Button onClick={onBack} variant="outline" className="flex items-center">
                    Back to Payment
                  </Button>
                )}
                <Button onClick={handlePrint} variant="outline" className="flex items-center">
                  <Printer className="mr-2" size={16} />
                  Print Receipt
                </Button>
                <Button onClick={handleDownload} variant="outline" className="flex items-center border-[#002060] text-[#002060]">
                  <Download className="mr-2" size={16} />
                  Receipt Download
                </Button>
                {onDone && (
                  <Button onClick={onDone} className="bg-[#002060] hover:bg-[#003090] flex items-center text-white">
                    Generate Report
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
