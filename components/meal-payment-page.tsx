"use client"

import { useState } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { format } from "date-fns"
import { ClipboardList } from "lucide-react"

interface BookingData {
    checkIn: Date;
    checkOut: Date;
    meals: {
        grandTotal: {
            total: number;
        };
    };
    employeeData: {
        name: string;
    };
    guestHouse: string;
    room: {
        number: string;
    } | any[];
}

interface MealPaymentPageProps {
    bookingData: BookingData;
    onContinue: (data: any) => void;
    onBack: () => void;
    initialData?: {
        method?: string;
    };
    onViewBookings?: () => void;
}

export function MealPaymentPage({ bookingData, onContinue, onBack, initialData, onViewBookings }: MealPaymentPageProps) {
    const [paymentMethod, setPaymentMethod] = useState(initialData?.method || "card")
    const [showCancellationPolicy, setShowCancellationPolicy] = useState(false)

    const mealCharges = bookingData.meals?.grandTotal?.total && !isNaN(bookingData.meals.grandTotal.total)
        ? bookingData.meals.grandTotal.total
        : 0

    const totalCharges = mealCharges
    const advancePayment = paymentMethod === "card" ? totalCharges * 0.2 : 0

    const handleContinue = () => {
        onContinue({
            ...bookingData,
            payment: {
                method: paymentMethod,
                roomCharges: 0,
                mealCharges,
                totalCharges,
                advancePayment,
                remainingPayment: totalCharges - advancePayment,
            },
        })
    }

    return (
        <div className="min-h-screen flex flex-col bg-white">
            <header className="bg-white shadow-sm sticky top-0 z-50 py-4">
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
                <div className="max-w-2xl mx-auto">
                    <Card>
                        <CardHeader className="bg-[#f0f4fa]">
                            <CardTitle className="text-[#002060]">Payment</CardTitle>
                        </CardHeader>
                        <CardContent className="pt-6">
                            <div className="space-y-6">

                                <div className="bg-gray-50 p-4 rounded-md">
                                    <h3 className="font-medium mb-2">Booking Summary</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <p className="text-gray-600">Guest</p>
                                            <p className="font-medium">{bookingData.employeeData.name}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-600">Guest House & Room</p>
                                            <p className="font-medium">
                                                {bookingData.guestHouse} - {Array.isArray(bookingData.room) ? bookingData.room.map(r => r.number).join(', ') : bookingData.room?.number || ''}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-gray-600">Check-in</p>
                                            <p className="font-medium">{format(bookingData.checkIn, "dd MMM yyyy, h:mm a")}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-600">Check-out</p>
                                            <p className="font-medium">{format(bookingData.checkOut, "dd MMM yyyy, h:mm a")}</p>
                                        </div>
                                    </div>
                                </div>

                                <Card className="border-0 shadow-none">
                                    <CardHeader className="bg-[#f0f4fa] py-3 rounded-none">
                                        <CardTitle className="text-[#002060] text-lg">Charges Breakdown</CardTitle>
                                    </CardHeader>
                                    <CardContent className="pt-6 pb-6 border mt-0">
                                        <div className="space-y-4">
                                            <div className="flex justify-between items-center text-gray-700">
                                                <span>Meal Charges:</span>
                                                <span>₹{mealCharges.toFixed(2)}</span>
                                            </div>

                                            <div className="flex justify-between pt-4 border-t items-center text-gray-700 font-medium">
                                                <span>Total Charges:</span>
                                                <span className="font-medium text-gray-900">₹{totalCharges.toFixed(2)}</span>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>

                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h3 className="font-medium">Payment Method</h3>
                                        <TooltipProvider>
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <Button
                                                        variant="link"
                                                        className="p-0 h-auto text-[#002060]"
                                                        onClick={() => setShowCancellationPolicy(true)}
                                                    >
                                                        View Policy
                                                    </Button>
                                                </TooltipTrigger>
                                                <TooltipContent>
                                                    <p>Click to view refund policy</p>
                                                </TooltipContent>
                                            </Tooltip>
                                        </TooltipProvider>
                                    </div>

                                    <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div
                                                className={`border rounded-md p-4 cursor-pointer hover:border-[#002060] transition-colors ${paymentMethod === 'card' ? 'border-[#002060] bg-blue-50' : ''}`}
                                                onClick={() => setPaymentMethod("card")}
                                            >
                                                <div className="flex items-center space-x-2">
                                                    <RadioGroupItem value="card" id="card" />
                                                    <Label htmlFor="card" className="cursor-pointer">
                                                        Card Payment
                                                    </Label>
                                                </div>
                                                <p className="text-sm text-gray-500 mt-2">
                                                    Pay 20% advance (₹{(totalCharges * 0.2).toFixed(2)}) now
                                                </p>
                                            </div>

                                            <div
                                                className={`border rounded-md p-4 cursor-pointer hover:border-[#002060] transition-colors ${paymentMethod === 'salary' ? 'border-[#002060] bg-blue-50' : ''}`}
                                                onClick={() => setPaymentMethod("salary")}
                                            >
                                                <div className="flex items-center space-x-2">
                                                    <RadioGroupItem value="salary" id="salary" />
                                                    <Label htmlFor="salary" className="cursor-pointer">
                                                        Salary Deduction
                                                    </Label>
                                                </div>
                                                <p className="text-sm text-gray-500 mt-2">
                                                    Full amount (₹{totalCharges.toFixed(2)}) will be deducted from your salary
                                                </p>
                                            </div>
                                        </div>
                                    </RadioGroup>
                                </div>

                                <div className="flex justify-between">
                                    <Button onClick={onBack} variant="outline" className="border-[#002060] text-[#002060] rounded-none py-2 px-6">
                                        Back
                                    </Button>
                                    <Button onClick={handleContinue} className="bg-[#002060] hover:bg-[#003090] text-white rounded-none py-2 px-6">
                                        Complete Booking
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </main>

            <Dialog open={showCancellationPolicy} onOpenChange={setShowCancellationPolicy}>
                <DialogContent className="bg-white text-black">
                    <DialogHeader>
                        <DialogTitle className="text-black">Meal Cancellation Policy</DialogTitle>
                        <DialogDescription className="text-black">
                            Please review our policy before confirming your meal booking.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div>
                            <h4 className="font-medium text-black bg-white p-2 rounded">Cancellation Charges:</h4>
                            <ul className="list-disc pl-5 mt-2 space-y-2 text-black">
                                <li>Cancellation 24 hours before meal time: 100% refund</li>
                                <li>Cancellation less than 24 hours before: No refund</li>
                            </ul>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}
