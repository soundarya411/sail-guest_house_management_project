"use client"

import React, { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { getRecentBookingsAction, deleteBookingAction } from "@/app/actions/booking-actions"
import { format } from "date-fns"
import { ArrowLeft, Loader2, Trash2, Utensils, ChevronDown, ChevronUp, LogOut } from "lucide-react"

interface Booking {
    id: number;
    guestName: string | null;
    employeeId: string | null;
    guestHouse: string;
    roomNumber: string;
    checkIn: string;
    checkOut: string;
    status: string;
    totalAmount: number;
    createdAt: string;
    meals?: any; // JSON string or array from DB
}

export function BookingsDashboard({ onBack, onSelectMeals, onCheckout }: { onBack: () => void, onSelectMeals?: (booking: Booking) => void, onCheckout?: (booking: Booking) => void }) {
    const [bookings, setBookings] = useState<Booking[]>([])
    const [expandedBookingId, setExpandedBookingId] = useState<number | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    useEffect(() => {
        async function fetchBookings() {
            try {
                const result = await getRecentBookingsAction();
                if (result.success && result.data) {
                    setBookings(result.data as Booking[]);
                } else {
                    setError(result.error || "Failed to load bookings");
                }
            } catch (err) {
                setError("An unexpected error occurred");
            } finally {
                setLoading(false);
            }
        }

        fetchBookings();
    }, []);

    const handleDelete = async (id: number) => {
        if (!window.confirm("Are you sure you want to permanently delete this reservation?")) {
            return;
        }

        try {
            const result = await deleteBookingAction(id);
            if (result.success) {
                // Remove from local state to avoid refetching everything instantly
                setBookings((prev) => prev.filter((booking) => booking.id !== id));
            } else {
                alert(result.error || "Failed to delete booking.");
            }
        } catch (err) {
            alert("An error occurred while deleting the booking.");
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4 sm:p-8">
            <div className="max-w-6xl mx-auto space-y-6">
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="icon" onClick={onBack}>
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                    <h1 className="text-2xl font-bold text-[#002060]">Recent Bookings</h1>
                </div>

                <Card>
                    <CardHeader className="bg-white border-b">
                        <CardTitle className="text-lg text-gray-700">All Reservations</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center p-12 text-gray-500">
                                <Loader2 className="h-8 w-8 animate-spin mb-4 text-[#002060]" />
                                <p>Loading bookings...</p>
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
                                <p>No bookings found in the database.</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left">
                                    <thead className="text-xs text-gray-600 uppercase bg-gray-100">
                                        <tr>
                                            <th className="px-6 py-3 w-10"></th>
                                            <th className="px-6 py-3">ID</th>
                                            <th className="px-6 py-3">Guest Info</th>
                                            <th className="px-6 py-3">Location</th>
                                            <th className="px-6 py-3">Room</th>
                                            <th className="px-6 py-3">Check-In</th>
                                            <th className="px-6 py-3">Check-Out</th>
                                            <th className="px-6 py-3">Total Amount</th>
                                            <th className="px-6 py-3">Date Booked</th>
                                            <th className="px-6 py-3 text-center">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {bookings.map((booking) => {
                                            const meals = typeof booking.meals === 'string' ? JSON.parse(booking.meals) : booking.meals;
                                            const hasMeals = meals && Array.isArray(meals) && meals.length > 0;
                                            const isCheckedOut = booking.status === 'checked_out';
                                            return (
                                                <React.Fragment key={booking.id}>
                                                    <tr key={booking.id} className={`border-b hover:bg-gray-50 ${isCheckedOut ? 'bg-gray-50 opacity-70' : 'bg-white'}`}>
                                                        <td className="px-4 py-4 text-center">
                                                            {hasMeals && (
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    className="h-8 w-8 p-0"
                                                                    onClick={() => setExpandedBookingId(expandedBookingId === booking.id ? null : booking.id)}
                                                                >
                                                                    {expandedBookingId === booking.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                                                                </Button>
                                                            )}
                                                        </td>
                                                        <td className="px-6 py-4 font-medium">{booking.guestHouse?.toLowerCase().includes('stainless') ? 'SH' : 'MNH'}{booking.id.toString().padStart(4, '0')}</td>
                                                        <td className="px-6 py-4">
                                                            <div className="font-medium text-[#002060]">{booking.guestName || "Unknown Guest"}</div>
                                                            <div className="text-xs text-gray-500">ID: {booking.employeeId || "N/A"}</div>
                                                        </td>
                                                        <td className="px-6 py-4">{booking.guestHouse}</td>
                                                        <td className="px-6 py-4 font-medium">{booking.roomNumber}</td>
                                                        <td className="px-6 py-4">{format(new Date(booking.checkIn), "dd MMM yyyy")}</td>
                                                        <td className="px-6 py-4">{format(new Date(booking.checkOut), "dd MMM yyyy")}</td>
                                                        <td className="px-6 py-4 font-semibold text-green-700">₹{booking.totalAmount}</td>
                                                        <td className="px-6 py-4 text-gray-500">
                                                            {format(new Date(booking.createdAt), "dd MMM yy, hh:mm a")}
                                                        </td>
                                                        <td className="px-6 py-4 text-center">
                                                            <div className="flex justify-center gap-2">
                                                                {onSelectMeals && (
                                                                    <Button
                                                                        variant="outline"
                                                                        size="sm"
                                                                        className="text-[#002060] border-[#002060] hover:bg-[#002060] hover:text-white"
                                                                        onClick={() => onSelectMeals(booking)}
                                                                        title="Select Meals"
                                                                    >
                                                                        <Utensils className="h-4 w-4" />
                                                                    </Button>
                                                                )}
                                                                {onCheckout && !isCheckedOut && (
                                                                    <Button
                                                                        variant="outline"
                                                                        size="sm"
                                                                        className="text-emerald-600 border-emerald-500 hover:bg-emerald-600 hover:text-white"
                                                                        onClick={() => onCheckout(booking)}
                                                                        title="Check Out"
                                                                    >
                                                                        <LogOut className="h-4 w-4" />
                                                                    </Button>
                                                                )}
                                                                {isCheckedOut && (
                                                                    <span className="text-xs text-gray-400 font-medium px-2 py-1 bg-gray-100 rounded-full">Checked Out</span>
                                                                )}
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    className="text-red-500 hover:text-red-700 hover:bg-red-50"
                                                                    onClick={() => handleDelete(booking.id)}
                                                                    title="Delete Booking"
                                                                >
                                                                    <Trash2 className="h-4 w-4" />
                                                                </Button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                    {expandedBookingId === booking.id && hasMeals && (
                                                        <tr key={`expanded-${booking.id}`} className="bg-blue-50/50 border-b">
                                                            <td colSpan={10} className="px-10 py-4">
                                                                <div className="text-sm">
                                                                    <h4 className="font-semibold text-[#002060] flex items-center mb-2">
                                                                        <Utensils className="h-4 w-4 mr-2" />
                                                                        Booked Meals
                                                                    </h4>
                                                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                                                                        {Array.from(new Set(meals.map((m: any) => m.mealName))).map((mealName: any, idx: number) => (
                                                                            <div key={idx} className="bg-white p-2 border rounded shadow-sm text-xs">
                                                                                <div className="font-semibold">{mealName}</div>
                                                                            </div>
                                                                        ))}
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
    );
}
