"use client"

import { useState } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, CheckCircle, CreditCard, Banknote, Info } from "lucide-react"
import type { BoardingGuestData } from "./boarding-guest-details"
import type { BoardingMealData } from "./boarding-meal-selection"
import { createBoardingBookingAction } from "@/app/actions/boarding-actions"

interface BoardingPaymentProps {
  guestData: BoardingGuestData
  mealData: BoardingMealData
  onConfirm: () => void
  onBack: () => void
}

export function BoardingPayment({ guestData, mealData, onConfirm, onBack }: BoardingPaymentProps) {
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "card">("cash")
  const [isProcessing, setIsProcessing] = useState(false)
  const [isComplete, setIsComplete] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  const handleConfirm = async () => {
    setIsProcessing(true)
    setSaveError(null)
    try {
      const result = await createBoardingBookingAction({
        guestName: guestData.guestName,
        guestId: guestData.guestId,
        mobileNumber: guestData.mobileNumber,
        address: guestData.address,
        mealItems: mealData.itemisedList,
        subtotal: mealData.subtotal ?? 0,
        gstTotal: mealData.gstTotal ?? 0,
        totalAmount: mealData.mealTotal,
        paymentMethod,
        displayBookingId: guestData.displayBookingId,
        roomNumber: guestData.roomNumber,
        guestHouse: guestData.guestHouse,
        numberOfDays: mealData.numberOfDays
      })
      if (!result.success) {
        setSaveError(result.error || 'Failed to save booking. Please try again.')
        setIsProcessing(false)
        return
      }
      console.log('✅ Boarding booking saved, ID:', result.boardingId)
    } catch (e) {
      console.error('Boarding save error:', e)
      setSaveError('Unexpected error. Please try again.')
      setIsProcessing(false)
      return
    }
    setIsProcessing(false)
    setIsComplete(true)
  }

  if (isComplete) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white p-4">
        <div className="text-center max-w-md">
          <CheckCircle className="h-20 w-20 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-[#002060] mb-2">Food Confirmed!</h2>
          <p className="text-gray-600 mb-1">Guest: <strong>{guestData.guestName}</strong></p>
          {guestData.displayBookingId && <p className="text-blue-600 text-sm mb-1">Linked to Booking: <strong>{guestData.displayBookingId}</strong></p>}
          <p className="text-gray-600 mb-4">Amount Paid: <strong className="text-[#002060]">₹{mealData.mealTotal.toFixed(2)}</strong> via {paymentMethod === "cash" ? "Cash" : "Card"}</p>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-sm text-green-800 mb-6">
            Boarding meals have been saved and confirmed. The guest can proceed to the dining area.
          </div>
          <Button onClick={onConfirm} className="bg-[#002060] hover:bg-[#003090] text-white w-full">
            Back to Dashboard
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <header className="bg-white shadow-sm sticky top-0 z-50 py-4">
        <div className="container mx-auto px-4 flex items-center">
          <Image src="/sail-logo.png" alt="SAIL Logo" width={40} height={40} className="object-contain" />
          <h1 className="text-xl font-bold text-[#002060] ml-4 hidden sm:block">Guest House Boarding</h1>
        </div>
      </header>

      {/* Progress */}
      <div className="bg-[#f0f4fa] border-b">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center gap-2 text-sm">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-green-500 text-white text-xs">✓</span>
            <span className="text-gray-500">Guest Details</span>
            <span className="text-gray-400 mx-1">›</span>
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-green-500 text-white text-xs">✓</span>
            <span className="text-gray-500">Meal Selection</span>
            <span className="text-gray-400 mx-1">›</span>
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-[#002060] text-white text-xs font-bold">3</span>
            <span className="font-semibold text-[#002060]">Payment</span>
          </div>
        </div>
      </div>

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto space-y-5">

          {/* Guest Details */}
          <Card>
            <CardHeader className="bg-[#f0f4fa] py-3">
              <CardTitle className="text-[#002060] text-sm font-bold">Billing & Residency Verification</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="space-y-3">
                  <div>
                    <p className="text-[10px] uppercase font-bold text-gray-400 tracking-widest">Guest Identity</p>
                    <p className="font-bold text-lg text-gray-900">{guestData.guestName}</p>
                    <p className="text-gray-500 font-medium">ID: {guestData.guestId}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-gray-400 tracking-widest">Boarding Period</p>
                    <p className="font-bold text-[#002060]">{(mealData as any).startDate} To {(mealData as any).endDate}</p>
                    <p className="text-[10px] text-gray-400">Total Duration: {mealData.numberOfDays} Day(s)</p>
                  </div>
                </div>
                <div className="space-y-3">
                   <div>
                    <p className="text-[10px] uppercase font-bold text-gray-400 tracking-widest">Location Info</p>
                    <p className="font-bold text-gray-800">{guestData.guestHouse}</p>
                    <p className="text-blue-600 font-black text-xs">Rooms: {guestData.roomNumber}</p>
                  </div>
                   {guestData.displayBookingId && (
                    <div className="p-2 bg-blue-50 rounded border border-blue-100 flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-blue-600 rounded-full" />
                      <span className="text-[10px] text-blue-800 font-black uppercase tracking-tight">Linked: {guestData.displayBookingId}</span>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Itemised Meal Bill */}
          <Card>
            <CardHeader className="bg-[#f0f4fa] py-3">
              <CardTitle className="text-[#002060] text-sm">Itemised Billing</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="space-y-2 text-sm">
                <div className="grid grid-cols-[1fr_auto_auto_auto] gap-2 text-xs text-gray-500 font-medium pb-2 border-b">
                  <span>Item Description</span>
                  <span className="text-right w-20">Base (₹)</span>
                  <span className="text-right w-20">GST (₹)</span>
                  <span className="text-right w-20">Total (₹)</span>
                </div>

                {mealData.itemisedList.map((item, idx) => (
                  <div key={idx} className={`grid grid-cols-[1fr_auto_auto_auto] gap-2 border-b pb-1 last:border-0 text-sm ${item.name.startsWith('[Booking]') ? 'text-emerald-700 bg-emerald-50/30' : ''}`}>
                    <span className="py-1">{item.name}</span>
                    <span className="text-right w-20 text-gray-600">₹{item.basePrice.toFixed(2)}</span>
                    <span className="text-right w-20 text-gray-600">₹{item.gstAmount.toFixed(2)}</span>
                    <span className="text-right w-20 font-medium">₹{item.total.toFixed(2)}</span>
                  </div>
                ))}

                <div className="pt-3 space-y-1 border-t mt-2">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>₹{mealData.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>GST (5%)</span>
                    <span>₹{mealData.gstTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-[#002060] text-xl border-t pt-2">
                    <span>Final Amount</span>
                    <span>₹{mealData.mealTotal.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Method */}
          <Card>
            <CardHeader className="bg-[#f0f4fa] py-3">
              <CardTitle className="text-[#002060] text-sm">Choose Payment Method</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("cash")}
                  className={`flex flex-col items-center gap-2 border-2 rounded-xl p-4 transition-all ${
                    paymentMethod === "cash" ? "border-[#002060] bg-[#f0f4fa] ring-2 ring-[#002060]/20" : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <Banknote className={`h-8 w-8 ${paymentMethod === "cash" ? "text-[#002060]" : "text-gray-400"}`} />
                  <span className={`font-bold text-sm ${paymentMethod === "cash" ? "text-[#002060]" : "text-gray-500"}`}>CASH</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod("card")}
                  className={`flex flex-col items-center gap-2 border-2 rounded-xl p-4 transition-all ${
                    paymentMethod === "card" ? "border-[#002060] bg-[#f0f4fa] ring-2 ring-[#002060]/20" : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <CreditCard className={`h-8 w-8 ${paymentMethod === "card" ? "text-[#002060]" : "text-gray-400"}`} />
                  <span className={`font-bold text-sm ${paymentMethod === "card" ? "text-[#002060]" : "text-gray-500"}`}>CARD / ONLINE</span>
                </button>
              </div>
            </CardContent>
          </Card>

          {saveError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700 flex gap-2">
              <span className="font-bold">Error:</span> {saveError}
            </div>
          )}

          <div className="flex gap-4">
            <Button onClick={onBack} variant="outline" className="border-[#002060] text-[#002060] flex-1 py-6">
              <ArrowLeft className="h-4 w-4 mr-2" /> Back
            </Button>
            <Button
              onClick={handleConfirm}
              disabled={isProcessing}
              className="bg-[#002060] hover:bg-[#003090] text-white flex-1 py-6 text-lg font-bold shadow-lg transition-transform active:scale-95"
            >
              {isProcessing ? "Processing..." : `Confirm Payment ₹${mealData.mealTotal.toFixed(2)}`}
            </Button>
          </div>
        </div>
      </main>
    </div>
  )
}
