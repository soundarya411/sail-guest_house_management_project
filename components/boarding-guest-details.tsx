"use client"

import { useState } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { User, ArrowRight, ArrowLeft, Search, Loader2 } from "lucide-react"

export interface BoardingGuestData {
  guestName: string
  guestId: string
  mobileNumber: string
  address: string
  displayBookingId?: string
  roomNumber?: string
  roomType?: string
  guestHouse?: string
  meals?: any[]
  calculatedDays?: number
  checkIn?: string
  checkOut?: string
  allRooms?: string[]
}

interface BoardingGuestDetailsProps {
  onContinue: (data: BoardingGuestData) => void
  onBack: () => void
}

export function BoardingGuestDetails({ onContinue, onBack }: BoardingGuestDetailsProps) {
  const [displayId, setDisplayId] = useState("")
  const [guestName, setGuestName] = useState("")
  const [guestId, setGuestId] = useState("")
  const [mobileNumber, setMobileNumber] = useState("")
  const [address, setAddress] = useState("")
  const [roomDetails, setRoomDetails] = useState<{ number?: string; type?: string; guestHouse?: string; meals?: any[]; calculatedDays?: number }>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [searching, setSearching] = useState(false)
  const [searchStatus, setSearchStatus] = useState<"idle" | "found" | "not_found">("idle")

  const handleLookup = async () => {
    if (!displayId.trim()) {
      setErrors({ displayId: "Enter Booking ID to lookup" })
      return
    }
    setSearching(true)
    setErrors({})
    setSearchStatus("idle")

    try {
      const { getBookingByDisplayIdAction } = await import("@/app/actions/booking-actions")
      const res = await getBookingByDisplayIdAction(displayId.trim())
      
      if (res.success && res.data && Array.isArray(res.data)) {
        const rows = res.data
        const first = rows[0]
        setGuestName(first.guestName || "")
        setGuestId(first.employeeId || "")
        setAddress(first.guestAddress || "")
        
        const allRoomNums = rows.map(r => r.roomNumber || r.room_number).filter(Boolean)
        const checkIn = first.checkIn
        const checkOut = first.checkOut

        let days = 1
        if (checkIn && checkOut) {
          const sDate = new Date(checkIn)
          const eDate = new Date(checkOut)
          const diff = Math.ceil((eDate.getTime() - sDate.getTime()) / (1000 * 60 * 60 * 24))
          days = diff > 0 ? diff : 1
        }
        
        setRoomDetails({
          number: allRoomNums.join(", "),
          type: first.roomType || first.room_type,
          guestHouse: first.guestHouse || first.guest_house,
          meals: first.meals,
          calculatedDays: days,
          checkIn: checkIn ? new Date(checkIn).toISOString().split('T')[0] : undefined,
          checkOut: checkOut ? new Date(checkOut).toISOString().split('T')[0] : undefined,
          allRooms: allRoomNums
        } as any)
        setSearchStatus("found")
      } else {
        setSearchStatus("not_found")
        setErrors({ displayId: "Booking not found. Please enter details manually." })
      }
    } catch (err) {
      console.error("Lookup error:", err)
      setErrors({ displayId: "Error connecting to database" })
    } finally {
      setSearching(false)
    }
  }

  const validate = () => {
    const newErrors: Record<string, string> = {}
    if (!guestName.trim()) newErrors.guestName = "Guest name is required"
    if (!guestId.trim()) newErrors.guestId = "Guest ID is required"
    if (!mobileNumber.trim()) newErrors.mobileNumber = "Mobile number is required"
    else if (!/^\d{10}$/.test(mobileNumber.trim())) newErrors.mobileNumber = "Enter a valid 10-digit mobile number"
    if (!address.trim()) newErrors.address = "Address is required"
    if (!roomDetails.guestHouse) newErrors.guestHouse = "Guest house is required"
    if (!roomDetails.number) newErrors.roomNumber = "Room number is required"
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    onContinue({ 
      guestName: guestName.trim(), 
      guestId: guestId.trim(), 
      mobileNumber: mobileNumber.trim(), 
      address: address.trim(),
      displayBookingId: displayId.trim(),
      roomNumber: roomDetails.number,
      roomType: roomDetails.type,
      guestHouse: roomDetails.guestHouse,
      meals: roomDetails.meals,
      calculatedDays: roomDetails.calculatedDays,
      checkIn: (roomDetails as any).checkIn,
      checkOut: (roomDetails as any).checkOut,
      allRooms: (roomDetails as any).allRooms
    })
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50 py-4">
        <div className="container mx-auto px-4 flex items-center">
          <Image src="/sail-logo.png" alt="SAIL Logo" width={40} height={40} className="object-contain" />
          <h1 className="text-xl font-bold text-[#002060] ml-4 hidden sm:block">Guest House Boarding</h1>
        </div>
      </header>

      {/* Progress indicator */}
      <div className="bg-[#f0f4fa] border-b">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center gap-2 text-sm">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-[#002060] text-white text-xs font-bold">1</span>
            <span className="font-semibold text-[#002060]">Guest Details</span>
            <span className="text-gray-400 mx-1">›</span>
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-gray-200 text-gray-500 text-xs font-bold">2</span>
            <span className="text-gray-500">Meal Selection</span>
            <span className="text-gray-400 mx-1">›</span>
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-gray-200 text-gray-500 text-xs font-bold">3</span>
            <span className="text-gray-500">Payment</span>
          </div>
        </div>
      </div>

      <main className="flex-1 container mx-auto px-4 py-10">
        <div className="max-w-lg mx-auto">
          <Card className="shadow-md">
            <CardHeader className="bg-[#f0f4fa]">
              <CardTitle className="text-[#002060] flex items-center gap-2">
                <User className="h-5 w-5" />
                Guest Details
              </CardTitle>
              <p className="text-sm text-gray-600 mt-1">Enter Booking ID to fetch room and guest details, or fill manually.</p>
            </CardHeader>
            <CardContent className="pt-6">
              <form onSubmit={handleSubmit} className="space-y-5">
                
                {/* Booking ID Lookup */}
                <div className="space-y-1 p-3 bg-blue-50/50 rounded-lg border border-blue-100">
                  <Label htmlFor="displayId" className="text-[#002060] font-bold">Booking ID (e.g. MHN0001, SH0001)</Label>
                  <div className="flex gap-2">
                    <Input
                      id="displayId"
                      placeholder="Enter Booking ID"
                      value={displayId}
                      onChange={e => setDisplayId(e.target.value.toUpperCase())}
                      className={errors.displayId ? "border-red-500 bg-white" : "bg-white"}
                    />
                    <Button 
                      type="button" 
                      onClick={handleLookup} 
                      disabled={searching}
                      className="bg-[#002060] hover:bg-[#003090]"
                    >
                      {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                      <span className="ml-2 hidden sm:inline">Lookup</span>
                    </Button>
                  </div>
                  {errors.displayId && <p className="text-red-500 text-xs mt-1">{errors.displayId}</p>}
                  {searchStatus === "found" && <p className="text-green-600 text-xs font-medium mt-1">✓ Booking found! Details populated.</p>}
                </div>

                {(roomDetails as any).number && (
                  <div className="p-4 bg-emerald-50 rounded-lg border border-emerald-100 text-sm shadow-sm">
                    <h4 className="font-bold text-emerald-800 mb-2 flex items-center gap-2">
                       <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                       Booking Linked Successfully
                    </h4>
                    <div className="grid grid-cols-1 gap-2 text-emerald-700">
                      <div className="flex justify-between">
                        <span className="font-semibold text-emerald-900/60 uppercase text-[10px] tracking-wider">Stay Dates</span>
                        <span className="font-bold">{(roomDetails as any).checkIn} to {(roomDetails as any).checkOut}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-semibold text-emerald-900/60 uppercase text-[10px] tracking-wider">Guest House</span>
                        <span className="font-bold">{roomDetails.guestHouse}</span>
                      </div>
                      <div className="flex justify-between border-t border-emerald-200 mt-1 pt-1">
                        <span className="font-semibold text-emerald-900/60 uppercase text-[10px] tracking-wider">Rooms</span>
                        <span className="font-bold">{roomDetails.number}</span>
                      </div>
                    </div>
                    {roomDetails.meals && roomDetails.meals.length > 0 && (
                      <p className="text-[11px] text-emerald-600 mt-2 italic flex items-center gap-1">
                        <Info size={12}/> + {roomDetails.meals.length} historical food orders found.
                      </p>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-5 border-t pt-5">
                  {/* Guest Name */}
                  <div className="space-y-1">
                    <Label htmlFor="guestName">Guest Name <span className="text-red-500">*</span></Label>
                    <Input
                      id="guestName"
                      placeholder="Enter full name"
                      value={guestName}
                      onChange={e => setGuestName(e.target.value)}
                      className={errors.guestName ? "border-red-500" : ""}
                    />
                    {errors.guestName && <p className="text-red-500 text-xs">{errors.guestName}</p>}
                  </div>

                  {/* Guest ID */}
                  <div className="space-y-1">
                    <Label htmlFor="guestId">Guest ID / Employee ID <span className="text-red-500">*</span></Label>
                    <Input
                      id="guestId"
                      placeholder="e.g. EMP001 or ADH123456"
                      value={guestId}
                      onChange={e => setGuestId(e.target.value)}
                      className={errors.guestId ? "border-red-500" : ""}
                    />
                    {errors.guestId && <p className="text-red-500 text-xs">{errors.guestId}</p>}
                  </div>

                  {/* Manual Guest House & Room */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label htmlFor="guestHouseSelect">Guest House <span className="text-red-500">*</span></Label>
                      <select
                        id="guestHouseSelect"
                        value={roomDetails.guestHouse || ""}
                        onChange={(e) => setRoomDetails(prev => ({ ...prev, guestHouse: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#002060]"
                      >
                        <option value="">Select House</option>
                        <option value="Mohan Nagar">Mohan Nagar</option>
                        <option value="Stainless House">Stainless House</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="roomNumInput">Room Number <span className="text-red-500">*</span></Label>
                      <Input
                        id="roomNumInput"
                        placeholder="e.g. 101"
                        value={roomDetails.number || ""}
                        onChange={(e) => setRoomDetails(prev => ({ ...prev, number: e.target.value }))}
                      />
                    </div>
                  </div>

                  {/* Mobile Number */}
                  <div className="space-y-1">
                    <Label htmlFor="mobileNumber">Mobile Number <span className="text-red-500">*</span></Label>
                    <Input
                      id="mobileNumber"
                      placeholder="10-digit mobile number"
                      value={mobileNumber}
                      onChange={e => setMobileNumber(e.target.value.replace(/\D/g, "").slice(0, 10))}
                      className={errors.mobileNumber ? "border-red-500" : ""}
                    />
                    {errors.mobileNumber && <p className="text-red-500 text-xs">{errors.mobileNumber}</p>}
                  </div>

                  {/* Address */}
                  <div className="space-y-1">
                    <Label htmlFor="address">Address <span className="text-red-500">*</span></Label>
                    <textarea
                      id="address"
                      rows={3}
                      placeholder="Enter full address"
                      value={address}
                      onChange={e => setAddress(e.target.value)}
                      className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#002060] resize-none ${errors.address ? "border-red-500" : "border-gray-300"}`}
                    />
                    {errors.address && <p className="text-red-500 text-xs">{errors.address}</p>}
                  </div>
                </div>

                <div className="flex justify-between pt-2">
                  <Button type="button" variant="outline" onClick={onBack} className="border-[#002060] text-[#002060]">
                    <ArrowLeft className="h-4 w-4 mr-1" /> Back
                  </Button>
                  <Button type="submit" className="bg-[#002060] hover:bg-[#003090] text-white">
                    Continue to Meals <ArrowRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
