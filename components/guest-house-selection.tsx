"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { format } from "date-fns"
import { Employee } from "../models/employee"
import { ClipboardList } from "lucide-react"
import { guestHouseData } from "@/lib/guest-house-data"



interface BookingData {
  employeeData?: Employee | {
    name: string;
  };
  checkIn: Date;
  checkOut: Date;
  preferredFilter?: string | null;
  meals?: any;
  room?: any;
  bookingType?: string;
  bookingCharge?: number;
}

export function GuestHouseSelection({
  bookingData,
  onContinue,
  onBack,
  initialData,
  onViewBookings,
  isReservedUnlocked,
}: {
  bookingData: BookingData;
  onContinue: (data: any) => void;
  onBack: () => void;
  initialData?: {
    guestHouse?: string;
    room?: any;
  };
  onViewBookings?: () => void;
  isReservedUnlocked?: boolean;
}) {
  const RESERVED_ROOM_IDS = [
    "MN-G1", "MN-G2", "MN-G3", "MN-G4", "MN-G5", // MN Ground Floor 1-5
    "SH-S1", "SH-S2", "SH-S3",                   // SH Suites (S101-S103)
    "SH-A1", "SH-A2"                             // SH AC (A101-A102)
  ];
  const initialGuestHouse = bookingData.preferredFilter?.startsWith("MN") ? "Mohan Nagar" : 
                           bookingData.preferredFilter?.startsWith("SH") ? "Stainless House" : 
                           initialData?.guestHouse || "Mohan Nagar";
  
  const [selectedGuestHouse, setSelectedGuestHouse] = useState(initialGuestHouse)
  const [selectedRooms, setSelectedRooms] = useState<{
    id: string
    number: string
    type: string
    available: boolean
    amenities: string
  }[]>(Array.isArray(initialData?.room) ? initialData?.room : (initialData?.room ? [initialData.room] : []))
  const [error, setError] = useState("")
  const [bookedRoomNumbers, setBookedRoomNumbers] = useState<string[]>([])
  const [loadingAvailability, setLoadingAvailability] = useState(false)

  const isRoomBooked = (roomNumber: string | number) => {
    return bookedRoomNumbers.some(booked => String(booked) === String(roomNumber));
  };

  const isRoomReserved = (roomId: string) => {
    return RESERVED_ROOM_IDS.includes(roomId) && !isReservedUnlocked;
  }

  useEffect(() => {
    async function checkAvailability() {
      if (!bookingData.checkIn || !bookingData.checkOut) return;
      
      setLoadingAvailability(true);
      const checkInStr = bookingData.checkIn.toISOString().split('T')[0];
      const checkOutStr = bookingData.checkOut.toISOString().split('T')[0];
      
      try {
        const { getAvailabilityAction } = await import("@/app/actions/booking-actions");
        const result = await getAvailabilityAction(checkInStr, checkOutStr, selectedGuestHouse);
        if (result.success && result.bookedRooms) {
          setBookedRoomNumbers(result.bookedRooms);
        }
      } catch (err) {
        console.error("Availability check error:", err);
      } finally {
        setLoadingAvailability(false);
      }
    }
    
    checkAvailability();
  }, [selectedGuestHouse, bookingData.checkIn, bookingData.checkOut]);

  const handleContinue = () => {
    if (selectedRooms.length === 0) {
      setError("Please select at least one room")
      return
    }

    onContinue({
      guestHouse: selectedGuestHouse,
      room: selectedRooms,
    })
  }

  const toggleRoomSelection = (room: any) => {
    if (!room.available || isRoomBooked(room.number) || isRoomReserved(room.id)) return;
    
    let isMaxLimitReached = false;
    setSelectedRooms((prev) => {
      const isSelected = prev.some((r) => r.id === room.id);
      if (isSelected) {
        return prev.filter((r) => r.id !== room.id);
      } else {
        if (prev.length >= 5) {
          isMaxLimitReached = true;
          return prev;
        }
        return [...prev, room];
      }
    });

    if (isMaxLimitReached) {
      setError("Maximum 5 rooms can be booked per employee.");
    } else {
      setError("");
    }
  }


  const getStatusColor = (room: any, isSelected: boolean) => {
    if (isSelected) return "border-[#002060] bg-blue-50 ring-2 ring-[#002060] shadow-md shadow-blue-100"
    if (isRoomBooked(room.number)) return "border-red-400 bg-red-50 text-red-700 cursor-not-allowed opacity-75 ring-1 ring-red-400"
    if (isRoomReserved(room.id)) return "border-orange-200 bg-orange-50 text-orange-400 cursor-not-allowed opacity-50"
    return room.available
      ? "border-blue-100 bg-blue-50/30 hover:bg-blue-50 hover:border-blue-300"
      : "border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed"
  }

  const getRoomStatus = (room: any) => {
    if (isRoomBooked(room.number)) return "Booked";
    if (isRoomReserved(room.id)) return "Reserved";
    return room.available ? "Available" : "Unavailable";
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
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardHeader className="bg-[#f0f4fa]">
              <CardTitle className="text-[#002060]">Guest House Selection</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-6">
                <div className="bg-gray-50 p-4 rounded-md">
                  <h3 className="font-medium mb-2">Booking Summary</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Guest</p>
                      <p className="font-medium">{(bookingData.employeeData as any)?.name}</p>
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

                <div className="space-y-4">
                  <h3 className="font-medium">Select Guest House</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Button
                      variant={selectedGuestHouse === "Mohan Nagar" ? "default" : "outline"}
                      className={
                        selectedGuestHouse === "Mohan Nagar"
                          ? "bg-[#002060] text-white"
                          : "border-[#002060] text-[#002060] hover:bg-[#002060] hover:text-white"
                      }
                      onClick={() => {
                        setSelectedGuestHouse("Mohan Nagar")
                        setSelectedRooms([])
                      }}
                    >
                      Mohan Nagar Guest House
                    </Button>
                    <Button
                      variant={selectedGuestHouse === "Stainless House" ? "default" : "outline"}
                      className={
                        selectedGuestHouse === "Stainless House"
                          ? "bg-[#002060] text-white"
                          : "border-[#002060] text-[#002060] hover:bg-[#002060] hover:text-white"
                      }
                      onClick={() => {
                        setSelectedGuestHouse("Stainless House")
                        setSelectedRooms([])
                      }}
                    >
                      Stainless House
                    </Button>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-medium">Available Rooms</h3>

                  {selectedGuestHouse === "Mohan Nagar" ? (
                    <div className="space-y-8">
                      {/* Ground Floor */}
                      {(!bookingData.preferredFilter || bookingData.preferredFilter.includes("Ground")) ? (() => {
                        const allGroundRooms = Object.values(guestHouseData["Mohan Nagar"]["Ground Floor"]).flat()
                        const acRooms = allGroundRooms.filter(r => r.type.toUpperCase().startsWith("AC"))
                        const nonAcRooms = allGroundRooms.filter(r => !r.type.toUpperCase().startsWith("AC"))

                        const availNonAcCount = nonAcRooms.filter(r => r.available && !isRoomBooked(r.number)).length
                        const bookedNonAcCount = nonAcRooms.filter(r => isRoomBooked(r.number)).length
                        const totalNonAcCount = nonAcRooms.length

                        const availAcCount = acRooms.filter(r => r.available && !isRoomBooked(r.number)).length
                        const bookedAcCount = acRooms.filter(r => isRoomBooked(r.number)).length
                        const totalAcCount = acRooms.length

                        const showOnlyAC = bookingData.preferredFilter === "MN-Ground-AC"
                        const showOnlyNonAC = bookingData.preferredFilter === "MN-Ground-NonAC"

                        return (
                          <div>
                            <h4 className="font-semibold text-lg text-[#002060] mb-4 pb-2 border-b">Ground Floor</h4>
                            <Tabs defaultValue={bookingData.preferredFilter === "MN-Ground-AC" ? "AC" : "Non AC"}>
                              <TabsList className="flex flex-wrap h-auto gap-2 bg-transparent justify-start mb-4">
                                {(!showOnlyAC) && (
                                  <TabsTrigger value="Non AC" className="border px-4 py-2 text-sm font-bold data-[state=active]:bg-[#002060] data-[state=active]:text-white data-[state=active]:border-[#002060]">
                                    Non AC (Avail: {availNonAcCount} | Booked: {bookedNonAcCount} | Total: {totalNonAcCount})
                                  </TabsTrigger>
                                )}
                                {(!showOnlyNonAC && !showOnlyAC) && (
                                  <div className="w-[1px] h-6 bg-gray-200 self-center mx-1" />
                                )}
                                {(!showOnlyNonAC) && (
                                  <TabsTrigger value="AC" className="border px-4 py-2 text-sm font-bold data-[state=active]:bg-[#002060] data-[state=active]:text-white data-[state=active]:border-[#002060]">
                                    AC (Avail: {availAcCount} | Booked: {bookedAcCount} | Total: {totalAcCount})
                                  </TabsTrigger>
                                )}
                              </TabsList>

                              <TabsContent value="Non AC" className="pt-2">
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                  {nonAcRooms
                                    .filter(r => !isRoomBooked(r.number)) // Show ONLY available
                                    .map((room) => (
                                    <div
                                      key={room.id}
                                      className={`border ${getStatusColor(room, selectedRooms.some(r => r.id === room.id))} rounded-md p-4 transition-all cursor-pointer hover:shadow-md border-2`}
                                      onClick={() => toggleRoomSelection(room)}
                                    >
                                      <div className="text-center">
                                        <p className={`font-black text-2xl mb-1 ${selectedRooms.some(r => r.id === room.id) ? 'text-[#002060]' : 'text-gray-800'}`}>{room.number}</p>
                                        <p className="text-sm font-bold uppercase text-[#002060]">{room.type}</p>
                                        {room.amenities && <p className="text-xs mt-2 text-gray-500 font-medium italic leading-tight">{room.amenities}</p>}
                                        <p className={`text-xs mt-3 font-black uppercase tracking-wider ${isRoomBooked(room.number) ? 'text-rose-600' : 'text-emerald-600'}`}>
                                          {getRoomStatus(room)}
                                        </p>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </TabsContent>
                              <TabsContent value="AC" className="pt-2">
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                  {acRooms
                                    .filter(r => !isRoomBooked(r.number))
                                    .map((room) => (
                                    <div
                                      key={room.id}
                                      className={`border ${getStatusColor(room, selectedRooms.some(r => r.id === room.id))} rounded-md p-4 transition-all cursor-pointer hover:shadow-md border-2`}
                                      onClick={() => toggleRoomSelection(room)}
                                    >
                                      <div className="text-center">
                                        <p className={`font-black text-2xl mb-1 ${selectedRooms.some(r => r.id === room.id) ? 'text-[#002060]' : 'text-gray-800'}`}>{room.number}</p>
                                        <p className="text-sm font-bold uppercase text-[#002060]">{room.type}</p>
                                        {room.amenities && <p className="text-xs mt-2 text-gray-500 font-medium italic leading-tight">{room.amenities}</p>}
                                        <p className={`text-xs mt-3 font-black uppercase tracking-wider ${isRoomBooked(room.number) ? 'text-rose-600' : 'text-emerald-600'}`}>
                                          {getRoomStatus(room)}
                                        </p>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </TabsContent>
                            </Tabs>
                          </div>
                        )
                      })() : null}

                      {/* First Floor */}
                      {(!bookingData.preferredFilter || bookingData.preferredFilter.includes("First")) ? (() => {
                        const allFirstRooms = Object.values(guestHouseData["Mohan Nagar"]["First Floor"]).flat() as any[]
                        const acRooms = allFirstRooms.filter(r => r.type.toUpperCase().startsWith("AC"))
                        const nonAcRooms = allFirstRooms.filter(r => !r.type.toUpperCase().startsWith("AC"))

                        const availAcCount = acRooms.filter(r => r.available && !isRoomBooked(r.number)).length
                        const bookedAcCount = acRooms.filter(r => isRoomBooked(r.number)).length
                        const totalAcCount = acRooms.length

                        const availNonAcCount = nonAcRooms.filter(r => r.available && !isRoomBooked(r.number)).length
                        const bookedNonAcCount = nonAcRooms.filter(r => isRoomBooked(r.number)).length
                        const totalNonAcCount = nonAcRooms.length
                        
                        const showOnlyAC = bookingData.preferredFilter === "MN-First-AC"
                        const showOnlyNonAC = bookingData.preferredFilter === "MN-First-NonAC"

                        return (
                          <div>
                            <h4 className="font-semibold text-lg text-[#002060] mb-4 pb-2 border-b">First Floor</h4>
                            <Tabs defaultValue={bookingData.preferredFilter === "MN-First-NonAC" ? "Non AC" : "AC"}>
                              <TabsList className="flex flex-wrap h-auto gap-2 bg-transparent justify-start mb-4">
                                {(!showOnlyNonAC) && (
                                  <TabsTrigger value="AC" className="border px-4 py-2 text-sm font-bold data-[state=active]:bg-[#002060] data-[state=active]:text-white data-[state=active]:border-[#002060]">
                                    AC (Avail: {availAcCount} | Booked: {bookedAcCount} | Total: {totalAcCount})
                                  </TabsTrigger>
                                )}
                                {(!showOnlyAC && !showOnlyNonAC) && (
                                  <div className="w-[1px] h-6 bg-gray-200 self-center mx-1" />
                                )}
                                {(!showOnlyAC) && (
                                  <TabsTrigger value="Non AC" className="border px-4 py-2 text-sm font-bold data-[state=active]:bg-[#002060] data-[state=active]:text-white data-[state=active]:border-[#002060]">
                                    Non AC (Avail: {availNonAcCount} | Booked: {bookedNonAcCount} | Total: {totalNonAcCount})
                                  </TabsTrigger>
                                )}
                              </TabsList>
                              <TabsContent value="AC" className="pt-2">
                                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                  {acRooms
                                    .filter(r => !isRoomBooked(r.number))
                                    .map((room) => (
                                    <div
                                      key={room.id}
                                      className={`border ${getStatusColor(room, selectedRooms.some(r => r.id === room.id))} rounded-md p-3 transition-all cursor-pointer hover:shadow-sm`}
                                      onClick={() => toggleRoomSelection(room)}
                                    >
                                      <div className="text-center">
                                        <p className="font-bold text-lg">{room.number}</p>
                                        <p className="text-xs font-medium line-clamp-2 min-h-[32px]">{room.type}</p>
                                        {room.amenities && <p className="text-xs mt-1 text-gray-600">{room.amenities}</p>}
                                        <p className="text-xs mt-2 font-medium">{getRoomStatus(room)}</p>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </TabsContent>
                               <TabsContent value="Non AC" className="pt-2">
                                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                  {nonAcRooms
                                    .filter(r => !isRoomBooked(r.number))
                                    .map((room: any) => (
                                    <div
                                      key={room.id}
                                      className={`border ${getStatusColor(room, selectedRooms.some(r => r.id === room.id))} rounded-md p-4 transition-all cursor-pointer hover:shadow-md border-2`}
                                      onClick={() => toggleRoomSelection(room)}
                                    >
                                      <div className="text-center">
                                        <p className={`font-black text-2xl mb-1 ${selectedRooms.some(r => r.id === room.id) ? 'text-[#002060]' : 'text-gray-800'}`}>{room.number}</p>
                                        <p className="text-sm font-bold uppercase text-[#002060]">{room.type}</p>
                                        {room.amenities && <p className="text-xs mt-2 text-gray-500 font-medium italic leading-tight">{room.amenities}</p>}
                                        <p className={`text-xs mt-3 font-black uppercase tracking-wider ${isRoomBooked(room.number) ? 'text-rose-600' : 'text-emerald-600'}`}>
                                          {getRoomStatus(room)}
                                        </p>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </TabsContent>
                            </Tabs>
                          </div>
                        )
                      })() : null}
                    </div>
                  ) : null}

                  {selectedGuestHouse === "Stainless House" ? (() => {
                    const suites = guestHouseData["Stainless House"].suites;
                    const availSuites = suites.filter(r => r.available && !isRoomBooked(r.number)).length;
                    const bookedSuites = suites.filter(r => isRoomBooked(r.number)).length;
                    const totalSuites = suites.length;

                    const acRooms = guestHouseData["Stainless House"].acRooms;
                    const availAc = acRooms.filter(r => r.available && !isRoomBooked(r.number)).length;
                    const bookedAc = acRooms.filter(r => isRoomBooked(r.number)).length;
                    const totalAc = acRooms.length;
                    
                    return (
                      <Tabs defaultValue={bookingData.preferredFilter === "SH-AC" ? "acRooms" : "suites"}>
                        <TabsList className="grid w-full grid-cols-2 h-auto">
                          {(!bookingData.preferredFilter || bookingData.preferredFilter === "SH-Suites") && (
                            <TabsTrigger value="suites" className="py-2 flex flex-col items-center">
                              <span className="font-bold text-sm">Suites</span>
                              <span className="text-[12px] opacity-90 font-bold text-[#002060]">Avail: {availSuites} | Booked: {bookedSuites} | Total: {totalSuites}</span>
                            </TabsTrigger>
                          )}
                          {(!bookingData.preferredFilter || bookingData.preferredFilter === "SH-AC") && (
                            <TabsTrigger value="acRooms" className="py-2 flex flex-col items-center">
                              <span className="font-bold text-sm">AC Rooms</span>
                              <span className="text-[12px] opacity-90 font-bold text-[#002060]">Avail: {availAc} | Booked: {bookedAc} | Total: {totalAc}</span>
                            </TabsTrigger>
                          )}
                        </TabsList>

                        <TabsContent value="suites" className="pt-4">
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {guestHouseData["Stainless House"].suites
                              .filter(r => !isRoomBooked(r.number))
                              .map((room) => (
                              <div
                                key={room.id}
                                className={`border ${getStatusColor(room, selectedRooms.some(r => r.id === room.id))} rounded-md p-4 transition-all cursor-pointer border-2 hover:shadow-md`}
                                onClick={() => toggleRoomSelection(room)}
                              >
                                <div className="text-center">
                                  <p className={`font-black text-2xl mb-1 ${selectedRooms.some(r => r.id === room.id) ? 'text-[#002060]' : 'text-gray-800'}`}>{room.number}</p>
                                  <p className="text-sm font-bold uppercase text-[#002060]">{room.type}</p>
                                  <p className="text-xs mt-2 text-gray-500 font-medium italic leading-tight">{room.amenities}</p>
                                  <p className={`text-xs mt-3 font-black uppercase tracking-wider ${isRoomBooked(room.number) ? 'text-rose-600' : 'text-emerald-600'}`}>
                                    {getRoomStatus(room)}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </TabsContent>

                        <TabsContent value="acRooms" className="pt-4">
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {guestHouseData["Stainless House"].acRooms
                              .filter(r => !isRoomBooked(r.number))
                              .map((room) => (
                              <div
                                key={room.id}
                                className={`border ${getStatusColor(room, selectedRooms.some(r => r.id === room.id))} rounded-md p-4 transition-all cursor-pointer border-2 hover:shadow-md`}
                                onClick={() => toggleRoomSelection(room)}
                              >
                                <div className="text-center">
                                  <p className={`font-black text-2xl mb-1 ${selectedRooms.some(r => r.id === room.id) ? 'text-[#002060]' : 'text-gray-800'}`}>{room.number}</p>
                                  <p className="text-sm font-bold uppercase text-[#002060]">{room.type}</p>
                                  <p className="text-xs mt-2 text-gray-500 font-medium italic leading-tight">{room.amenities}</p>
                                  <p className={`text-xs mt-3 font-black uppercase tracking-wider ${isRoomBooked(room.number) ? 'text-rose-600' : 'text-emerald-600'}`}>
                                    {getRoomStatus(room)}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </TabsContent>
                      </Tabs>
                    )
                  })() : null}
                </div>

                {selectedRooms.length > 0 && (
                  <div className="bg-blue-50 p-4 rounded-md">
                    <h4 className="font-medium text-[#002060] mb-2">Selected Rooms ({selectedRooms.length})</h4>
                    <div className="space-y-2">
                      {selectedRooms.map((room, idx) => (
                        <div key={room.id || idx} className="text-sm">
                          <span className="font-semibold">{selectedGuestHouse} - Room {room.number}</span> <span className="text-gray-600">({room.type})</span>
                          {room.amenities && <span className="text-gray-500 ml-2 italic text-xs">- {room.amenities}</span>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {error && <p className="text-red-500 text-sm">{error}</p>}

                <div className="flex justify-between">
                  <Button onClick={onBack} variant="outline" className="border-[#002060] text-[#002060]">
                    Back
                  </Button>
                  <Button onClick={handleContinue} className="bg-[#002060] hover:bg-[#003090] text-white" disabled={selectedRooms.length === 0}>
                    Continue to Payment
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
