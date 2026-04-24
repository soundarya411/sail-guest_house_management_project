"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ClipboardList } from "lucide-react"

const mealOptions = {
  veg: [
    { id: "v101", name: "Idli Sambar", price: 80 },
    { id: "v102", name: "Poha", price: 60 },
    { id: "v103", name: "Upma", price: 60 },
    { id: "v104", name: "Bread & Butter", price: 50 },
    { id: "v105", name: "Veg Thali", price: 150 },
    { id: "v106", name: "Paneer Special", price: 180 },
    { id: "v107", name: "Dal Fry with Rice", price: 120 },
    { id: "v108", name: "Paneer Butter Masala with Roti", price: 180 },
    { id: "v109", name: "Dal Makhani with Rice", price: 140 },
  ],
  nonVeg: [
    { id: "nv201", name: "Chicken Sandwich", price: 120 },
    { id: "nv202", name: "Non-Veg Thali", price: 250 },
    { id: "nv203", name: "Chicken Curry with Rice", price: 220 },
    { id: "nv204", name: "Fish Curry with Rice", price: 240 },
    { id: "nv205", name: "Butter Chicken with Naan", price: 280 },
    { id: "nv206", name: "Mutton Curry with Rice", price: 300 },
  ],
  snacks: [
    { id: "s301", name: "Onion Pakoda (50 gms)", price: 30 },
    { id: "s302", name: "Finger chips (50 grm)", price: 30 },
    { id: "s303", name: "Boiled Egg", price: 10 },
    { id: "s304", name: "Omelette (single egg)", price: 20 },
    { id: "s305", name: "Samosa", price: 15 },
    { id: "s306", name: "Bread Omelette (4 Slice Bread + Single Egg Omelette)", price: 40 },
    { id: "s307", name: "Egg Burgi (2 Eggs)", price: 50 },
    { id: "s308", name: "Panner Pakoda (3 Pieces)", price: 50 },
    { id: "s309", name: "Chickpea (Sundal) (100 gms)", price: 30 },
  ],
  beverages: [
    { id: "b401", name: "Tea", price: 20 },
    { id: "b402", name: "Coffee", price: 30 },
    { id: "b403", name: "Fresh Juice", price: 50 },
  ],
}

interface BookingData {
  checkIn: number
  checkOut: number
  employeeData: {
    name: string
  }
  guestHouse: string
  room: {
    number: string
  } | any[]
}

export function CateringPage({
  bookingData,
  onContinue,
  onBack,
  initialData,
  onViewBookings
}: {
  bookingData: BookingData;
  onContinue: (data: any) => void;
  onBack: () => void;
  initialData?: {
    selectedMeals?: {
      veg: string[];
      nonVeg: string[];
      snacks: string[];
      beverages: string[];
    }
    customPrices?: Record<string, string | number>;
    customGst?: Record<string, string | number>;
  }
  onViewBookings?: () => void;
}) {
  const [customPrices, setCustomPrices] = useState<Record<string, string | number>>(initialData?.customPrices || {})
  const [customGst, setCustomGst] = useState<Record<string, string | number>>(initialData?.customGst || {})

  const [selectedMeals, setSelectedMeals] = useState<{
    veg: string[]
    nonVeg: string[]
    snacks: string[]
    beverages: string[]
  }>(initialData?.selectedMeals || {
    veg: [],
    nonVeg: [],
    snacks: [],
    beverages: [],
  })

  const [mealTotals, setMealTotals] = useState({
    veg: { baseAmount: 0, gst: 0, total: 0 },
    nonVeg: { baseAmount: 0, gst: 0, total: 0 },
    snacks: { baseAmount: 0, gst: 0, total: 0 },
    beverages: { baseAmount: 0, gst: 0, total: 0 },
  })

  const [grandTotal, setGrandTotal] = useState({
    baseAmount: 0,
    gst: 0,
    total: 0,
  })

  const checkInTime = bookingData.checkIn ? Number(bookingData.checkIn) : Date.now()
  const checkOutTime = bookingData.checkOut ? Number(bookingData.checkOut) : Date.now()
  const days = Math.max(1, Math.ceil((checkOutTime - checkInTime) / (1000 * 60 * 60 * 24)))

  const toggleMeal = (mealType: keyof typeof mealOptions, itemId: string) => {
    setSelectedMeals((prev) => {
      const currentSelection = [...prev[mealType]]

      if (currentSelection.includes(itemId)) {
        return {
          ...prev,
          [mealType]: currentSelection.filter((id) => id !== itemId),
        }
      } else {
        return {
          ...prev,
          [mealType]: [...currentSelection, itemId],
        }
      }
    })
  }


  const handleCustomPriceChange = (itemId: string, val: string) => {
    if (Number(val) < 0) return
    setCustomPrices((prev) => ({
      ...prev,
      [itemId]: val,
    }))
  }

  const handleCustomGstChange = (itemId: string, val: string) => {
    if (Number(val) < 0) return
    setCustomGst((prev) => ({
      ...prev,
      [itemId]: val,
    }))
  }

  useEffect(() => {
    const calculateMealCategoryTotal = (category: keyof typeof mealOptions) => {
      let baseAmount = 0
      let gst = 0

      selectedMeals[category].forEach((itemId: string) => {
        const item = mealOptions[category].find((i) => i.id === itemId)
        if (item) {
          const customVal = customPrices[itemId]
          const actualPrice = customVal !== undefined && customVal !== "" ? Number(customVal) : item.price

          let defaultGstRateCode = 0.5 // Default 50%
          if (category === "beverages" || itemId.startsWith("b")) {
            defaultGstRateCode = 0.2 // 20%
          } else if (itemId.startsWith("l")) {
            // Treat as 0% extra GST on base
            defaultGstRateCode = 0
          }

          const customGstVal = customGst[itemId]
          let appliedGstRate = customGstVal !== undefined && customGstVal !== "" ? Number(customGstVal) / 100 : defaultGstRateCode

          if (itemId.startsWith("l")) {
            // For Lunch items, base price includes GST normally
            if (customGstVal !== undefined && customGstVal !== "") {
              // if user manually sets GST for lunch item, we treat it like other items
              baseAmount += actualPrice
              gst += actualPrice * appliedGstRate
            } else {
              const priceWithoutGST = actualPrice / 1.18
              baseAmount += priceWithoutGST
              gst += actualPrice - priceWithoutGST
            }
          } else {
            baseAmount += actualPrice
            gst += actualPrice * appliedGstRate
          }
        }
      })

      baseAmount *= days
      gst *= days

      return {
        baseAmount,
        gst,
        total: baseAmount + gst,
      }
    }

    const vegTotal = calculateMealCategoryTotal("veg")
    const nonVegTotal = calculateMealCategoryTotal("nonVeg")
    const snacksTotal = calculateMealCategoryTotal("snacks")
    const beveragesTotal = calculateMealCategoryTotal("beverages")

    setMealTotals({
      veg: vegTotal,
      nonVeg: nonVegTotal,
      snacks: snacksTotal,
      beverages: beveragesTotal,
    })

    setGrandTotal({
      baseAmount: vegTotal.baseAmount + nonVegTotal.baseAmount + snacksTotal.baseAmount + beveragesTotal.baseAmount,
      gst: vegTotal.gst + nonVegTotal.gst + snacksTotal.gst + beveragesTotal.gst,
      total: vegTotal.total + nonVegTotal.total + snacksTotal.total + beveragesTotal.total,
    })
  }, [selectedMeals, days, customPrices, customGst])

  const handleContinue = () => {
    onContinue({
      ...bookingData,
      meals: {
        selectedMeals,
        customPrices,
        customGst,
        mealTotals,
        grandTotal,
      },
    })
  }

  const findMealItem = (category: keyof typeof mealOptions, itemId: string) => {
    return mealOptions[category].find((i) => i.id === itemId) || null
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
              <CardTitle className="text-[#002060]">Catering Selection</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-6">
                <div className="bg-gray-50 p-4 rounded-md">
                  <h3 className="font-medium mb-2">Booking Summary</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Guest</p>
                      <p className="font-medium">{bookingData.employeeData?.name || '—'}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Guest House & Room</p>
                      <p className="font-medium">
                        {bookingData.guestHouse} - {Array.isArray(bookingData.room) ? bookingData.room.map(r => r.number).join(', ') : bookingData.room?.number || ''}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600">Duration</p>
                      <p className="font-medium">{days} day(s)</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-medium">Select Meals for Your Stay</h3>
                  <p className="text-sm text-gray-600">
                    Please select the meals you would like to have during your stay. The prices shown are per day.
                  </p>


                  <Card>
                    <CardHeader className="bg-green-50 py-3">
                      <CardTitle className="text-green-800 text-lg">Vegetarian Options</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-4">
                      <div className="space-y-4">
                        <div className="space-y-2">
                          {mealOptions.veg.map((item) => (
                            <div key={item.id} className="flex items-center space-x-2">
                              <Checkbox
                                id={item.id}
                                checked={selectedMeals.veg.includes(item.id)}
                                onCheckedChange={() => toggleMeal("veg", item.id)}
                              />
                              <Label htmlFor={item.id} className="flex-1 cursor-pointer">
                                {item.name}
                              </Label>
                              <div className="flex items-center space-x-2">
                                <span className="text-gray-600">₹</span>
                                <Input
                                  type="number"
                                  min="0"
                                  value={customPrices[item.id] !== undefined ? customPrices[item.id] : item.price}
                                  onChange={(e) => handleCustomPriceChange(item.id, e.target.value)}
                                  className="w-20 h-8 text-right"
                                />
                                <span className="text-gray-600 text-sm whitespace-nowrap">
                                  +
                                </span>
                                <Input
                                  type="number"
                                  min="0"
                                  value={customGst[item.id] !== undefined ? customGst[item.id] : (item.id.startsWith("l") ? "18" : "50")}
                                  onChange={(e) => handleCustomGstChange(item.id, e.target.value)}
                                  className="w-16 h-8 text-right"
                                />
                                <span className="text-gray-600 text-sm whitespace-nowrap min-w-[50px]">
                                  % GST
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="pt-2 border-t mt-4">
                          <div className="flex justify-between text-sm">
                            <span>Base Amount:</span>
                            <span>₹{mealTotals.veg.baseAmount.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span>GST:</span>
                            <span>₹{mealTotals.veg.gst.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between font-medium mt-1">
                            <span>Total for {days} day(s):</span>
                            <span>₹{mealTotals.veg.total.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="bg-red-50 py-3">
                      <CardTitle className="text-red-800 text-lg">Non-Vegetarian Options</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-4">
                      <div className="space-y-4">
                        <div className="space-y-2">
                          {mealOptions.nonVeg.map((item) => (
                            <div key={item.id} className="flex items-center space-x-2">
                              <Checkbox
                                id={item.id}
                                checked={selectedMeals.nonVeg.includes(item.id)}
                                onCheckedChange={() => toggleMeal("nonVeg", item.id)}
                              />
                              <Label htmlFor={item.id} className="flex-1 cursor-pointer">
                                {item.name}
                              </Label>
                              <div className="flex items-center space-x-2">
                                <span className="text-gray-600">₹</span>
                                <Input
                                  type="number"
                                  min="0"
                                  value={customPrices[item.id] !== undefined ? customPrices[item.id] : item.price}
                                  onChange={(e) => handleCustomPriceChange(item.id, e.target.value)}
                                  className="w-20 h-8 text-right"
                                />
                                <span className="text-gray-600 text-sm whitespace-nowrap">
                                  +
                                </span>
                                <Input
                                  type="number"
                                  min="0"
                                  value={customGst[item.id] !== undefined ? customGst[item.id] : (item.id.startsWith("l") ? "18" : "50")}
                                  onChange={(e) => handleCustomGstChange(item.id, e.target.value)}
                                  className="w-16 h-8 text-right"
                                />
                                <span className="text-gray-600 text-sm whitespace-nowrap min-w-[50px]">
                                  % GST
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="pt-2 border-t mt-4">
                          <div className="flex justify-between text-sm">
                            <span>Base Amount:</span>
                            <span>₹{mealTotals.nonVeg.baseAmount.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span>GST:</span>
                            <span>₹{mealTotals.nonVeg.gst.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between font-medium mt-1">
                            <span>Total for {days} day(s):</span>
                            <span>₹{mealTotals.nonVeg.total.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="bg-orange-50 py-3">
                      <CardTitle className="text-orange-800 text-lg">Snacks</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-4">
                      <div className="space-y-4">
                        <div className="space-y-2">
                          {mealOptions.snacks.map((item) => (
                            <div key={item.id} className="flex items-center space-x-2">
                              <Checkbox
                                id={item.id}
                                checked={selectedMeals.snacks.includes(item.id)}
                                onCheckedChange={() => toggleMeal("snacks", item.id)}
                              />
                              <Label htmlFor={item.id} className="flex-1 cursor-pointer">
                                {item.name}
                              </Label>
                              <div className="flex items-center space-x-2">
                                <span className="text-gray-600">₹</span>
                                <Input
                                  type="number"
                                  min="0"
                                  value={customPrices[item.id] !== undefined ? customPrices[item.id] : item.price}
                                  onChange={(e) => handleCustomPriceChange(item.id, e.target.value)}
                                  className="w-20 h-8 text-right"
                                />
                                <span className="text-gray-600 text-sm whitespace-nowrap">
                                  +
                                </span>
                                <Input
                                  type="number"
                                  min="0"
                                  value={customGst[item.id] !== undefined ? customGst[item.id] : "50"}
                                  onChange={(e) => handleCustomGstChange(item.id, e.target.value)}
                                  className="w-16 h-8 text-right"
                                />
                                <span className="text-gray-600 text-sm whitespace-nowrap min-w-[50px]">
                                  % GST
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="pt-2 border-t mt-4">
                          <div className="flex justify-between text-sm">
                            <span>Base Amount:</span>
                            <span>₹{mealTotals.snacks.baseAmount.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span>GST:</span>
                            <span>₹{mealTotals.snacks.gst.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between font-medium mt-1">
                            <span>Total for {days} day(s):</span>
                            <span>₹{mealTotals.snacks.total.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="bg-blue-50 py-3">
                      <CardTitle className="text-[#002060] text-lg">Beverages</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-4">
                      <div className="space-y-4">
                        <div className="space-y-2">
                          {mealOptions.beverages.map((item) => (
                            <div key={item.id} className="flex items-center space-x-2">
                              <Checkbox
                                id={item.id}
                                checked={selectedMeals.beverages.includes(item.id)}
                                onCheckedChange={() => toggleMeal("beverages", item.id)}
                              />
                              <Label htmlFor={item.id} className="flex-1 cursor-pointer">
                                {item.name}
                              </Label>
                              <div className="flex items-center space-x-2">
                                <span className="text-gray-600">₹</span>
                                <Input
                                  type="number"
                                  min="0"
                                  value={customPrices[item.id] !== undefined ? customPrices[item.id] : item.price}
                                  onChange={(e) => handleCustomPriceChange(item.id, e.target.value)}
                                  className="w-20 h-8 text-right"
                                />
                                <span className="text-gray-600 text-sm whitespace-nowrap">
                                  +
                                </span>
                                <Input
                                  type="number"
                                  min="0"
                                  value={customGst[item.id] !== undefined ? customGst[item.id] : "20"}
                                  onChange={(e) => handleCustomGstChange(item.id, e.target.value)}
                                  className="w-16 h-8 text-right"
                                />
                                <span className="text-gray-600 text-sm whitespace-nowrap min-w-[50px]">
                                  % GST
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="pt-2 border-t mt-4">
                          <div className="flex justify-between text-sm">
                            <span>Base Amount:</span>
                            <span>₹{mealTotals.beverages.baseAmount.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span>GST:</span>
                            <span>₹{mealTotals.beverages.gst.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between font-medium mt-1">
                            <span>Total for {days} day(s):</span>
                            <span>₹{mealTotals.beverages.total.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-blue-50">
                    <CardContent className="pt-6">
                      <h3 className="font-medium text-[#002060] mb-4">Meal Summary</h3>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>Base Amount:</span>
                          <span>₹{grandTotal.baseAmount.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>GST:</span>
                          <span>₹{grandTotal.gst.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between font-medium text-lg pt-2 border-t">
                          <span>Total Meal Charges:</span>
                          <span>₹{grandTotal.total.toFixed(2)}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <div className="flex justify-between">
                  <Button onClick={onBack} variant="outline" className="border-[#002060] text-[#002060]">
                    Back
                  </Button>
                  <Button onClick={handleContinue} className="bg-[#002060] hover:bg-[#003090] text-white">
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
