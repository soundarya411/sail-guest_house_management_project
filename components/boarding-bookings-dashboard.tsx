"use client"

import React, { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { getBoardingBookingsAction } from "@/app/actions/boarding-actions"
import { format } from "date-fns"
import { ArrowLeft, Loader2, Utensils, ChevronDown, ChevronUp } from "lucide-react"

interface BoardingBooking {
    id: any; // could be mongo string id or mysql int id
    guestName: string;
    guestId: string;
    mobileNumber: string;
    address: string;
    mealItems: any; 
    subtotal: number;
    gstTotal: number;
    totalAmount: number;
    paymentMethod: string;
    status: string;
    bookedAt: string;
}

export function BoardingBookingsDashboard({ onBack }: { onBack: () => void }) {
    const [bookings, setBookings] = useState<BoardingBooking[]>([])
    const [expandedBookingId, setExpandedBookingId] = useState<any | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    useEffect(() => {
        async function fetchBookings() {
            try {
                const result = await getBoardingBookingsAction()
                if (result.success && result.data) {
                    setBookings(result.data as any[])
                } else {
                    setError(result.error || "Failed to load boarding bookings")
                }
            } catch (err) {
                setError("An unexpected error occurred")
            } finally {
                setLoading(false)
            }
        }

        fetchBookings()
    }, [])

    return (
        <div className="min-h-screen bg-gray-50 p-4 sm:p-8">
            <div className="max-w-6xl mx-auto space-y-6">
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="icon" onClick={onBack}>
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                    <h1 className="text-2xl font-bold text-[#002060]">Boarding Bookings</h1>
                </div>

                <Card>
                    <CardHeader className="bg-white border-b">
                        <CardTitle className="text-lg text-gray-700">All Boarding Reservations</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center p-12 text-gray-500">
                                <Loader2 className="h-8 w-8 animate-spin mb-4 text-[#002060]" />
                                <p>Loading boarding bookings...</p>
                            </div>
                        ) : error ? (
                            <div className="p-12 text-center text-red-500">
                                <p>{error}</p>
                                <Button variant="outline" className="mt-4" onClick={() => window.location.reload()}>
                                    Try Again
                                </Button>
                            </div>
                        ) : bookings.length === 0 ? (
                            <div className="p-12 text-center text-gray-500">
                                <p>No boarding bookings found in the database.</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left">
                                    <thead className="text-xs text-gray-600 uppercase bg-gray-100">
                                        <tr>
                                            <th className="px-6 py-3 w-10"></th>
                                            <th className="px-6 py-3">ID</th>
                                            <th className="px-6 py-3">Guest Info</th>
                                            <th className="px-6 py-3">Contact</th>
                                            <th className="px-6 py-3">Payment</th>
                                            <th className="px-6 py-3">Total Amount</th>
                                            <th className="px-6 py-3">Date Booked</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {bookings.map((booking, index) => {
                                            const id = booking.id || (booking as any)._id;
                                            const guestName = booking.guestName || (booking as any).guest_name;
                                            const guestId = booking.guestId || (booking as any).guest_id;
                                            const mobileNumber = booking.mobileNumber || (booking as any).mobile_number;
                                            const paymentMethod = booking.paymentMethod || (booking as any).payment_method;
                                            const totalAmount = booking.totalAmount || (booking as any).total_amount;
                                            const bookedAt = booking.bookedAt || (booking as any).booked_at;
                                            const mealItems = booking.mealItems || (booking as any).meal_items;
                                            const subtotal = booking.subtotal || (booking as any).subtotal;
                                            const gstTotal = booking.gstTotal || (booking as any).gst_total;

                                            const meals = typeof mealItems === 'string' ? JSON.parse(mealItems) : mealItems;
                                            const hasMeals = meals && Array.isArray(meals) && meals.length > 0;
                                            
                                            // Handle case where meal structure is different
                                            const renderMealItems = () => {
                                                if (Array.isArray(meals)) {
                                                    return meals.map((m: any, idx: number) => (
                                                        <div key={idx} className="bg-white p-2 border rounded shadow-sm text-xs">
                                                            <div className="font-semibold">{m.name || m.mealName || "Meal"}</div>
                                                            <div className="text-gray-500 mt-1 flex justify-between">
                                                                <span>Base: ₹{Number(m.basePrice || m.price || 0).toFixed(2)}</span>
                                                                <span>Total: ₹{Number(m.total || m.price || 0).toFixed(2)}</span>
                                                            </div>
                                                        </div>
                                                    ))
                                                }
                                                return null;
                                            }

                                            return (
                                                <React.Fragment key={id || index}>
                                                    <tr className="border-b hover:bg-gray-50 bg-white">
                                                        <td className="px-4 py-4 text-center">
                                                            {hasMeals && (
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    className="h-8 w-8 p-0"
                                                                    onClick={() => setExpandedBookingId(expandedBookingId === id ? null : id)}
                                                                >
                                                                    {expandedBookingId === id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                                                                </Button>
                                                            )}
                                                        </td>
                                                        <td className="px-6 py-4 font-medium truncate max-w-[100px]">
                                                            {typeof id === 'number' ? `B${id.toString().padStart(4, '0')}` : id.toString().substring(0, 8)}
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <div className="font-medium text-[#002060]">{guestName || "Unknown"}</div>
                                                            <div className="text-xs text-gray-500">ID: {guestId || "N/A"}</div>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <div className="font-medium">{mobileNumber}</div>
                                                            <div className="text-xs text-gray-500 truncate max-w-[150px]">{booking.address}</div>
                                                        </td>
                                                        <td className="px-6 py-4 uppercase text-xs font-semibold">{paymentMethod}</td>
                                                        <td className="px-6 py-4 font-semibold text-green-700">₹{Number(totalAmount || 0).toFixed(2)}</td>
                                                        <td className="px-6 py-4 text-gray-500">
                                                            {bookedAt ? format(new Date(bookedAt), "dd MMM yy, hh:mm a") : "N/A"}
                                                        </td>
                                                    </tr>
                                                    {expandedBookingId === id && hasMeals && (
                                                        <tr key={`expanded-${id}`} className="bg-blue-50/50 border-b">
                                                            <td colSpan={7} className="px-10 py-4">
                                                                <div className="text-sm">
                                                                    <div className="flex justify-between items-center mb-3">
                                                                        <h4 className="font-semibold text-[#002060] flex items-center">
                                                                            <Utensils className="h-4 w-4 mr-2" />
                                                                            Meal Items
                                                                        </h4>
                                                                        <div className="text-xs border rounded bg-white px-2 py-1">
                                                                            <span className="mr-3">Subtotal: ₹{Number(subtotal || 0).toFixed(2)}</span>
                                                                            <span>GST: ₹{Number(gstTotal || 0).toFixed(2)}</span>
                                                                        </div>
                                                                    </div>
                                                                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                                                                        {renderMealItems()}
                                                                    </div>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    )}
                                                </React.Fragment>
                                            )
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
