"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowRight, ArrowLeft, UtensilsCrossed, Info, Calendar as CalendarIcon, ChevronDown } from "lucide-react"
import type { BoardingGuestData } from "./boarding-guest-details"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { format, addDays, differenceInDays } from "date-fns"
import { cn } from "@/lib/utils"
import { DateRange } from "react-day-picker"

const mealOptions = {
  veg: [
    { id: "v101", name: "Idli Sambar", price: 80, defaultGst: 5 },
    { id: "v102", name: "Poha", price: 60, defaultGst: 5 },
    { id: "v103", name: "Upma", price: 60, defaultGst: 5 },
    { id: "v104", name: "Bread & Butter", price: 50, defaultGst: 5 },
    { id: "v105", name: "Veg Thali", price: 150, defaultGst: 5 },
    { id: "v106", name: "Paneer Special", price: 180, defaultGst: 5 },
    { id: "v107", name: "Dal Fry with Rice", price: 120, defaultGst: 5 },
    { id: "v108", name: "Paneer Butter Masala with Roti", price: 180, defaultGst: 5 },
    { id: "v109", name: "Dal Makhani with Rice", price: 140, defaultGst: 5 },
  ],
  nonVeg: [
    { id: "nv201", name: "Chicken Sandwich", price: 120, defaultGst: 5 },
    { id: "nv202", name: "Non-Veg Thali", price: 250, defaultGst: 5 },
    { id: "nv203", name: "Chicken Curry with Rice", price: 220, defaultGst: 5 },
    { id: "nv204", name: "Fish Curry with Rice", price: 240, defaultGst: 5 },
    { id: "nv205", name: "Butter Chicken with Naan", price: 280, defaultGst: 5 },
    { id: "nv206", name: "Mutton Curry with Rice", price: 300, defaultGst: 5 },
  ],
  snacks: [
    { id: "s301", name: "Onion Pakoda (50 gms)", price: 30, defaultGst: 5 },
    { id: "s302", name: "Finger Chips (50 grm)", price: 30, defaultGst: 5 },
    { id: "s303", name: "Boiled Egg", price: 10, defaultGst: 5 },
    { id: "s304", name: "Omelette (single egg)", price: 20, defaultGst: 5 },
    { id: "s305", name: "Samosa", price: 15, defaultGst: 5 },
    { id: "s306", name: "Bread Omelette", price: 40, defaultGst: 5 },
    { id: "s307", name: "Egg Burji (2 Eggs)", price: 50, defaultGst: 5 },
    { id: "s308", name: "Paneer Pakoda (3 Pieces)", price: 50, defaultGst: 5 },
  ],
  beverages: [
    { id: "b401", name: "Tea", price: 20, defaultGst: 5 },
    { id: "b402", name: "Coffee", price: 30, defaultGst: 5 },
    { id: "b403", name: "Fresh Juice", price: 50, defaultGst: 5 },
  ],
}

export interface BoardingMealData {
  selectedMeals: { veg: string[]; nonVeg: string[]; snacks: string[]; beverages: string[] }
  customPrices: Record<string, string>
  customGst: Record<string, string>
  mealTotal: number
  gstTotal: number
  subtotal: number
  itemisedList: { name: string; basePrice: number; gstAmount: number; total: number }[]
  numberOfDays: number
}

interface BoardingMealSelectionProps {
  guestData: BoardingGuestData
  onContinue: (data: BoardingMealData) => void
  onBack: () => void
}

type Category = keyof typeof mealOptions

export function BoardingMealSelection({ guestData, onContinue, onBack }: BoardingMealSelectionProps) {
  const [selected, setSelected] = useState<{ veg: string[]; nonVeg: string[]; snacks: string[]; beverages: string[] }>({
    veg: [], nonVeg: [], snacks: [], beverages: [],
  })
  const [customPrices, setCustomPrices] = useState<Record<string, string>>({})
  const [customGst, setCustomGst] = useState<Record<string, string>>({})
  const [subtotal, setSubtotal] = useState(0)
  const [gstTotal, setGstTotal] = useState(0)
  const [total, setTotal] = useState(0)
  const [numberOfDays, setNumberOfDays] = useState(1)
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: guestData.checkIn ? new Date(guestData.checkIn) : new Date(),
    to: guestData.checkOut ? new Date(guestData.checkOut) : addDays(new Date(), 1)
  })
  
  // Update days when dateRange changes
  useEffect(() => {
    if (dateRange?.from && dateRange?.to) {
      const diff = differenceInDays(dateRange.to, dateRange.from)
      setNumberOfDays(diff > 0 ? diff : 1)
    }
  }, [dateRange])

  // Auto-fill from booking lookup
  useEffect(() => {
    if (guestData.checkIn && guestData.checkOut) {
      const from = new Date(guestData.checkIn)
      const to = new Date(guestData.checkOut)
      setDateRange({ from, to })
    }
  }, [guestData.checkIn, guestData.checkOut])

  const toggle = (category: Category, id: string) => {
    setSelected(prev => {
      const cur = prev[category]
      return {
        ...prev,
        [category]: cur.includes(id) ? cur.filter(x => x !== id) : [...cur, id],
      }
    })
  }

  const allCategories = Object.keys(mealOptions) as Category[]

  // Recalculate totals
  useEffect(() => {
    let base = 0
    let gst = 0
    
    // Add linked meals from booking if they should be included in this billing
    // By default, we show them but maybe they are already paid.
    // However, the user wants them in "separate billing", so we might just display them.
    // If you want them ADDED to the total:
    /*
    if (guestData.meals) {
      guestData.meals.forEach((m: any) => {
        base += Number(m.price) || 0;
        gst += (Number(m.price) || 0) * 0.05; // assuming 5%
      });
    }
    */

    allCategories.forEach(cat => {
      selected[cat].forEach(id => {
        const item = mealOptions[cat].find(i => i.id === id)
        if (!item) return
        const price = customPrices[id] !== undefined && customPrices[id] !== ""
          ? Math.max(0, Number(customPrices[id]))
          : item.price
        const gstPct = customGst[id] !== undefined && customGst[id] !== ""
          ? Math.max(0, Number(customGst[id]))
          : item.defaultGst
        base += price
        gst += price * (gstPct / 100)
      })
    })
    const scaledBase = base * numberOfDays
    const scaledGst = gst * numberOfDays
    setSubtotal(scaledBase)
    setGstTotal(scaledGst)
    setTotal(scaledBase + scaledGst)
  }, [selected, customPrices, customGst, guestData.meals, numberOfDays])

  const handleContinue = () => {
    const itemisedList: BoardingMealData["itemisedList"] = []
    
    // Add linked meals to itemised list if provided
    if (guestData.meals) {
      guestData.meals.forEach((m: any) => {
        const bp = Number(m.price) || 0;
        const g = bp * 0.05;
        itemisedList.push({ 
          name: `[Booking] ${m.mealName} (${m.date})`, 
          basePrice: bp, 
          gstAmount: g, 
          total: bp + g 
        });
      });
    }

    allCategories.forEach(cat => {
      selected[cat].forEach(id => {
        const item = mealOptions[cat].find(i => i.id === id)
        if (!item) return
        const basePrice = customPrices[id] !== undefined && customPrices[id] !== ""
          ? Math.max(0, Number(customPrices[id]))
          : item.price
        const gstPct = customGst[id] !== undefined && customGst[id] !== ""
          ? Math.max(0, Number(customGst[id]))
          : item.defaultGst
        const gstAmount = basePrice * (gstPct / 100)
        itemisedList.push({ name: item.name, basePrice, gstAmount, total: basePrice + gstAmount })
      })
    })
    
    // Re-calculate final total to include linked meals from the list
    const finalSubtotal = itemisedList.reduce((sum, item) => sum + item.basePrice, 0);
    const finalGst = itemisedList.reduce((sum, item) => sum + item.gstAmount, 0);
    const finalTotal = itemisedList.reduce((sum, item) => sum + item.total, 0);

    onContinue({ 
      selectedMeals: selected, 
      customPrices, 
      customGst, 
      mealTotal: finalTotal, 
      gstTotal: finalGst, 
      subtotal: finalSubtotal, 
      itemisedList,
      numberOfDays,
      startDate: dateRange?.from ? format(dateRange.from, "yyyy-MM-dd") : undefined,
      endDate: dateRange?.to ? format(dateRange.to, "yyyy-MM-dd") : undefined
    } as any)
  }

  const totalSelected = Object.values(selected).reduce((acc, arr) => acc + arr.length, 0) + (guestData.meals?.length || 0)

  const renderCategory = (
    label: string,
    cat: Category,
    headerCls: string,
    titleCls: string
  ) => (
    <Card key={cat}>
      <CardHeader className={`${headerCls} py-3`}>
        <CardTitle className={`${titleCls} text-base`}>{label}</CardTitle>
      </CardHeader>
      <CardContent className="pt-3">
        <div className="space-y-3">
          <div className="grid grid-cols-[1fr_auto_auto_auto] gap-2 text-xs text-gray-500 font-medium pb-1 border-b">
            <span>Item</span>
            <span className="text-right w-20">Price (₹)</span>
            <span className="text-right w-16">GST (%)</span>
            <span className="text-right w-20">Total (₹)</span>
          </div>

          {mealOptions[cat].map(item => {
            const isChecked = selected[cat].includes(item.id)
            const priceVal = customPrices[item.id] !== undefined ? customPrices[item.id] : String(item.price)
            const gstVal = customGst[item.id] !== undefined ? customGst[item.id] : String(item.defaultGst)
            const effectivePrice = priceVal !== "" ? Math.max(0, Number(priceVal)) : item.price
            const effectiveGst = gstVal !== "" ? Math.max(0, Number(gstVal)) : item.defaultGst
            const lineTotal = effectivePrice + effectivePrice * (effectiveGst / 100)

            return (
              <div key={item.id} className={`grid grid-cols-[1fr_auto_auto_auto] gap-2 items-center rounded-md transition-colors ${isChecked ? "bg-blue-50 p-1 -mx-1" : ""}`}>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id={`bms-${item.id}`}
                    checked={isChecked}
                    onCheckedChange={() => toggle(cat, item.id)}
                  />
                  <Label htmlFor={`bms-${item.id}`} className="cursor-pointer text-sm leading-tight">{item.name}</Label>
                </div>
                <Input
                  type="number"
                  min="0"
                  value={priceVal}
                  onChange={e => setCustomPrices(prev => ({ ...prev, [item.id]: e.target.value }))}
                  className="w-20 h-8 text-right text-sm"
                />
                <div className="flex items-center gap-1">
                  <Input
                    type="number"
                    min="0"
                    value={gstVal}
                    onChange={e => setCustomGst(prev => ({ ...prev, [item.id]: e.target.value }))}
                    className="w-16 h-8 text-right text-sm"
                  />
                  <span className="text-xs text-gray-500">%</span>
                </div>
                <span className={`text-sm font-medium text-right w-20 ${isChecked ? "text-[#002060]" : "text-gray-400"}`}>
                  ₹{lineTotal.toFixed(2)}
                </span>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <header className="bg-white shadow-sm sticky top-0 z-50 py-4">
        <div className="container mx-auto px-4 flex items-center">
          <Image src="/sail-logo.png" alt="SAIL Logo" width={40} height={40} className="object-contain" />
          <h1 className="text-xl font-bold text-[#002060] ml-4 hidden sm:block">Guest House Boarding</h1>
        </div>
      </header>

      <div className="bg-[#f0f4fa] border-b">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center gap-2 text-sm">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-green-500 text-white text-xs">✓</span>
            <span className="text-gray-500">Guest Details</span>
            <span className="text-gray-400 mx-1">›</span>
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-[#002060] text-white text-xs font-bold">2</span>
            <span className="font-semibold text-[#002060]">Meal Selection</span>
            <span className="text-gray-400 mx-1">›</span>
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-gray-200 text-gray-500 text-xs font-bold">3</span>
            <span className="text-gray-500">Payment</span>
          </div>
        </div>
      </div>

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            
            {/* Linked Booking Meals Info */}
            {guestData.displayBookingId && guestData.meals && guestData.meals.length > 0 && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 flex gap-3">
                <Info className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-bold text-emerald-900 text-sm">Linked Booking Found: {guestData.displayBookingId}</h3>
                  <p className="text-emerald-700 text-xs mt-1">
                    {guestData.meals.length} meals from the original room booking have been imported and will be added to this boarding bill.
                  </p>
                </div>
              </div>
            )}

            <Card className="rounded-sm shadow-sm border-gray-100 overflow-hidden bg-[#fafbfc]">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-[#002060] rounded-sm flex items-center justify-center text-white shadow-lg">
                      <UtensilsCrossed size={20}/>
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-800 text-lg">Catering Schedule</h3>
                      <p className="text-xs text-gray-500 font-medium tracking-tight">Select the duration for which food is required.</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4 bg-white p-2 rounded-sm border shadow-sm">
                    <div className="label-group px-2">
                       <span className="text-[10px] font-bold text-blue-600 block uppercase mb-1">Boarding Period</span>
                       <Popover>
                        <PopoverTrigger asChild>
                          <Button 
                            variant="outline" 
                            className={cn(
                              "w-[260px] justify-start text-left font-bold h-10 rounded-sm border-gray-200",
                              !dateRange && "text-muted-foreground"
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4 text-blue-600" />
                            {dateRange?.from ? (
                              dateRange.to ? (
                                <>
                                  {format(dateRange.from, "LLL dd")} -{" "}
                                  {format(dateRange.to, "LLL dd, y")}
                                </>
                              ) : (
                                format(dateRange.from, "LLL dd, y")
                              )
                            ) : (
                              <span>Pick dates</span>
                            )}
                            <ChevronDown className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0 border-[#002060]/20 shadow-2xl rounded-sm" align="start">
                          <Calendar
                            initialFocus
                            mode="range"
                            defaultMonth={dateRange?.from}
                            selected={dateRange}
                            onSelect={setDateRange}
                            numberOfMonths={1}
                            className="bg-white p-2 scale-95 origin-top"
                            classNames={{
                              day_selected: "bg-[#002060] text-white hover:bg-[#002060] hover:text-white focus:bg-[#002060] focus:text-white rounded-none",
                              day_today: "bg-blue-50 text-[#002060] font-black rounded-none",
                              day_range_middle: "bg-blue-50 text-[#002060] rounded-none",
                              head_cell: "text-[10px] uppercase font-bold text-gray-400 w-8",
                              cell: "h-8 w-8 text-center text-xs p-0 relative",
                              day: "h-8 w-8 p-0 font-bold aria-selected:opacity-100 hover:bg-gray-100 transition-colors uppercase",
                              nav_button: "h-6 w-6 bg-gray-50 border-gray-100 hover:bg-gray-100",
                              caption_label: "text-xs font-black uppercase tracking-widest text-[#002060]"
                            }}
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                    <div className="h-10 w-px bg-gray-100 hidden sm:block" />
                    <div className="px-4 text-center">
                      <span className="text-[10px] font-bold text-gray-400 block uppercase mb-1">Total Days</span>
                      <span className="text-xl font-black text-[#002060]">{numberOfDays}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {renderCategory("🥦 Vegetarian", "veg", "bg-green-50", "text-green-800")}
            {renderCategory("🍗 Non-Vegetarian", "nonVeg", "bg-red-50", "text-red-800")}
            {renderCategory("🧆 Snacks", "snacks", "bg-orange-50", "text-orange-800")}
            {renderCategory("☕ Beverages", "beverages", "bg-blue-50", "text-blue-800")}
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-4">
              <Card className="rounded-sm shadow-sm border-gray-100 overflow-hidden">
                <CardHeader className="bg-gray-50 py-3 border-b border-gray-100">
                  <CardTitle className="text-xs font-bold uppercase tracking-widest text-gray-500">Summary & Verification</CardTitle>
                </CardHeader>
                <CardContent className="p-4 space-y-4">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-blue-600 uppercase tracking-tighter">Guest Presence</p>
                    <p className="font-bold text-gray-900 leading-tight">{guestData.guestName}</p>
                    <p className="text-[11px] text-gray-500 font-medium">ID: {guestData.guestId}</p>
                  </div>
                  
                  <div className="p-3 bg-blue-50/50 rounded-sm border border-blue-100/50 space-y-2">
                    <div className="flex justify-between items-center text-[11px]">
                      <span className="text-blue-700/60 font-bold uppercase">Linked Booking</span>
                      <span className="font-black text-[#002060]">{guestData.displayBookingId || "Manual Entry"}</span>
                    </div>
                    {guestData.checkIn && (
                       <div className="flex justify-between items-center text-[10px]">
                         <span className="text-blue-700/60 font-bold uppercase">Stay Dates</span>
                         <span className="font-bold text-gray-700">{guestData.checkIn} — {guestData.checkOut}</span>
                       </div>
                    )}
                    <div className="flex justify-between items-start text-[10px] border-t border-blue-100 pt-2">
                      <span className="text-blue-700/60 font-bold uppercase mt-0.5">Locations</span>
                      <div className="text-right">
                        <p className="font-bold text-gray-800">{guestData.guestHouse}</p>
                        <p className="text-[9px] text-blue-600 font-black uppercase">Rooms: {guestData.roomNumber}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="bg-[#f0f4fa] py-3">
                  <CardTitle className="text-[#002060] text-sm">Billing Summary</CardTitle>
                </CardHeader>
                <CardContent className="pt-3 text-sm space-y-2">
                  {totalSelected === 0 ? (
                    <p className="text-gray-400 text-center py-2">No meals selected</p>
                  ) : (
                    <>
                      {/* Linked Meals first */}
                      {guestData.meals?.map((m: any, i: number) => {
                        const price = Number(m.price) || 0;
                        const lineTotal = price * 1.05;
                        return (
                          <div key={`linked-${i}`} className="flex justify-between text-xs border-b pb-1 last:border-0 text-emerald-700 italic">
                            <span className="truncate max-w-[140px]">[Stay] {m.mealName}</span>
                            <span className="font-medium">₹{lineTotal.toFixed(2)}</span>
                          </div>
                        );
                      })}

                      {allCategories.map(cat =>
                        selected[cat].map(id => {
                          const item = mealOptions[cat].find(i => i.id === id)!
                          const priceVal = customPrices[id] !== undefined && customPrices[id] !== "" ? Number(customPrices[id]) : item.price
                          const gstVal = customGst[id] !== undefined && customGst[id] !== "" ? Number(customGst[id]) : item.defaultGst
                          const lineTotal = priceVal + priceVal * (gstVal / 100)
                          return (
                            <div key={id} className="flex justify-between text-xs border-b pb-1 last:border-0">
                              <span className="text-gray-700 truncate max-w-[120px]">{item.name}</span>
                              <span className="font-medium">₹{lineTotal.toFixed(2)}</span>
                            </div>
                          )
                        })
                      )}
                      <div className="border-t pt-2 mt-1 space-y-1">
                        <div className="flex justify-between text-[#002060] text-xs font-bold border-b pb-1 mb-1">
                          <span>Food Days</span>
                          <span>{numberOfDays} Day(s)</span>
                        </div>
                        <div className="flex justify-between text-gray-600 text-xs text-[10px] italic mb-2">
                          <span>(Total = Daily Total × {numberOfDays})</span>
                        </div>
                        <div className="flex justify-between text-gray-600 text-xs">
                          <span>Subtotal</span>
                          <span>₹{(itemisedListTotal(guestData, selected, customPrices, customGst, numberOfDays).subtotal).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-gray-600 text-xs">
                          <span>GST Total</span>
                          <span>₹{(itemisedListTotal(guestData, selected, customPrices, customGst, numberOfDays).gst).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between font-bold text-[#002060] border-t pt-2 text-base">
                          <span>Grand Total</span>
                          <span>₹{(itemisedListTotal(guestData, selected, customPrices, customGst, numberOfDays).total).toFixed(2)}</span>
                        </div>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>

              <div className="flex flex-col gap-2">
                <Button
                  onClick={handleContinue}
                  className="w-full bg-[#002060] hover:bg-[#003090] text-white"
                >
                  Proceed to Payment <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
                <Button onClick={onBack} variant="outline" className="w-full border-[#002060] text-[#002060]">
                  <ArrowLeft className="h-4 w-4 mr-1" /> Back
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

// Helper to calculate totals for display
function itemisedListTotal(guestData: BoardingGuestData, selected: any, customPrices: any, customGst: any, numberOfDays: number) {
  let subtotal = 0;
  let gst = 0;

  if (guestData.meals) {
    guestData.meals.forEach((m: any) => {
      const p = Number(m.price) || 0;
      subtotal += p;
      gst += p * 0.05;
    });
  }

  const allCategories = ['veg', 'nonVeg', 'snacks', 'beverages'] as Category[];
  allCategories.forEach(cat => {
    (selected[cat] || []).forEach((id: string) => {
      const item = [...mealOptions.veg, ...mealOptions.nonVeg, ...mealOptions.snacks, ...mealOptions.beverages].find(i => i.id === id);
      if (!item) return;
      const price = customPrices[id] !== undefined && customPrices[id] !== "" ? Number(customPrices[id]) : item.price;
      const gstPct = customGst[id] !== undefined && customGst[id] !== "" ? Number(customGst[id]) : item.defaultGst;
      subtotal += price;
      gst += price * (gstPct / 100);
    });
  });

  return { 
    subtotal: subtotal * numberOfDays, 
    gst: gst * numberOfDays, 
    total: (subtotal + gst) * numberOfDays 
  };
}
