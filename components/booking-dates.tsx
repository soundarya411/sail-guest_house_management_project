"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { format, addDays, differenceInHours, addMonths } from "date-fns"
import { ClipboardList } from "lucide-react"
import type { Employee } from "../models/employee"


interface BookingDatesProps {
  employeeData?: Employee | { name: string };
  bookingType: string;
  bookingCharge: number;
  onContinue: (data: {
    employeeData: { name: string };
    bookingType: string;
    bookingCharge: number;
    checkIn: Date;
    checkOut: Date;
    duration: number;
    guestDetails?: {
      adults: number;
      children: number;
      childrenAbove10: number;
      singleOccupancy: number;
      doubleOccupancy: number;
    };
    preferredFilter?: string | null;
  }) => void;
  onBack: () => void;
  initialData?: {
    checkIn?: string;
    checkOut?: string;
  };
  onViewBookings?: () => void;
  guestHouseData: any;
}

export function BookingDates({ employeeData, bookingType, bookingCharge, onContinue, onBack, initialData, onViewBookings, guestHouseData }: BookingDatesProps) {
  const [checkInDate, setCheckInDate] = useState(
    initialData?.checkIn ? format(new Date(initialData.checkIn), "yyyy-MM-dd") : ""
  )
  const [checkInTime, setCheckInTime] = useState(
    initialData?.checkIn ? format(new Date(initialData.checkIn), "HH:mm") : "15:00"
  )
  const [checkOutDate, setCheckOutDate] = useState(
    initialData?.checkOut ? format(new Date(initialData.checkOut), "yyyy-MM-dd") : ""
  )
  const [checkOutTime, setCheckOutTime] = useState(
    initialData?.checkOut ? format(new Date(initialData.checkOut), "HH:mm") : "15:00"
  )
  const [adults, setAdults] = useState(1)
  const [children, setChildren] = useState(0)
  const [childrenAbove10, setChildrenAbove10] = useState(0)
  const [singleOccupancy, setSingleOccupancy] = useState(0)
  const [doubleOccupancy, setDoubleOccupancy] = useState(0)
  const [selectedHouseSummary, setSelectedHouseSummary] = useState<string | null>(null)
  const [selectedRoomFilter, setSelectedRoomFilter] = useState<string | null>(null)
  const [error, setError] = useState("")
  
  const [bookedRoomNumbers, setBookedRoomNumbers] = useState<string[]>([])
  const [loadingAvailability, setLoadingAvailability] = useState(false)

  const checkIn = checkInDate && checkInTime ? new Date(`${checkInDate}T${checkInTime}:00`) : null
  const checkOut = checkOutDate && checkOutTime ? new Date(`${checkOutDate}T${checkOutTime}:00`) : null
  const duration = checkIn && checkOut && checkOut > checkIn ? Math.ceil(differenceInHours(checkOut, checkIn) / 24) : 0

  const isRoomBooked = (roomNumber: string | number) => {
    return bookedRoomNumbers.some(booked => String(booked) === String(roomNumber));
  };

  useEffect(() => {
    async function checkAvailability() {
      if (!checkIn || !checkOut || checkIn >= checkOut) return;
      
      setLoadingAvailability(true);
      const checkInStr = checkIn.toISOString().split('T')[0];
      const checkOutStr = checkOut.toISOString().split('T')[0];
      
      try {
        const { getAvailabilityAction } = await import("@/app/actions/booking-actions");
        // We check for both guest houses to show accurate summary
        const mnResult = await getAvailabilityAction(checkInStr, checkOutStr, "Mohan Nagar");
        const shResult = await getAvailabilityAction(checkInStr, checkOutStr, "Stainless House");
        
        const allBooked = [
          ...(mnResult.success ? mnResult.bookedRooms || [] : []),
          ...(shResult.success ? shResult.bookedRooms || [] : [])
        ];
        setBookedRoomNumbers(allBooked);
      } catch (err) {
        console.error("Availability check error:", err);
      } finally {
        setLoadingAvailability(false);
      }
    }
    
    if (checkInDate && checkOutDate) {
      checkAvailability();
    }
  }, [checkInDate, checkInTime, checkOutDate, checkOutTime]);

  const validateDates = () => {
    if (!checkInDate || !checkInTime || !checkOutDate || !checkOutTime) {
      setError("Please select all date and time fields")
      return false
    }

    const cIn = new Date(`${checkInDate}T${checkInTime}:00`)
    const cOut = new Date(`${checkOutDate}T${checkOutTime}:00`)

    if (cIn >= cOut) {
      setError("Check-out must be after check-in")
      return false
    }

    const hoursDifference = differenceInHours(cOut, cIn)
    if (hoursDifference < 24) {
      setError("Minimum booking duration is 24 hours")
      return false
    }

    if (singleOccupancy === 0 && doubleOccupancy === 0) {
      setError("Please enter details for either Single Occupancy or Double Occupancy")
      return false
    }

    return true
  }

  const handleContinue = () => {
    if (validateDates()) {
      const cIn = new Date(`${checkInDate}T${checkInTime}:00`)
      const cOut = new Date(`${checkOutDate}T${checkOutTime}:00`)

      onContinue({
        employeeData: employeeData || { name: "Guest" },
        bookingType,
        bookingCharge,
        checkIn: cIn,
        checkOut: cOut,
        duration: Math.ceil(differenceInHours(cOut, cIn) / 24),
        guestDetails: {
          adults,
          children,
          childrenAbove10,
          singleOccupancy,
          doubleOccupancy,
        },
        preferredFilter: selectedRoomFilter
      })
    }
  }

  const minCheckOutDate = checkInDate || format(addMonths(new Date(), 1), "yyyy-MM-dd")

  // Helper to get all counts for summary
  const getRoomCounts = (rooms: any[]) => {
    const total = rooms.length;
    const avail = rooms.filter(r => r.available && !isRoomBooked(r.number)).length;
    const booked = rooms.filter(r => isRoomBooked(r.number)).length;
    return { avail, booked, total };
  };

  const renderSummaryButton = (label: string, rooms: any[], filterValue: string) => {
    const { avail, booked, total } = getRoomCounts(rooms);
    const isSelected = selectedRoomFilter === filterValue;
    const isFull = avail === 0;

    return (
      <button 
        onClick={() => setSelectedRoomFilter(filterValue)}
        className={`relative overflow-hidden px-4 py-3 rounded-sm border transition-all duration-200 flex justify-between items-center w-full ${
          isSelected 
            ? "bg-[#002060] text-white border-[#002060] shadow-md" 
            : "bg-white border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-800"
        }`}
      >
        <span className="font-bold border-r pr-4 border-gray-200 text-sm">{label}</span>
        {isFull ? (
          <span className="text-red-600 font-semibold text-xs bg-red-100/50 px-2 py-0.5 rounded-sm ml-auto">Fully Booked</span>
        ) : (
          <div className="flex items-center gap-4 text-xs font-medium ml-4 w-full justify-between">
            <div className="flex gap-1.5 w-1/3 justify-center">
              <span className={isSelected ? "text-white/80" : "text-gray-500 font-medium"}>Avail</span>
              <span className={`font-bold ${isSelected ? "text-green-300" : "text-green-600"}`}>{avail}</span>
            </div>
            <div className="flex gap-1.5 w-1/3 justify-center border-l border-r border-[#002060]/20 px-2">
              <span className={isSelected ? "text-white/80" : "text-gray-500 font-medium"}>Booked</span>
              <span className={`font-bold ${isSelected ? "text-red-300" : "text-red-500"}`}>{booked}</span>
            </div>
            <div className="flex gap-1.5 w-1/3 justify-center">
              <span className={isSelected ? "text-white/80" : "text-gray-500 font-medium"}>Total</span>
              <span className={`font-bold ${isSelected ? "text-white" : "text-[#002060]"}`}>{total}</span>
            </div>
          </div>
        )}
      </button>
    );
  };

  // Mohan Nagar counts
  const mnGroundRooms = Object.values(guestHouseData["Mohan Nagar"]["Ground Floor"]).flat() as any[];
  const mnGroundAc = mnGroundRooms.filter(r => r.type.toUpperCase().startsWith("AC"))
  const mnGroundNonAc = mnGroundRooms.filter(r => !r.type.toUpperCase().startsWith("AC"))
  
  const mnFirstRooms = Object.values(guestHouseData["Mohan Nagar"]["First Floor"]).flat() as any[];
  const mnFirstAc = mnFirstRooms.filter(r => r.type.toUpperCase().startsWith("AC"))
  const mnFirstNonAc = mnFirstRooms.filter(r => !r.type.toUpperCase().startsWith("AC"))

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
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardHeader className="bg-[#f0f4fa]">
              <CardTitle className="text-[#002060]">Booking Dates & Occupation</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-6">
                <div className="bg-gray-50 p-4 rounded-md">
                  <h3 className="font-medium mb-2">Booking for: {employeeData?.name || "Guest"}</h3>
                  <p className="text-sm text-gray-600">
                    {bookingType === "personal" ? "Personal Booking" : "Official Booking"} - ₹{bookingCharge}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="font-medium">Check-in Details</h3>

                    <div className="space-y-2">
                      <Label htmlFor="checkInDate">Check-in Date</Label>
                      <input
                        type="date"
                        id="checkInDate"
                        value={checkInDate}
                        onChange={(e) => {
                          setCheckInDate(e.target.value)

                          if (checkOutDate && e.target.value > checkOutDate) {
                            setCheckOutDate("")
                          }
                        }}
                        min={format(addMonths(new Date(), 1), "yyyy-MM-dd")}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#002060]"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="checkInTime">Check-in Time</Label>
                      <select
                        id="checkInTime"
                        value={checkInTime}
                        onChange={(e) => setCheckInTime(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#002060]"
                      >
                        <option value="09:00">09:00 AM</option>
                        <option value="12:00">12:00 PM</option>
                        <option value="15:00">03:00 PM</option>
                        <option value="18:00">06:00 PM</option>
                        <option value="21:00">09:00 PM</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-medium">Check-out Details</h3>

                    <div className="space-y-2">
                      <Label htmlFor="checkOutDate">Check-out Date</Label>
                      <input
                        type="date"
                        id="checkOutDate"
                        value={checkOutDate}
                        onChange={(e) => setCheckOutDate(e.target.value)}
                        min={minCheckOutDate}
                        disabled={!checkInDate}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#002060] disabled:bg-gray-100 disabled:cursor-not-allowed"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="checkOutTime">Check-out Time</Label>
                      <select
                        id="checkOutTime"
                        value={checkOutTime}
                        onChange={(e) => setCheckOutTime(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#002060]"
                      >
                        <option value="09:00">09:00 AM</option>
                        <option value="12:00">12:00 PM</option>
                        <option value="15:00">03:00 PM</option>
                        <option value="18:00">06:00 PM</option>
                        <option value="21:00">09:00 PM</option>
                      </select>
                    </div>
                  </div>
                </div>

                {duration > 0 && (
                  <div className="bg-[#002060]/5 border-l-4 border-[#002060] p-4 rounded-r-md flex justify-between items-center">
                    <p className="text-[#002060] font-semibold">Total Duration: {duration} Day{duration > 1 ? 's' : ''}</p>
                    {loadingAvailability && <span className="text-xs text-gray-500 animate-pulse italic">Updating availability...</span>}
                  </div>
                )}

                <div className="space-y-4 pt-4 border-t">
                  <h3 className="font-semibold text-lg text-[#002060]">Occupation Details</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="adults">Adults</Label>
                      <input
                        type="number"
                        id="adults"
                        min="1"
                        value={adults}
                        onChange={(e) => setAdults(parseInt(e.target.value) || 0)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="children">Children (Below 10)</Label>
                      <input
                        type="number"
                        id="children"
                        min="0"
                        value={children}
                        onChange={(e) => setChildren(parseInt(e.target.value) || 0)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="childrenAbove10">Children (Above 10)</Label>
                      <input
                        type="number"
                        id="childrenAbove10"
                        min="0"
                        value={childrenAbove10}
                        onChange={(e) => setChildrenAbove10(parseInt(e.target.value) || 0)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="singleOcc">Single Occupancy</Label>
                      <input
                        type="number"
                        id="singleOcc"
                        min="0"
                        value={singleOccupancy}
                        onChange={(e) => setSingleOccupancy(parseInt(e.target.value) || 0)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="doubleOcc">Double Occupancy</Label>
                      <input
                        type="number"
                        id="doubleOcc"
                        min="0"
                        value={doubleOccupancy}
                        onChange={(e) => setDoubleOccupancy(parseInt(e.target.value) || 0)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4 pt-4 border-t">
                  <h3 className="font-semibold text-lg text-[#002060]">Available Rooms Summary</h3>
                  <p className="text-xs text-gray-500 italic">Select a house and category to filter results in the next step.</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Button
                      variant={selectedHouseSummary === "Mohan Nagar" ? "default" : "outline"}
                      className={`rounded-sm ${selectedHouseSummary === "Mohan Nagar" ? "bg-[#002060] text-white" : "border-[#002060] text-[#002060]"}`}
                      onClick={() => setSelectedHouseSummary(selectedHouseSummary === "Mohan Nagar" ? null : "Mohan Nagar")}
                    >
                      Mohan Nagar Guest House
                    </Button>
                    <Button
                      variant={selectedHouseSummary === "Stainless House" ? "default" : "outline"}
                      className={`rounded-sm ${selectedHouseSummary === "Stainless House" ? "bg-[#002060] text-white" : "border-[#002060] text-[#002060]"}`}
                      onClick={() => setSelectedHouseSummary(selectedHouseSummary === "Stainless House" ? null : "Stainless House")}
                    >
                      Stainless House
                    </Button>
                  </div>

                  {selectedHouseSummary === "Mohan Nagar" && (
                    <div className="bg-white px-5 py-4 rounded-sm border border-gray-200 shadow-sm animate-in fade-in slide-in-from-top-2 duration-300">
                      <div className="space-y-6">
                        <div>
                          <h4 className="font-semibold text-gray-700 border-b border-gray-100 pb-2 mb-4">Ground Floor</h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {renderSummaryButton("AC", mnGroundAc, "MN-Ground-AC")}
                            {renderSummaryButton("NON-AC", mnGroundNonAc, "MN-Ground-NonAC")}
                          </div>
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-700 border-b border-gray-100 pb-2 mb-4">First Floor</h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {renderSummaryButton("AC", mnFirstAc, "MN-First-AC")}
                            {renderSummaryButton("NON-AC", mnFirstNonAc, "MN-First-NonAC")}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {selectedHouseSummary === "Stainless House" && (
                    <div className="bg-white px-5 py-4 rounded-sm border border-gray-200 shadow-sm animate-in fade-in slide-in-from-top-2 duration-300">
                      <div>
                        <h4 className="font-semibold text-gray-700 border-b border-gray-100 pb-2 mb-4">Room Types</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {renderSummaryButton("SUITES", guestHouseData["Stainless House"].suites, "SH-Suites")}
                          {renderSummaryButton("AC ROOMS", guestHouseData["Stainless House"].acRooms, "SH-AC")}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="bg-blue-50 p-4 rounded-md">
                  <h4 className="font-medium text-[#002060] mb-2">Booking Rules</h4>
                  <ul className="text-sm space-y-1 list-disc pl-5">
                    <li>Minimum booking duration is 24 hours</li>
                    <li>Standard check-in/check-out time is 3:00 PM</li>
                    <li>A 2-hour buffer is added after check-out for room preparation</li>
                  </ul>
                </div>

                {error && <p className="text-red-500 text-sm">{error}</p>}

                <div className="flex justify-between">
                  <Button onClick={onBack} variant="outline" className="border-[#002060] text-[#002060]">
                    Back
                  </Button>
                  <Button onClick={handleContinue} className="bg-[#002060] text-white hover:bg-[#003090]">
                    Continue to Guest House Selection
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
