"use client"

import { useState, useEffect, useRef } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Eye, CheckCircle, Clock, Search, LogOut, Download, Lock, Unlock,
  LayoutDashboard, X, IndianRupee, UtensilsCrossed, FileText, Trash2, History, Printer, CreditCard
} from "lucide-react"
import { getGMBookingsAction, deleteBookingAction, getAvailabilityAction, approveBookingAction, rejectBookingAction } from "@/app/actions/booking-actions"
import { guestHouseData } from "@/lib/guest-house-data"
import { getBoardingBookingsAction } from "@/app/actions/boarding-actions"
import { RevenueReportView, BoardingRevenueView, GSTReportView, safeFormatDate } from "./gm-dashboard"
import { format } from "date-fns"
import {
  PieChart, Pie, Cell, Tooltip as RechartsTooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line
} from "recharts"

interface AdminDashboardProps {
  onLogout: () => void
  onBack: () => void
  onStartNewBooking: () => void
  onStartNewBoarding: () => void
  onViewForm: (booking: any, mode: 'approve' | 'view') => void
  unlockedRoomIds: string[];
  onSetUnlockedRoomIds: (ids: string[]) => void;
}

const RESERVED_ROOM_IDS = [
  "MN-G1", "MN-G2", "MN-G3", "MN-G4", "MN-G5", // MNH AC 5 rooms
  "SH-S1", "SH-S2", "SH-S3",                   // SH Suites 3 rooms
  "SH-A1", "SH-A2"                             // SH AC 2 rooms
];

function statusBadge(status: string) {
  if (status === 'confirmed') return 'bg-green-50 text-green-700 border-green-200'
  if (status === 'cancelled') return 'bg-red-50 text-red-600 border-red-200'
  return 'bg-amber-50 text-amber-600 border-amber-200'
}
function statusLabel(status: string) {
  if (status === 'confirmed') return 'Approved'
  if (status === 'cancelled') return 'Rejected'
  return 'Pending'
}
function bookingTypeLabel(t: string) {
  if (t === 'company') return 'Company Guest'
  if (t === 'official') return 'Official Booking'
  if (t === 'personal') return 'Personal Booking'
  return 'Unknown'
}

function EmptyState({ icon, title, message }: { icon: React.ReactNode; title: string; message: string }) {
  return (
    <Card className="border-dashed border-2 py-20 flex flex-col items-center justify-center bg-white rounded-none">
      <div className="bg-gray-100 p-6 rounded-full mb-4">{icon}</div>
      <h3 className="text-xl font-semibold text-gray-700">{title}</h3>
      <p className="text-gray-400 max-w-sm text-center mt-2">{message}</p>
    </Card>
  )
}

function BookingTable({ bookings, onView, onDelete }: { bookings: any[]; onView: (b: any) => void; onDelete?: (id: number) => void }) {
  return (
    <Card className="overflow-hidden shadow-sm border border-gray-100 rounded-none">
      <Table>
        <TableHeader className="bg-gray-50/70">
          <TableRow>
            <TableHead className="font-bold text-[#002060]">ID</TableHead>
            <TableHead className="font-bold text-[#002060]">Guest Name</TableHead>
            <TableHead className="font-bold text-[#002060]">Employee ID</TableHead>
            <TableHead className="font-bold text-[#002060]">Booking Type</TableHead>
            <TableHead className="font-bold text-[#002060]">Guest House</TableHead>
            <TableHead className="font-bold text-[#002060]">Check-in</TableHead>
            <TableHead className="font-bold text-[#002060]">Submitted On</TableHead>
            <TableHead className="font-bold text-[#002060]">Status</TableHead>
            <TableHead className="text-right font-bold text-[#002060]">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {bookings.map((booking, idx) => (
            <TableRow key={booking.id || idx} className="hover:bg-blue-50/20 transition-colors">
              <TableCell className="font-medium text-[#002060]">{booking.displayBookingId || `#${booking.id}`}</TableCell>
              <TableCell className="font-semibold text-gray-800">{booking.guestName}</TableCell>
              <TableCell className="text-gray-600">{booking.employeeId}</TableCell>
              <TableCell><div className="font-medium text-gray-700">{bookingTypeLabel(booking.bookingType)}</div></TableCell>
              <TableCell className="text-gray-600">{booking.guestHouse}</TableCell>
              <TableCell><div className="text-sm text-gray-700">{safeFormatDate(booking.checkIn, "dd MMM yyyy")}</div></TableCell>
              <TableCell>
                {booking.createdAt ? (
                  <div className="text-sm leading-tight">
                    <div className="font-medium text-gray-700">{safeFormatDate(booking.createdAt, "dd MMM yyyy")}</div>
                    <div className="text-gray-400 text-[11px]">{safeFormatDate(booking.createdAt, "hh:mm a")}</div>
                  </div>
                ) : <span className="text-gray-400 text-sm">—</span>}
              </TableCell>
              <TableCell>
                <Badge variant="outline" className={statusBadge(booking.status)}>{statusLabel(booking.status)}</Badge>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-2">
                  <Button size="sm" variant="ghost" className="text-[#002060] hover:bg-blue-50 h-8 px-2" onClick={() => onView(booking)} title="View Form">
                    <Eye size={16}/>
                  </Button>
                  {onDelete && (
                    <Button size="sm" variant="ghost" className="text-red-500 hover:bg-red-50 h-8 px-2" onClick={() => onDelete(booking.id)} title="Delete">
                      <Trash2 size={16}/>
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  )
}

function GroundFloorView({ unlockedRoomIds = [], onToggleRoom, onBulkToggle }: { unlockedRoomIds?: string[], onToggleRoom: (id: string) => void, onBulkToggle: (unlock: boolean) => void }) {
  const mnhGroundRooms = guestHouseData["Mohan Nagar"]["Ground Floor"];
  const shSuites = guestHouseData["Stainless House"].suites;
  const shAc = guestHouseData["Stainless House"].acRooms.slice(0, 5);

  const isRoomUnlocked = (id: string) => Array.isArray(unlockedRoomIds) && unlockedRoomIds.includes(id);

  return (
    <Card className="rounded-none border-blue-100 bg-white shadow-2xl overflow-hidden">
      <div className="bg-[#002060] px-8 py-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h3 className="text-xl font-black text-white uppercase tracking-[0.2em]">Inventory Control - Room Status</h3>
          <p className="text-[10px] text-blue-200 font-bold uppercase tracking-widest mt-1">Manage reserved inventory for high-priority requisitions</p>
        </div>
        <div className="flex gap-3">
          <Button 
            onClick={() => onBulkToggle(true)} 
            className="bg-emerald-500 hover:bg-emerald-600 text-white rounded-none font-black uppercase text-[10px] px-6 h-10 shadow-lg flex items-center gap-2"
          >
            <Unlock size={14}/> Open All Reserved
          </Button>
          <Button 
            onClick={() => onBulkToggle(false)} 
            className="bg-rose-500 hover:bg-rose-600 text-white rounded-none font-black uppercase text-[10px] px-6 h-10 shadow-lg flex items-center gap-2"
          >
            <Lock size={14}/> Close All Reserved
          </Button>
        </div>
      </div>

      <div className="p-8">
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-16">
          <div>
            <div className="flex items-center gap-4 mb-6">
               <div className="h-0.5 flex-1 bg-blue-100"/>
               <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-[0.3em] whitespace-nowrap">Mohan Nagar House</h4>
               <div className="h-0.5 flex-1 bg-blue-100"/>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-4">
              {Object.values(mnhGroundRooms).flat().map((room: any) => {
                const isReserved = RESERVED_ROOM_IDS.includes(room.id);
                const isUnlocked = isRoomUnlocked(room.id);
                return (
                  <button 
                    key={room.id} 
                    onClick={() => isReserved && onToggleRoom(room.id)}
                    className={`aspect-[4/5] border-2 flex flex-col items-center justify-center p-3 relative group transition-all duration-300 ${
                      isReserved 
                        ? (isUnlocked ? 'border-emerald-500 bg-emerald-50 shadow-md ring-2 ring-emerald-500/10' : 'border-rose-100 bg-rose-50/30 grayscale-[0.2]')
                        : 'border-slate-50 bg-slate-50/30 opacity-40 grayscale cursor-default'
                    } ${isReserved ? 'hover:scale-[1.02] hover:shadow-lg z-10' : ''}`}
                  >
                    <div className={`absolute top-0 left-0 w-full h-1 ${isReserved ? (isUnlocked ? 'bg-emerald-500' : 'bg-rose-500') : 'bg-slate-200'}`}/>
                    <span className={`text-sm font-black mb-1 ${isReserved ? (isUnlocked ? 'text-emerald-700' : 'text-rose-600') : 'text-slate-400'}`}>{room.number}</span>
                    <span className="text-[8px] font-black uppercase text-gray-400 tracking-tighter">{room.type}</span>
                    
                    {isReserved && (
                      <div className="mt-3">
                        {isUnlocked ? <Unlock size={12} className="text-emerald-500"/> : <Lock size={12} className="text-rose-400 opacity-60"/>}
                      </div>
                    )}
                    
                    {isReserved && !isUnlocked && (
                      <div className="absolute inset-0 bg-rose-950/5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="text-[8px] font-black text-rose-700 bg-white px-2 py-1 shadow-sm">UNLOCK</span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-4 mb-6">
               <div className="h-0.5 flex-1 bg-emerald-100"/>
               <h4 className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.3em] whitespace-nowrap">Stainless House</h4>
               <div className="h-0.5 flex-1 bg-emerald-100"/>
            </div>
            <div className="space-y-8">
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-4">
                {[...shSuites, ...shAc].map((room: any) => {
                  const isReserved = RESERVED_ROOM_IDS.includes(room.id);
                  const isUnlocked = isRoomUnlocked(room.id);
                  return (
                    <button 
                      key={room.id} 
                      onClick={() => isReserved && onToggleRoom(room.id)}
                      className={`aspect-[4/5] border-2 flex flex-col items-center justify-center p-3 relative group transition-all duration-300 ${
                        isReserved 
                          ? (isUnlocked ? 'border-emerald-500 bg-emerald-50 shadow-md ring-2 ring-emerald-500/10' : 'border-rose-100 bg-rose-50/30 grayscale-[0.2]')
                          : 'border-slate-50 bg-slate-50/30 opacity-40 grayscale cursor-default'
                      } ${isReserved ? 'hover:scale-[1.02] hover:shadow-lg z-10' : ''}`}
                    >
                      <div className={`absolute top-0 left-0 w-full h-1 ${isReserved ? (isUnlocked ? 'bg-emerald-500' : 'bg-rose-500') : 'bg-slate-200'}`}/>
                      <span className={`text-sm font-black mb-1 ${isReserved ? (isUnlocked ? 'text-emerald-700' : 'text-rose-600') : 'text-slate-400'}`}>{room.number}</span>
                      <span className="text-[8px] font-black uppercase text-gray-400 tracking-tighter">{room.type}</span>
                      
                      {isReserved && (
                        <div className="mt-3">
                          {isUnlocked ? <Unlock size={12} className="text-emerald-500"/> : <Lock size={12} className="text-rose-400 opacity-60"/>}
                        </div>
                      )}

                      {isReserved && !isUnlocked && (
                        <div className="absolute inset-0 bg-rose-950/5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <span className="text-[8px] font-black text-rose-700 bg-white px-2 py-1 shadow-sm">UNLOCK</span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-50 flex flex-wrap gap-8 items-center justify-center">
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 bg-rose-500 shadow-sm shadow-rose-200"/>
            <span className="text-[10px] font-black uppercase text-gray-500 tracking-widest">Reserved (Locked)</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 bg-emerald-500 shadow-sm shadow-emerald-200"/>
            <span className="text-[10px] font-black uppercase text-gray-500 tracking-widest">Available (Unlocked)</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 bg-slate-100 border border-slate-200"/>
            <span className="text-[10px] font-black uppercase text-gray-500 tracking-widest">Standard Inventory</span>
          </div>
        </div>
      </div>
    </Card>
  )
}

function AuditBoard({ bookings, onView, onStatusChange }: { bookings: any[], onView: (b: any) => void, onStatusChange: (id: number, newStatus: string) => void }) {
  const [activeCategory, setActiveCategory] = useState('received');
  const columns = [
    { id: 'received', title: 'Received', status: 'pending', color: 'blue', icon: <Clock size={16}/> },
    { id: 'pending', title: 'Pending', status: 'pending', color: 'amber', icon: <Clock size={16}/> },
    { id: 'approved', title: 'Approved', status: 'confirmed', color: 'emerald', icon: <CheckCircle size={16}/> },
    { id: 'rejected', title: 'Rejected', status: 'cancelled', color: 'rose', icon: <X size={16}/> }
  ];

  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); };
  const handleDrop = (e: React.DragEvent, newStatus: string) => {
    e.preventDefault();
    const bookingId = Number(e.dataTransfer.getData("bookingId"));
    onStatusChange(bookingId, newStatus);
  };
  const handleDragStart = (e: React.DragEvent, bookingId: number) => {
    e.dataTransfer.setData("bookingId", String(bookingId));
  };

  const getColBookings = (colId: string, status: string) => {
    return bookings.filter(b => {
      if (colId === 'received') return b.status === 'pending';
      if (colId === 'pending') return false; // All pending are now in Received to prevent confusion
      return b.status === status;
    });
  };

  const activeCol = columns.find(c => c.id === activeCategory) || columns[0];

  return (
    <div className="bg-white border border-blue-100 shadow-sm p-6 md:p-8">
      <div className="flex flex-wrap gap-4 border-b border-gray-100 mb-8">
        {columns.map(col => (
          <button 
            key={col.id} 
            onClick={() => setActiveCategory(col.id)}
            className={`flex items-center gap-2 px-6 py-4 text-sm font-bold transition-all border-b-2 ${
              activeCategory === col.id 
                ? `border-${col.color}-600 text-${col.color}-700 bg-${col.color}-50/30` 
                : 'border-transparent text-gray-400 hover:text-gray-600'
            }`}
          >
            {col.icon}
            {col.title} ({getColBookings(col.id, col.status).length})
          </button>
        ))}
      </div>

      <div 
        className="overflow-x-auto"
        onDragOver={handleDragOver}
        onDrop={(e) => handleDrop(e, activeCol.status)}
      >
        <Table>
          <TableHeader className="bg-gray-50/50">
            <TableRow>
              <TableHead className="text-[#002060] font-bold py-4">ID</TableHead>
              <TableHead className="text-[#002060] font-bold py-4">Guest Name</TableHead>
              <TableHead className="text-[#002060] font-bold py-4">Employee ID</TableHead>
              <TableHead className="text-[#002060] font-bold py-4">Booking Type</TableHead>
              <TableHead className="text-[#002060] font-bold py-4">Guest House</TableHead>
              <TableHead className="text-[#002060] font-bold py-4">Check-in</TableHead>
              <TableHead className="text-[#002060] font-bold py-4">Submitted On</TableHead>
              <TableHead className="text-[#002060] font-bold py-4">Status</TableHead>
              <TableHead className="text-[#002060] font-bold py-4 text-center">Mod.</TableHead>
              {activeCategory === 'rejected' && <TableHead className="text-rose-600 font-black py-4 uppercase">Rejection Reason</TableHead>}
              <TableHead className="text-[#002060] font-bold py-4 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {getColBookings(activeCol.id, activeCol.status).length === 0 ? (
              <TableRow><TableCell colSpan={9} className="text-center py-20 text-gray-400 font-medium">No requisitions found in this category.</TableCell></TableRow>
            ) : getColBookings(activeCol.id, activeCol.status).map(b => (
              <TableRow 
                key={b.id} 
                draggable 
                onDragStart={(e) => handleDragStart(e, b.id)}
                className="hover:bg-gray-50/50 transition-colors cursor-grab active:cursor-grabbing group"
              >
                <TableCell className="font-bold text-blue-600">#{b.id}</TableCell>
                <TableCell className="font-bold text-gray-800">{b.guestName}</TableCell>
                <TableCell className="text-gray-600 font-medium">{b.employeeId}</TableCell>
                <TableCell className="text-gray-600">{bookingTypeLabel(b.bookingType)}</TableCell>
                <TableCell className="text-gray-600">{b.guestHouse}</TableCell>
                <TableCell className="text-gray-600">{safeFormatDate(b.checkIn, "dd MMM yyyy")}</TableCell>
                <TableCell>
                   <div className="text-[11px] leading-tight text-gray-500">
                      <p className="font-bold">{safeFormatDate(b.createdAt, "dd MMM yyyy")}</p>
                      <p>{safeFormatDate(b.createdAt, "hh:mm a")}</p>
                   </div>
                </TableCell>
                <TableCell>
                   <Badge variant="outline" className={`rounded-full px-4 py-0.5 text-[10px] font-bold ${statusBadge(b.status)}`}>
                     {statusLabel(b.status)}
                   </Badge>
                </TableCell>
                 <TableCell>
                   <div className="flex justify-center">
                     {b.modificationCount > 0 ? (
                       <Badge className="bg-orange-50 text-orange-600 border border-orange-100 rounded-none text-[8px] font-black uppercase">MODIFIED ({b.modificationCount}/2)</Badge>
                     ) : <span className="text-gray-300">-</span>}
                   </div>
                 </TableCell>
                {activeCategory === 'rejected' && (
                  <TableCell>
                    <div className="bg-rose-50 text-rose-700 border border-rose-100 p-2 text-[10px] font-black italic max-w-[200px] whitespace-pre-wrap rounded-none">
                       {b.rejectionReason || "NO REASON PROVIDED"}
                    </div>
                  </TableCell>
                )}
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    {b.status === 'confirmed' && (b.modificationCount || 0) < 2 && (
                      <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-orange-600 hover:bg-orange-50" onClick={() => (onView as any)(b, 'edit')} title="Modify Booking">
                        <FileText size={16}/>
                      </Button>
                    )}
                    <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-[#002060] hover:bg-blue-50" onClick={() => onView(b)}>
                      <Eye size={16}/>
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

function BoardingTable({ bookings }: { bookings: any[] }) {
  const [selectedBooking, setSelectedBooking] = useState<any>(null)

  return (
    <Card className="overflow-hidden shadow-sm border border-gray-100 rounded-none">
      {selectedBooking && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9999] flex items-center justify-center p-4">
          <Card className="w-full max-w-lg bg-white rounded-none shadow-2xl relative overflow-hidden ring-1 ring-black/5">
            <button onClick={() => setSelectedBooking(null)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 z-10 transition-colors">
              <X size={24} />
            </button>
            <CardHeader className="bg-[#002060] text-white py-6">
              <CardTitle className="text-xl">Boarding Details</CardTitle>
              <p className="text-blue-100 text-xs mt-1">ID: {selectedBooking.displayBookingId || `#${selectedBooking.id}`}</p>
            </CardHeader>
            <CardContent className="p-6">
              <div className="flex justify-between mb-6 pb-4 border-b">
                <div>
                  <p className="text-gray-500 text-[10px] uppercase font-bold tracking-widest mb-1">Guest</p>
                  <p className="font-bold text-gray-800 text-lg">{selectedBooking.guestName}</p>
                  <p className="text-gray-600 text-sm">{selectedBooking.guestHouse} - Rm {selectedBooking.roomNumber}</p>
                </div>
                <div className="text-right">
                  <p className="text-gray-500 text-[10px] uppercase font-bold tracking-widest mb-1">Stay</p>
                  <p className="font-bold text-[#002060] text-lg">{selectedBooking.numberOfDays} Days</p>
                </div>
              </div>
              <div className="max-h-48 overflow-y-auto mb-6 pr-2">
                <Table className="text-xs">
                  <TableHeader className="bg-gray-50/50 sticky top-0 z-10">
                    <TableRow><TableHead>Item</TableHead><TableHead className="text-right">Total</TableHead></TableRow>
                  </TableHeader>
                  <TableBody>
                    {selectedBooking.mealItems?.map((m: any, i: number) => (
                      <TableRow key={i} className="hover:bg-blue-50/10">
                        <TableCell className="py-2">{m.name}</TableCell>
                        <TableCell className="text-right py-2 font-medium">₹{Number(m.total).toFixed(2)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <div className="pt-4 border-t space-y-3 bg-gray-50/30 p-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-gray-800">Total Amount:</span>
                  <span className="text-xl text-[#002060] font-black tracking-tight">₹{Number(selectedBooking.totalAmount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between items-center text-[10px] text-emerald-600 font-bold">
                  <span>GST INCLUDED:</span>
                  <span>₹{Number(selectedBooking.gstTotal).toFixed(2)}</span>
                </div>
              </div>
              <Button onClick={() => setSelectedBooking(null)} className="w-full mt-6 bg-[#002060] hover:bg-[#003090] text-white h-11 rounded-none font-bold shadow-md uppercase tracking-widest text-xs">
                Close View
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
      <Table>
        <TableHeader className="bg-gray-50/70">
          <TableRow>
            <TableHead className="font-bold text-[#002060]">ID</TableHead>
            <TableHead className="font-bold text-[#002060]">Guest Name</TableHead>
            <TableHead className="font-bold text-[#002060]">Room</TableHead>
            <TableHead className="font-bold text-[#002060]">Stay Days</TableHead>
            <TableHead className="font-bold text-[#002060]">Total Amount</TableHead>
            <TableHead className="font-bold text-[#002060]">Dated</TableHead>
            <TableHead className="text-right font-bold text-[#002060]">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {bookings.map((booking, idx) => (
            <TableRow key={booking.id || idx} className="hover:bg-blue-50/20 transition-colors">
              <TableCell className="font-medium text-[#002060]">{booking.displayBookingId || `#${booking.id}`}</TableCell>
              <TableCell className="font-semibold text-gray-800">{booking.guestName}</TableCell>
              <TableCell className="text-gray-600">{booking.guestHouse} / {booking.roomNumber}</TableCell>
              <TableCell className="text-gray-800 font-medium">{booking.numberOfDays}</TableCell>
              <TableCell className="font-bold text-[#002060]">₹{(Number(booking.totalAmount)||0).toLocaleString('en-IN')}</TableCell>
              <TableCell className="text-gray-500 text-sm">{safeFormatDate(booking.createdAt, "dd MMM yyyy")}</TableCell>
              <TableCell className="text-right">
                <Button size="sm" variant="ghost" className="text-[#002060] hover:bg-blue-50 h-8 px-2" onClick={() => setSelectedBooking(booking)}>
                  <Eye size={16}/>
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  )
}

function ProfessionalBillingView({ roomBookings, boardingBookings }: { roomBookings: any[]; boardingBookings: any[] }) {
  const [searchId, setSearchId] = useState("")
  const [billMode, setBillMode] = useState<'lodge'|'boarding'|'combined'>('combined')
  const [foundRoom, setFoundRoom] = useState<any>(null)
  const [foundBoarding, setFoundBoarding] = useState<any>(null)

  const handleSearch = () => {
    const searchLower = searchId.trim().toLowerCase();
    let r = roomBookings.find(b => (b.displayBookingId || '').toLowerCase() === searchLower || (b.id || '').toString() === searchLower);
    let b = boardingBookings.find(b => (b.displayBookingId || '').toLowerCase() === searchLower || (b.id || '').toString() === searchLower || (b.linkedStayId || '').toLowerCase() === searchLower);
    if (r && !b) { b = boardingBookings.find(bb => (bb.linkedStayId || '').toLowerCase() === (r.displayBookingId || '').toLowerCase() || (bb.linkedStayId || '').toLowerCase() === (r.id || '').toString()); }
    if (b && !r && b.linkedStayId) { const linkLower = b.linkedStayId.toLowerCase(); r = roomBookings.find(rr => (rr.displayBookingId || '').toLowerCase() === linkLower || (rr.id || '').toString() === linkLower); }
    setFoundRoom(r || null); setFoundBoarding(b || null);
    if (!r && !b) alert("No record found with this ID.");
  }

  const numberToWords = (num: number) => {
    const a = ['', 'one ', 'two ', 'three ', 'four ', 'five ', 'six ', 'seven ', 'eight ', 'nine ', 'ten ', 'eleven ', 'twelve ', 'thirteen ', 'fourteen ', 'fifteen ', 'sixteen ', 'seventeen ', 'eighteen ', 'nineteen '];
    const b = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
    const inWords = (n: any): string => {
        if ((n = n.toString()).length > 9) return 'overflow';
        let n_arr = ('000000000' + n).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
        if (!n_arr) return ''; let str = '';
        str += (Number(n_arr[1]) != 0) ? (a[Number(n_arr[1])] || b[Number(n_arr[1][0])] + ' ' + a[Number(n_arr[1][1])]) + 'crore ' : '';
        str += (Number(n_arr[2]) != 0) ? (a[Number(n_arr[2])] || b[Number(n_arr[2][0])] + ' ' + a[Number(n_arr[2][1])]) + 'lakh ' : '';
        str += (Number(n_arr[3]) != 0) ? (a[Number(n_arr[3])] || b[Number(n_arr[3][0])] + ' ' + a[Number(n_arr[3][1])]) + 'thousand ' : '';
        str += (Number(n_arr[4]) != 0) ? (a[Number(n_arr[4])] || b[Number(n_arr[4][0])] + ' ' + a[Number(n_arr[4][1])]) + 'hundred ' : '';
        str += (Number(n_arr[5]) != 0) ? ((str != '') ? 'and ' : '') + (a[Number(n_arr[5])] || b[Number(n_arr[5][0])] + ' ' + a[Number(n_arr[5][1])]) : '';
        return str;
    };
    const rounded = Math.floor(num);
    const words = inWords(rounded);
    return (words.charAt(0).toUpperCase() + words.slice(1) + " Rupees only").replace(/\s+/g, ' ');
  };

  const getTotals = () => {
    let subtotal = 0; let gst = 0;
    if (billMode === 'lodge' || billMode === 'combined') {
      if (foundRoom) { 
        const base = Number(foundRoom.totalAmount) || 0; 
        subtotal += base; 
        gst += (base * 0.05); 
      }
    }
    if (billMode === 'boarding' || billMode === 'combined') {
      if (foundBoarding) { 
        const total = Number(foundBoarding.total_amount || foundBoarding.totalAmount) || 0; 
        const g = Number(foundBoarding.gst_total || foundBoarding.gstTotal) || 0; 
        subtotal += (total - g); 
        gst += g; 
      }
    }
    return { subtotal, gst, total: subtotal + gst };
  }

  const { subtotal, gst, total: finalTotal } = getTotals();

  // Meal breakdown for the table
  const getMealPrice = (type: string) => {
    if (!foundBoarding) return 0;
    const meal = foundBoarding.mealItems?.find((m: any) => m.name.toLowerCase().includes(type.toLowerCase()));
    return meal ? Number(meal.price) : 0;
  }

  const handleDownloadPDF = async () => {
    const { toCanvas } = await import('html-to-image');
    const { jsPDF } = await import('jspdf');
    const element = document.getElementById('billing-invoice-area');
    if (!element) return;
    
    try {
      const canvas = await toCanvas(element, { 
        pixelRatio: 3,
        backgroundColor: '#ffffff',
        width: 794, // Standard A4 width at 96 DPI
      });
      const imgData = canvas.toDataURL('image/png', 1.0);
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      
      // Calculate height based on A4 width to maintain aspect ratio
      const imgWidth = pageWidth;
      const imgHeight = (canvas.height * pageWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight, undefined, 'FAST');
      pdf.save(`SAIL_Bill_${searchId || 'export'}.pdf`);
    } catch (err) {
      console.error("PDF generation failed", err);
      alert("Failed to generate PDF. Please try the Print button.");
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 no-print">
      <Card className="rounded-none border shadow-sm p-6 bg-white border-blue-100">
        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input type="text" placeholder="Enter Booking ID (e.g. MHN0018)..." className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-none focus:outline-none focus:ring-1 focus:ring-[#002060] text-sm font-bold" value={searchId} onChange={e => setSearchId(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSearch()}/>
          </div>
          <Button onClick={handleSearch} className="bg-[#002060] hover:bg-blue-800 text-white rounded-none h-[46px] px-8 font-black uppercase tracking-widest text-xs">FETCH DETAILS</Button>
        </div>
      </Card>

      { (foundRoom || foundBoarding) ? (
        <div className="animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="flex justify-center border-b border-gray-100 pb-4 gap-2 mb-8">
            <button onClick={() => setBillMode('lodge')} className={`px-8 py-3 rounded-none text-xs font-black uppercase tracking-widest transition-all border-b-4 ${billMode==='lodge'?'border-[#002060] bg-blue-50 text-[#002060]':'border-transparent bg-white text-gray-400'}`}>Lodge Only</button>
            <button onClick={() => setBillMode('boarding')} className={`px-8 py-3 rounded-none text-xs font-black uppercase tracking-widest transition-all border-b-4 ${billMode==='boarding'?'border-emerald-700 bg-emerald-50 text-emerald-800':'border-transparent bg-white text-gray-400'}`}>Boarding Only</button>
            <button onClick={() => setBillMode('combined')} className={`px-8 py-3 rounded-none text-xs font-black uppercase tracking-widest transition-all border-b-4 ${billMode==='combined'?'border-indigo-700 bg-indigo-50 text-indigo-800':'border-transparent bg-white text-gray-400'}`}>Lodge + Boarding</button>
          </div>

          <div className="flex justify-end gap-3 mb-6 no-print">
             <Button variant="outline" onClick={() => window.print()} className="gap-2 rounded-none border-[#002060] text-[#002060] font-black text-[10px] uppercase h-11 px-6 hover:bg-blue-50 transition-colors"><Printer size={14}/> Print via Browser</Button>
             <Button onClick={handleDownloadPDF} className="gap-2 bg-[#002060] text-white font-black text-[10px] uppercase rounded-none h-11 px-6 hover:bg-blue-900 shadow-lg transition-all"><Download size={14}/> Download Official PDF</Button>
          </div>

          <div id="billing-invoice-area" className="bg-white border-[1px] border-gray-800 p-8 shadow-2xl relative overflow-hidden font-serif text-gray-900 mx-auto w-[210mm] min-h-[297mm] print-area-container">
             {/* EXACT REPRODUCTION OF IMAGE HEADER */}
             <div className="border-b-[1px] border-gray-800 pb-4 mb-4">
                <div className="flex justify-between items-start">
                   <div className="flex items-center gap-4">
                      <div className="w-12 h-12 border border-gray-800 flex items-center justify-center font-black text-xs text-center leading-none">SAIL</div>
                      <div>
                         <h1 className="text-sm font-black tracking-tight leading-none uppercase">STEEL AUTHORITY OF INDIA LIMITED</h1>
                         <h2 className="text-2xl font-black uppercase mt-1">Salem Steel Plant</h2>
                         <p className="text-[10px] font-bold mt-1">SALEM - 636 013.</p>
                      </div>
                   </div>
                   <div className="text-right flex flex-col items-end">
                      <p className="text-xs font-black uppercase tracking-widest">GUEST HOUSE</p>
                      <p className="text-[10px] font-bold uppercase mt-1 italic">Accounts Copy</p>
                      <p className="text-xs font-black mt-2">Date: <span className="border-b border-dotted border-gray-600 px-2">{format(new Date(), "dd.MM.yyyy")}</span></p>
                   </div>
                </div>
                <div className="flex justify-center mt-4">
                   <div className="border-2 border-gray-800 px-8 py-1 font-black text-sm uppercase">GUEST BILL</div>
                </div>
             </div>

             {/* GST and Check-In Grid */}
             <div className="grid grid-cols-2 border-b-[1px] border-gray-800 pb-4 mb-4">
                <div className="space-y-2 border-r-[1px] border-gray-800 pr-4">
                   <p className="text-xs font-bold">GST No : <span className="font-black">33AAACS7062F1ZL</span></p>
                   <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="border border-gray-400 p-2">
                         <p className="text-[8px] font-black uppercase text-gray-500">CHECK IN</p>
                         <p className="font-bold">{safeFormatDate((foundRoom||foundBoarding)?.checkIn, "dd.MM.yyyy")}</p>
                         <p className="text-[10px]">{foundRoom?.checkInTime || '12:00 PM'}</p>
                      </div>
                      <div className="border border-gray-400 p-2">
                         <p className="text-[8px] font-black uppercase text-gray-500">CHECK OUT</p>
                         <p className="font-bold">{safeFormatDate((foundRoom||foundBoarding)?.checkOut, "dd.MM.yyyy")}</p>
                         <p className="text-[10px]">{foundRoom?.checkOutTime || '11:00 AM'}</p>
                      </div>
                   </div>
                </div>
                <div className="pl-4 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                   <div>
                      <p className="text-[9px] font-black text-gray-500">Room No.</p>
                      <p className="font-black border-b border-dotted border-gray-400 text-lg">{foundRoom?.roomNumber || foundBoarding?.roomNumber || 'N/A'}</p>
                   </div>
                   <div>
                      <p className="text-[9px] font-black text-gray-500">Arrival No.</p>
                      <p className="font-black border-b border-dotted border-gray-400">{Math.floor(10000 + Math.random() * 90000)}</p>
                   </div>
                   <div className="col-span-2 flex items-center gap-4 mt-2">
                      <div className="flex items-center gap-4">
                         <div className="flex items-center gap-1">
                            <div className={`w-3 h-3 border border-gray-800 ${foundRoom?.guestHouse==='Stainless House'?'bg-black':''}`}></div> 
                            <span className="font-black text-[10px]">SH</span>
                         </div>
                         <div className="flex items-center gap-1">
                            <div className={`w-3 h-3 border border-gray-800 ${foundRoom?.guestHouse==='Mohan Nagar'?'bg-black':''}`}></div> 
                            <span className="font-black text-[10px]">MNH</span>
                         </div>
                      </div>
                      <p className="text-[10px] font-bold">Category: {foundRoom?.roomType || 'STAFF'}</p>
                   </div>
                </div>
             </div>

             {/* MAIN BILL TABLE - MATCHING IMAGE COLUMNS */}
             <table className="w-full border-collapse border border-gray-800 text-[11px]">
                <thead>
                   <tr className="border-b border-gray-800 text-center uppercase font-black bg-gray-50">
                      <th className="border-r border-gray-800 p-2 w-[12%]">Date</th>
                      <th className="border-r border-gray-800 p-2 w-[15%]">Rent<br/><span className="text-[8px]">Rs. Ps.</span></th>
                      <th className="border-r border-gray-800 p-2 w-[15%]">Breakfast<br/><span className="text-[8px]">Rs. Ps.</span></th>
                      <th className="border-r border-gray-800 p-2 w-[15%]">Lunch<br/><span className="text-[8px]">Rs. Ps.</span></th>
                      <th className="border-r border-gray-800 p-2 w-[15%]">Dinner<br/><span className="text-[8px]">Rs. Ps.</span></th>
                      <th className="border-r border-gray-800 p-2 w-[15%]">Others<br/><span className="text-[8px]">Rs. Ps.</span></th>
                      <th className="p-2 w-[15%]">Total<br/><span className="text-[8px]">Rs. Ps.</span></th>
                   </tr>
                </thead>
                <tbody className="min-h-[400px]">
                   {Array.from({ length: (foundRoom||foundBoarding)?.numberOfDays || 1 }).map((_, idx) => {
                      const date = new Date((foundRoom||foundBoarding)?.checkIn || new Date());
                      date.setDate(date.getDate() + idx);
                      const dailyRent = (billMode !== 'boarding' && foundRoom) ? (Number(foundRoom.totalAmount) / ((foundRoom||foundBoarding)?.numberOfDays || 1)) : 0;
                      const dailyBF   = (billMode !== 'lodge' && foundBoarding) ? getMealPrice('Breakfast') : 0;
                      const dailyLunch= (billMode !== 'lodge' && foundBoarding) ? getMealPrice('Lunch') : 0;
                      const dailyDin  = (billMode !== 'lodge' && foundBoarding) ? getMealPrice('Dinner') : 0;
                      const rowBase   = dailyRent + dailyBF + dailyLunch + dailyDin;
                      const rowTotal  = rowBase * 1.05;

                      return (
                        <tr key={idx} className="border-b border-gray-400 h-10 text-center font-bold">
                           <td className="border-r border-gray-800">{format(date, "dd.MM.yy")}</td>
                           <td className="border-r border-gray-800">{dailyRent > 0 ? dailyRent.toFixed(2) : '-'}</td>
                           <td className="border-r border-gray-800">{dailyBF > 0 ? dailyBF.toFixed(2) : '-'}</td>
                           <td className="border-r border-gray-800">{dailyLunch > 0 ? dailyLunch.toFixed(2) : '-'}</td>
                           <td className="border-r border-gray-800">{dailyDin > 0 ? dailyDin.toFixed(2) : '-'}</td>
                           <td className="border-r border-gray-800">-</td>
                           <td className="font-black">{rowTotal > 0 ? rowTotal.toFixed(2) : '-'}</td>
                        </tr>
                      );
                   })}
                   {Array.from({ length: Math.max(0, 8 - ((foundRoom||foundBoarding)?.numberOfDays || 1)) }).map((_, i) => (
                      <tr key={'f'+i} className="border-b border-gray-400 h-10"><td className="border-r border-gray-800"></td><td className="border-r border-gray-800"></td><td className="border-r border-gray-800"></td><td className="border-r border-gray-800"></td><td className="border-r border-gray-800"></td><td className="border-r border-gray-800"></td><td></td></tr>
                   ))}

                   <tr className="border-t-2 border-gray-800 font-bold bg-gray-50">
                      <td colSpan={6} className="text-right px-4 py-2 border-r border-gray-800">AGGREGATE SUBTOTAL (Rent + Food)</td>
                      <td className="text-center py-2 font-black">₹{subtotal.toFixed(2)}</td>
                   </tr>
                   <tr className="font-bold border-t border-gray-800">
                      <td colSpan={6} className="text-right px-4 py-1 border-r border-gray-800 italic text-[10px]">CGST 2.5%</td>
                      <td className="text-center py-1">{(gst/2).toFixed(2)}</td>
                   </tr>
                   <tr className="font-bold border-t border-gray-800">
                      <td colSpan={6} className="text-right px-4 py-1 border-r border-gray-800 italic text-[10px]">SGST 2.5%</td>
                      <td className="text-center py-1">{(gst/2).toFixed(2)}</td>
                   </tr>
                   <tr className="border-t-2 border-gray-800 bg-gray-100 font-black text-sm">
                      <td colSpan={6} className="text-right px-4 py-3 border-r border-gray-800 uppercase tracking-widest">GRAND TOTAL</td>
                      <td className="text-center py-3 text-lg underline decoration-double">₹{finalTotal.toFixed(2)}</td>
                   </tr>
                </tbody>
             </table>

             {/* FOOTER SECTION - MATCHING IMAGE LAYOUT */}
             <div className="mt-8 space-y-6">
                <div className="border-b border-dotted border-gray-800 pb-1">
                   <p className="text-xs font-bold">Rupees: <span className="font-black italic ml-2">{numberToWords(finalTotal)}</span></p>
                </div>

                <div className="grid grid-cols-[1.5fr_1fr] gap-8 mt-12 items-end">
                   <div className="border-[1px] border-gray-800 p-4 relative">
                      <p className="text-[10px] font-black uppercase absolute -top-3 left-4 bg-white px-2">GUEST NAME & ADDRESS</p>
                      <div className="space-y-1">
                         <p className="text-sm font-black uppercase">Shri/Smt. {(foundRoom||foundBoarding)?.guestName}</p>
                         <p className="text-xs font-bold text-gray-600">Emp ID: {(foundRoom||foundBoarding)?.employeeId}</p>
                         <p className="text-xs text-gray-500 uppercase mt-2 leading-tight">{(foundRoom||foundBoarding)?.guestAddress || 'SALEM STEEL PLANT (SSP)'}</p>
                      </div>
                   </div>
                   <div className="text-center space-y-12">
                      <div className="space-y-1">
                         <div className="w-48 h-[1px] bg-gray-400 mx-auto"></div>
                         <p className="text-[10px] font-black uppercase tracking-tighter">Guest House In-Charge (Signature)</p>
                      </div>
                      <div className="space-y-1">
                         <div className="w-48 h-[1px] bg-gray-400 mx-auto"></div>
                         <p className="text-[10px] font-black uppercase tracking-tighter">Guest (Signature)</p>
                      </div>
                   </div>
                </div>

                <div className="flex justify-between items-center text-[9px] font-bold text-gray-400 pt-8 uppercase italic border-t border-gray-100">
                   <p>E.& O.E.</p>
                   <p>System Generated Bill - {format(new Date(), "PPpp")}</p>
                   <p>Invoice ID: {searchId.toUpperCase()}</p>
                </div>
             </div>
          </div>
        </div>
      ) : (
        <EmptyState icon={<CreditCard className="h-10 w-10 text-gray-200"/>} title="SAIL Billing Portal" message="Enter a valid Requisition ID (e.g., MHN0018) to generate legacy-style itemized invoices." />
      )}

      <style jsx global>{`
        @media print {
          body > :not(.print-area-container) { display: none !important; }
          .no-print, .no-print * { display: none !important; }
          .print-area-container { 
            display: block !important;
            visibility: visible !important;
            position: absolute !important; 
            left: 0 !important; 
            top: 0 !important; 
            width: 100% !important; 
            margin: 0 !important; 
            padding: 0 !important; 
            border: none !important;
            box-shadow: none !important;
          }
          .print-area-container * { visibility: visible !important; }
          @page { size: A4; margin: 10mm; }
        }
      `}</style>
    </div>
  )
}


export function AdminDashboard({ onLogout, onBack, onStartNewBooking, onStartNewBoarding, onViewForm, unlockedRoomIds, onSetUnlockedRoomIds }: AdminDashboardProps) {
  const [allBookings, setAllBookings] = useState<any[]>([])
  const auditRef = useRef<HTMLDivElement>(null)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [bookingTypeFilter, setBookingTypeFilter] = useState("all")
  const [bookingStartDate, setBookingStartDate] = useState("")
  const [bookingEndDate, setBookingEndDate] = useState("")
  const [activeTab, setActiveTab] = useState<'dashboard'|'new-booking'|'hod-login'|'sec2-login'|'bookings'|'room-availability'|'new-boarding'|'boarding-history'|'revenue'|'boarding-revenue'|'gst-report'|'billing'>('dashboard')
  const [dashboardFromMonth, setDashboardFromMonth] = useState(format(new Date(), "yyyy-MM"))
  const [dashboardToMonth, setDashboardToMonth] = useState(format(new Date(), "yyyy-MM"))
  const [boardingBookings, setBoardingBookings] = useState<any[]>([])
  const [availCheckIn, setAvailCheckIn] = useState("")
  const [availCheckOut, setAvailCheckOut] = useState("")
  const [availableRoomsData, setAvailableRoomsData] = useState<any>(null)
  const [checkingAvailability, setCheckingAvailability] = useState(false)

  // Auth for Approval Login
  const [isUnlocked, setIsUnlocked] = useState(false)
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [authError, setAuthError] = useState(false)

  const currentDate = new Date()
  const [revStartDate, setRevStartDate] = useState(format(new Date(currentDate.getFullYear(), currentDate.getMonth(), 1), "yyyy-MM-dd"))
  const [revEndDate, setRevEndDate] = useState(format(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0), "yyyy-MM-dd"))

  useEffect(() => { fetchBookings(); fetchBoardingBookings() }, [])

  const fetchBookings = async () => {
    setLoading(true)
    const r = await getGMBookingsAction()
    if (r.success) setAllBookings((r.data as any[]) || [])
    setLoading(false)
  }

  const fetchBoardingBookings = async () => {
    const r = await getBoardingBookingsAction()
    if (r.success) setBoardingBookings((r.data as any[]) || [])
  }

  const filteredAllBookings = allBookings.filter(b => {
    if (!dashboardFromMonth || !dashboardToMonth) return true;
    const bd = b.createdAt ? new Date(b.createdAt) : (b.checkIn ? new Date(b.checkIn) : null);
    if (!bd) return false;
    const month = format(bd, "yyyy-MM");
    return month >= dashboardFromMonth && month <= dashboardToMonth;
  });

  const filteredBoardingBookings = boardingBookings.filter(b => {
    if (!dashboardFromMonth || !dashboardToMonth) return true;
    const bd = b.bookedAt ? new Date(b.bookedAt) : (b.createdAt ? new Date(b.createdAt) : null);
    if (!bd) return false;
    const month = format(bd, "yyyy-MM");
    return month >= dashboardFromMonth && month <= dashboardToMonth;
  });

  // Real-time Analytics Calculations
  // Room Revenue: Total Inclusive of GST
  const roomRevenueTotal = filteredAllBookings.filter(b => b.status === 'confirmed').reduce((s, b) => s + (Number(b.totalAmount)||0)*1.05, 0)
  // Boarding GST: Just the tax portion
  const boardingGstTotal = filteredBoardingBookings.reduce((s, b) => s + (Number(b.gstTotal)||0), 0)
  // Boarding Total Revenue
  const boardingRevenueTotal = filteredBoardingBookings.reduce((s, b) => s + (Number(b.totalAmount || b.total_amount)||0), 0)

  const totalRoomsCount = 45
  const now = new Date();
  const todayStr = format(now, "yyyy-MM-dd");

  // Count individual rooms occupied TODAY
  const currentlyOccupiedRooms = allBookings.filter(b => {
    if (b.status !== 'confirmed') return false;
    const ci = b.checkIn ? format(new Date(b.checkIn), "yyyy-MM-dd") : "";
    const co = b.checkOut ? format(new Date(b.checkOut), "yyyy-MM-dd") : "";
    return todayStr >= ci && todayStr < co; // Guest is here from Check-in date until (but not including) Check-out date
  }).reduce((acc, b) => {
    const rooms = (b.roomNumber || '').split(',').map(s=>s.trim()).filter(Boolean);
    return acc + rooms.length;
  }, 0);

  const availableRooms = totalRoomsCount - currentlyOccupiedRooms;
  const monthBookingsCount = filteredAllBookings.filter(b => b.status === 'confirmed').length;
  const foodCateringCount = filteredBoardingBookings.length;

  const [editingBooking, setEditingBooking] = useState<any>(null);
  const [modifying, setModifying] = useState(false);

  const handleModifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBooking) return;
    setModifying(true);
    const { modifyBookingAction } = await import('@/app/actions/booking-actions');
    const res = await modifyBookingAction(editingBooking.id, {
      checkIn: editingBooking.checkIn,
      checkOut: editingBooking.checkOut,
      adults: editingBooking.adults,
      children: editingBooking.children,
      singleOccupancy: editingBooking.singleOccupancy,
      doubleOccupancy: editingBooking.doubleOccupancy
    });
    if (res.success) {
      alert("Modified Successfully!");
      setEditingBooking(null);
      fetchBookings();
    } else {
      alert(res.error || "Modification failed");
    }
    setModifying(false);
  };

  const handleStatusChange = async (id: number, newStatus: string) => {
    const { approveBookingAction, rejectBookingAction } = await import('@/app/actions/booking-actions');
    if (newStatus === 'confirmed') {
      await approveBookingAction(id, activeTab === 'hod-login' ? 'HOD' : 'SEC2', 'Authorized');
    } else if (newStatus === 'cancelled') {
      const reason = window.prompt("PLEASE ENTER REASON FOR REJECTION:");
      if (reason === null) return;
      await rejectBookingAction(id, reason || "Administrative Decision");
    }
    fetchBookings();
  };

  const filterList = (list: any[]) => list.filter(b => {
    const ms = (b.guestName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
               (b.employeeId || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
               (b.id || '').toString().includes(searchTerm)
    const mt = bookingTypeFilter === "all" || b.bookingType === bookingTypeFilter
    let md = true
    if (bookingStartDate || bookingEndDate) {
      const bd = b.createdAt ? new Date(b.createdAt).getTime() : 0
      const sd = bookingStartDate ? new Date(bookingStartDate).getTime() : 0
      const ed = bookingEndDate ? new Date(bookingEndDate).getTime() + 86400000 : Infinity
      md = bd >= sd && bd <= ed
    }
    return ms && mt && md
  })

  const handleDeleteBooking = async (id: number) => {
    if (!confirm("Delete this booking record? This cannot be undone.")) return
    const r = await deleteBookingAction(id)
    if (r.success) setAllBookings(prev => prev.filter(b => b.id !== id))
    else alert(r.error || "Delete failed.")
  }

  const handleAuth = () => {
    if (username === "admin" && password === "pass123") { 
      setIsUnlocked(true); 
      setAuthError(false) 
    } 
    else { 
      setAuthError(true); 
      setPassword("") 
    }
  }

  const pendingBookings  = filterList(allBookings.filter(b => b.status === 'pending'))
  const approvedBookings = filterList(allBookings.filter(b => b.status === 'confirmed'))

  const COLORS = ['#3b82f6','#10b981','#f59e0b','#8b5cf6']
  const STATUS_COLORS: Record<string,string> = { Approved:'#10b981', Rejected:'#ef4444', Pending:'#f59e0b' }
  const TYPE_COLORS:   Record<string,string> = { Personal:'#3b82f6', Official:'#10b981', Company:'#f59e0b' }

  const bookingTypeData = [
    { name:'Personal', value: filteredAllBookings.filter(b=>b.bookingType==='personal').length },
    { name:'Official', value: filteredAllBookings.filter(b=>b.bookingType==='official').length },
    { name:'Company',  value: filteredAllBookings.filter(b=>b.bookingType==='company').length },
  ].filter(d=>d.value>0)

  const guestHouseChartData = Object.entries(
    filteredAllBookings.reduce((acc,b)=>{ const g=b.guestHouse||'N/A'; acc[g]=(acc[g]||0)+1; return acc },{} as Record<string,number>)
  ).map(([name,value])=>({name,value}))

  const approvalData = [
    { name:'Approved', value: filteredAllBookings.filter(b=>b.status==='confirmed').length },
    { name:'Rejected', value: filteredAllBookings.filter(b=>b.status==='cancelled').length },
    { name:'Pending',  value: filteredAllBookings.filter(b=>b.status==='pending').length },
  ].filter(d=>d.value>0)

  const timelineData = Object.entries(
    [...filteredAllBookings].filter(b=>b.createdAt)
      .sort((a,b)=>new Date(a.createdAt).getTime()-new Date(b.createdAt).getTime())
      .reduce((acc,b)=>{ const d=format(new Date(b.createdAt),"MMM dd"); acc[d]=(acc[d]||0)+1; return acc },{} as Record<string,number>)
  ).map(([date,count])=>({date,count})).slice(-7)

  const downloadPDF = async () => {
    if (!auditRef.current) return
    const { jsPDF } = await import('jspdf')
    const { toPng } = await import('html-to-image')
    const dataUrl = await toPng(auditRef.current, { backgroundColor: '#f4f7fe', pixelRatio: 2 })
    const pdf = new jsPDF('p', 'mm', 'a4')
    const imgProps = pdf.getImageProperties(dataUrl)
    const pdfWidth = pdf.internal.pageSize.getWidth()
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width
    pdf.addImage(dataUrl, 'PNG', 0, 0, pdfWidth, pdfHeight)
    pdf.save(`SAIL_Audit_${format(new Date(), "yyyy-MM-dd")}.pdf`)
  }

  const downloadCSV = () => {
    const headers = ["ID","Guest Name","Employee ID","Booking Type","Guest House","Check-in","Status","Amount"]
    const rows = filterList(allBookings).map(b=>[b.id,`"${b.guestName||""}"`,b.employeeId||"",b.bookingType||"",b.guestHouse||"",b.checkIn?format(new Date(b.checkIn),"yyyy-MM-dd"):"",b.status||"",b.totalAmount||0])
    const csv = "data:text/csv;charset=utf-8,"+headers.join(",")+"\n"+rows.map(r=>r.join(",")).join("\n")
    const l = document.createElement("a"); l.href=encodeURI(csv); l.download=`admin_bookings_${format(new Date(),"MMM_yyyy")}.csv`; document.body.appendChild(l); l.click(); document.body.removeChild(l)
  }

  const navItems = [
    { key:'dashboard',        icon:<LayoutDashboard size={18}/>,  label:'Dashboard' },
    { key:'new-booking',      icon:<FileText size={18}/>,         label:'New Booking' },
    { key:'hod-login',        icon:<Lock size={18}/>,             label:'HOD Login' },
    { key:'sec2-login',       icon:<Lock size={18}/>,             label:'SEC2 Login' },
    { key:'room-availability', icon:<Search size={18}/>,           label:'Room Availability' },
    { key:'bookings',         icon:<Clock size={18}/>,            label:'Booking History' },
    { key:'new-boarding',     icon:<UtensilsCrossed size={18}/>,  label:'New Boarding' },
    { key:'boarding-history', icon:<History size={18}/>,          label:'Boarding History' },
    { key:'billing',          icon:<Printer size={18}/>,          label:'Billing & Print' },
    { key:'revenue',          icon:<IndianRupee size={18}/>,      label:'Revenue Report' },
    { key:'boarding-revenue', icon:<UtensilsCrossed size={18}/>,  label:'Boarding Revenue' },
    { key:'gst-report',       icon:<FileText size={18}/>,         label:'GST Report' },
  ]

  const tabTitle: Record<string,string> = {
    dashboard:'Dashboard Overview', 'new-booking':'New Room Booking',
    'hod-login':'Authorized Approval Control', 
    'sec2-login':'Second Identity Authorization',
    bookings:'Room Booking History', 
    'room-availability': 'Real-time Room Availability Check',
    'new-boarding':'Create Boarding Intake', 'boarding-history':'Boarding Stay Records',
    billing: 'Billing & Invoice Generation',
    revenue:'Revenue Summary - Rooms', 'boarding-revenue':'Revenue Summary - Boarding', 
    'gst-report':'Consolidated GST Report'
  }

  return (
    <div className="min-h-screen bg-[#f4f7fe] flex text-gray-800 font-sans">
      <aside className="w-64 bg-[#002060] hidden lg:flex flex-col shadow-2xl z-20 shrink-0 no-print border-r border-[#ffffff10]">
        <div className="h-20 flex items-center px-6 border-b border-[#ffffff10] bg-[#001848]">
          <div className="bg-white p-1.5 rounded-sm">
            <Image src="/sail-logo.png" alt="SAIL Logo" width={28} height={28} className="object-contain"/>
          </div>
          <h1 className="ml-3 text-lg font-black text-white uppercase tracking-tighter leading-none">SAIL<br/><span className="text-[10px] text-blue-300 tracking-[0.2em]">ADMIN</span></h1>
        </div>
        
        <div className="flex-1 overflow-y-auto px-3 py-6 custom-scrollbar">
          <p className="px-4 text-[10px] font-black text-blue-300/50 uppercase tracking-[0.2em] mb-4">Core Modules</p>
          <nav className="space-y-1.5">
            {navItems.map(({key,icon,label})=>{
              const isActive = activeTab === key;
              return (
                <button 
                  key={key} 
                  onClick={()=>{setActiveTab(key as any); if(key!=='hod-login') setIsUnlocked(false)}}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-sm text-[11px] font-black uppercase tracking-widest transition-all duration-300 group ${
                    isActive 
                    ? 'bg-white text-[#002060] shadow-[0_8px_20px_rgba(0,0,0,0.2)] translate-x-1' 
                    : 'text-blue-100/70 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span className={`${isActive ? 'text-[#002060]' : 'text-blue-300/60 group-hover:text-blue-200'} transition-colors`}>{icon}</span>
                  {label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-[#ffffff10] bg-[#001848]/80 backdrop-blur-sm">
          <button onClick={onBack} className="w-full flex items-center gap-3 px-4 py-3 text-blue-200/60 hover:bg-white/5 hover:text-white transition-all duration-200 mb-2 text-[11px] font-black uppercase tracking-widest h-12">
            <Eye className="rotate-180" size={18}/> Back to Site
          </button>
          <button onClick={onLogout} className="w-full flex items-center gap-3 px-4 py-3 text-rose-400 hover:bg-rose-500 hover:text-white transition-all duration-200 text-[11px] font-black uppercase tracking-widest h-12 rounded-sm group">
            <LogOut size={18} className="group-hover:scale-110 transition-transform"/> Sign Out
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col h-screen overflow-hidden print:h-auto print:overflow-visible relative">
        <header className="bg-white sticky top-0 z-10 px-8 py-0 h-16 flex items-center justify-between shadow-sm print:hidden no-print">
          <h2 className="text-xl font-bold text-[#002060] tracking-tight">{tabTitle[activeTab]}</h2>
          <div className="flex items-center gap-4 sm:gap-6">
            {activeTab!=='revenue' && activeTab!=='new-booking' && activeTab!=='new-boarding' && activeTab!=='billing' && (
              <Button onClick={downloadCSV} className="gap-2 bg-[#002060] hover:bg-blue-800 text-white rounded-none h-9 px-4 no-print text-xs font-bold">
                <Download size={14}/><span>Export CSV</span>
              </Button>
            )}
            <div className="flex items-center gap-3 pl-6 border-l border-gray-100 h-8">
              <div className="text-right flex flex-col justify-center">
                <p className="font-bold text-gray-800 text-xs leading-none uppercase tracking-widest text-[#002060]">ADMIN</p>
                <p className="text-[#002060] text-[10px] font-bold mt-1 opacity-60">HQ PANEL</p>
              </div>
              <div className="w-9 h-9 rounded-none bg-blue-50 flex items-center justify-center text-[#002060] font-black text-xs ring-1 ring-blue-100">AD</div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8 print:p-0 print:overflow-visible print:h-auto custom-scrollbar">

          {activeTab === 'new-booking' ? (
            <div className="max-w-xl mx-auto mt-16 flex flex-col items-center text-center">
              <div className="w-20 h-20 bg-blue-50 rounded-none flex items-center justify-center mb-6 ring-4 ring-[#002060]/5">
                <FileText size={36} className="text-[#002060]"/>
              </div>
              <h2 className="text-2xl font-black text-[#002060] mb-3">Room Reservation</h2>
              <p className="text-gray-500 mb-8 max-w-sm leading-relaxed text-sm font-medium">
                Create a formal guest house reservation. You'll be guided through guest selection, room allocation, and requisition entry.
              </p>
              <Button onClick={onStartNewBooking} className="bg-[#002060] hover:bg-[#003090] text-white px-12 py-7 text-sm font-black rounded-none shadow-xl hover:shadow-2xl transition-all duration-300 uppercase tracking-widest">
                START ROOM BOOKING
              </Button>
            </div>

          ) : activeTab === 'new-boarding' ? (
            <div className="max-w-xl mx-auto mt-16 flex flex-col items-center text-center">
              <div className="w-20 h-20 bg-emerald-50 rounded-none flex items-center justify-center mb-6 ring-4 ring-emerald-600/5">
                <UtensilsCrossed size={36} className="text-emerald-700"/>
              </div>
              <h2 className="text-2xl font-black text-emerald-900 mb-3">Catering Intake</h2>
              <p className="text-gray-500 mb-8 max-w-sm leading-relaxed text-sm font-medium">
                Register a new boarding or meal requirement. Enter guest details and select meal plans to generate a catering entry.
              </p>
              <Button onClick={onStartNewBoarding} className="bg-emerald-700 hover:bg-emerald-800 text-white px-12 py-7 text-sm font-black rounded-none shadow-xl hover:shadow-2xl transition-all duration-300 uppercase tracking-widest">
                START BOARDING ENTRY
              </Button>
            </div>

          ) : loading ? (
            <div className="flex flex-col items-center justify-center h-full min-h-[300px]">
              <div className="w-10 h-10 border-[3px] border-[#002060] border-t-transparent rounded-none animate-spin mb-4"/>
              <p className="text-gray-400 font-bold text-xs uppercase tracking-widest">Compiling Database...</p>
            </div>

          ) : activeTab === 'dashboard' ? (
            <div className="space-y-6 max-w-7xl mx-auto pb-10 active-tab-view">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-2 bg-white p-6 border border-blue-50 shadow-sm">
                <div>
                  <h3 className="text-sm font-black text-[#002060] uppercase tracking-[0.2em]">Data Analytics Filter</h3>
                  <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">Select month to view periodic performance insights</p>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">From:</span>
                    <div className="relative">
                      <History className="absolute left-3 top-1/2 -translate-y-1/2 text-[#002060] h-4 w-4" />
                      <input 
                        type="month" 
                        className="pl-10 pr-4 py-2 border-2 border-[#002060]/10 focus:border-[#002060] rounded-none outline-none text-xs font-black uppercase tracking-widest transition-all"
                        value={dashboardFromMonth}
                        onChange={e => setDashboardFromMonth(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">To:</span>
                    <div className="relative">
                      <History className="absolute left-3 top-1/2 -translate-y-1/2 text-[#002060] h-4 w-4" />
                      <input 
                        type="month" 
                        className="pl-10 pr-4 py-2 border-2 border-[#002060]/10 focus:border-[#002060] rounded-none outline-none text-xs font-black uppercase tracking-widest transition-all focus:ring-0 active:ring-0"
                        value={dashboardToMonth}
                        onChange={e => setDashboardToMonth(e.target.value)}
                      />
                    </div>
                  </div>
                  <Button variant="outline" className="rounded-none border-gray-200 text-gray-400 hover:text-[#002060] text-[10px] font-black uppercase h-9" onClick={() => {
                    const now = format(new Date(), "yyyy-MM");
                    setDashboardFromMonth(now);
                    setDashboardToMonth(now);
                  }}>
                    Reset
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="rounded-none bg-white border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative overflow-hidden group hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all">
                  <div className="p-6 flex items-center gap-4 relative z-10">
                    <div className="w-14 h-14 bg-blue-50 rounded-none flex items-center justify-center text-blue-600 shrink-0 shadow-inner group-hover:scale-110 transition-transform duration-300"><LayoutDashboard size={26}/></div>
                    <div>
                      <p className="text-gray-400 font-black text-[10px] mb-1 uppercase tracking-[0.15em]">Available Rooms</p>
                      <p className="text-4xl font-black text-[#002060] tracking-tighter">{availableRooms}</p>
                      <p className="text-[9px] text-[#002060]/40 font-black mt-1 uppercase">Operational: {totalRoomsCount}</p>
                    </div>
                  </div>
                  <div className="absolute top-0 right-0 w-1.5 h-full bg-[#002060]" />
                </Card>

                <Card className="rounded-none bg-white border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative overflow-hidden group hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all">
                  <div className="p-6 flex items-center gap-4 relative z-10">
                    <div className="w-14 h-14 bg-emerald-50 rounded-none flex items-center justify-center text-emerald-600 shrink-0 shadow-inner group-hover:scale-110 transition-transform duration-300"><CheckCircle size={26}/></div>
                    <div>
                      <p className="text-gray-400 font-black text-[10px] mb-1 uppercase tracking-[0.15em]">Current Occupancy</p>
                      <p className="text-4xl font-black text-emerald-900 tracking-tighter">{currentlyOccupiedRooms}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                        <span className="text-[9px] text-emerald-600 font-black uppercase tracking-widest">Live Status</span>
                      </div>
                    </div>
                  </div>
                  <div className="absolute top-0 right-0 w-1.5 h-full bg-emerald-500" />
                </Card>

                <Card className="rounded-none bg-[#002060] text-white shadow-[0_20px_40px_rgba(0,32,96,0.15)] relative overflow-hidden group">
                  <div className="p-6 flex items-center gap-4 relative z-10">
                    <div className="w-14 h-14 bg-white/10 rounded-none flex items-center justify-center shrink-0 border border-white/5 backdrop-blur-sm group-hover:bg-white/20 transition-all duration-300"><History size={26}/></div>
                    <div>
                      <p className="text-blue-100/60 font-black text-[10px] mb-1 uppercase tracking-[0.15em]">Month Bookings</p>
                      <p className="text-4xl font-black tracking-tighter">{monthBookingsCount}</p>
                      <p className="text-[9px] text-white/40 font-black mt-1 uppercase">Period: {format(new Date(dashboardFromMonth + "-01"), "MMM yy")} - {format(new Date(dashboardToMonth + "-01"), "MMM yy")}</p>
                    </div>
                  </div>
                  <div className="absolute -right-8 -bottom-8 w-24 h-24 bg-white/5 rounded-full blur-2xl group-hover:scale-150 transition-all duration-700" />
                </Card>

                <Card className="rounded-none bg-white border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative overflow-hidden group hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all">
                  <div className="p-6 flex items-center gap-4 relative z-10">
                    <div className="w-14 h-14 bg-purple-50 rounded-none flex items-center justify-center text-purple-600 shrink-0 shadow-inner group-hover:scale-110 transition-transform duration-300"><UtensilsCrossed size={26}/></div>
                    <div>
                      <p className="text-gray-400 font-black text-[10px] mb-1 uppercase tracking-[0.15em]">Food Catering</p>
                      <p className="text-4xl font-black text-purple-900 tracking-tighter">{foodCateringCount}</p>
                      <p className="text-[9px] text-purple-600/40 font-black mt-1 uppercase">Meals Tracked</p>
                    </div>
                  </div>
                  <div className="absolute top-0 right-0 w-1.5 h-full bg-purple-600" />
                </Card>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <Card className="bg-gradient-to-br from-[#002060] to-[#001040] text-white shadow-2xl border-0 overflow-hidden relative rounded-none p-1">
                   <div className="bg-white/5 p-8 flex items-center justify-between relative z-10 h-full border border-white/5">
                    <div>
                      <p className="text-blue-200/60 font-black text-[10px] mb-2 uppercase tracking-[0.2em]">Room Revenue (Total Incl. 5% GST)</p>
                      <div className="flex items-baseline gap-1">
                        <span className="text-lg font-bold text-blue-200">₹</span>
                        <p className="text-5xl font-black tracking-tight">{roomRevenueTotal.toLocaleString('en-IN', { minimumFractionDigits: 0 })}<span className="text-xl opacity-40">.{Math.round((roomRevenueTotal % 1) * 100).toString().padStart(2, '0')}</span></p>
                      </div>
                      <p className="text-[9px] text-blue-300/40 font-bold mt-4 uppercase tracking-[0.1em]">Total collection from room stays</p>
                    </div>
                    <div className="w-20 h-20 bg-white/5 rounded-none flex items-center justify-center backdrop-blur-xl border border-white/10 shadow-2xl transition-all duration-500"><IndianRupee size={40}/></div>
                  </div>
                  <div className="absolute -left-20 -top-20 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl" />
                </Card>

                <Card className="bg-gradient-to-br from-[#059669] to-[#047857] text-white shadow-2xl border-0 overflow-hidden relative rounded-none p-1">
                   <div className="bg-white/5 p-8 flex items-center justify-between relative z-10 h-full border border-white/5">
                    <div>
                      <p className="text-emerald-100/60 font-black text-[10px] mb-2 uppercase tracking-[0.2em]">Boarding GST (5%)</p>
                      <div className="flex items-baseline gap-1">
                        <span className="text-lg font-bold text-emerald-200">₹</span>
                        <p className="text-5xl font-black tracking-tight">{boardingGstTotal.toLocaleString('en-IN', { minimumFractionDigits: 0 })}<span className="text-xl opacity-40">.{Math.round((boardingGstTotal % 1) * 100).toString().padStart(2, '0')}</span></p>
                      </div>
                      <p className="text-[9px] text-emerald-200/40 font-bold mt-4 uppercase tracking-[0.1em]">Consolidated monthly catering tax</p>
                    </div>
                    <div className="w-20 h-20 bg-white/5 rounded-none flex items-center justify-center backdrop-blur-xl border border-white/10 shadow-2xl transition-all duration-500"><UtensilsCrossed size={40}/></div>
                  </div>
                  <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
                </Card>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                <Card className="rounded-none bg-white border-0 shadow-sm"><CardHeader className="pb-2 text-center items-center py-4 border-b border-gray-50"><CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-[#002060]">Booking Types Distribution</CardTitle></CardHeader><CardContent className="h-64 pt-4"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={bookingTypeData} cx="50%" cy="50%" innerRadius={70} outerRadius={90} paddingAngle={2} dataKey="value" stroke="none">{bookingTypeData.map((e,i)=><Cell key={i} fill={TYPE_COLORS[e.name]||COLORS[i%COLORS.length]}/>)}</Pie><RechartsTooltip contentStyle={{borderRadius:'0px',border:'none',fontSize:'12px',fontWeight:'900',background:'#002060',color:'#fff'}}/><Legend iconType="circle" verticalAlign="bottom" wrapperStyle={{fontSize:'10px',paddingTop:'15px',fontWeight:'900',textTransform:'uppercase',letterSpacing:'1px'}}/></PieChart></ResponsiveContainer></CardContent></Card>
                <Card className="rounded-none bg-white border-0 shadow-sm"><CardHeader className="pb-2 items-center py-4 border-b border-gray-50"><CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-[#002060]">Location Specific Analytics</CardTitle></CardHeader><CardContent className="h-64 pt-6"><ResponsiveContainer width="100%" height="100%"><BarChart data={guestHouseChartData} margin={{top:0,right:10,left:-20,bottom:0}}><CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#f1f5f9"/><XAxis dataKey="name" tick={{fontSize:9,fill:'#64748b',fontWeight:'900'}} axisLine={false} tickLine={false}/><YAxis allowDecimals={false} tick={{fontSize:9,fill:'#64748b'}} axisLine={false} tickLine={false}/><RechartsTooltip cursor={{fill:'#f8fafc'}} contentStyle={{borderRadius:'0px',border:'none',fontSize:'12px',fontWeight:'900',background:'#002060',color:'#fff'}}/><Bar dataKey="value" radius={[0,0,0,0]} barSize={32}>{guestHouseChartData.map((_,i)=><Cell key={i} fill="#002060"/>)}</Bar></BarChart></ResponsiveContainer></CardContent></Card>
                <Card className="rounded-none bg-white border-0 shadow-sm"><CardHeader className="pb-2 items-center py-4 border-b border-gray-50"><CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-[#002060]">Requisition Approval Ratio</CardTitle></CardHeader><CardContent className="h-64 pt-4"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={approvalData} cx="50%" cy="50%" innerRadius={70} outerRadius={90} paddingAngle={2} dataKey="value" stroke="none">{approvalData.map((e,i)=><Cell key={i} fill={STATUS_COLORS[e.name]||COLORS[i]}/>)}</Pie><RechartsTooltip contentStyle={{borderRadius:'0px',border:'none',fontSize:'12px',fontWeight:'900',background:'#002060',color:'#fff'}}/><Legend iconType="circle" verticalAlign="bottom" wrapperStyle={{fontSize:'10px',paddingTop:'15px',fontWeight:'900',textTransform:'uppercase',letterSpacing:'1px'}}/></PieChart></ResponsiveContainer></CardContent></Card>
                <Card className="rounded-none bg-white border-0 shadow-sm lg:col-span-2 xl:col-span-3 overflow-hidden">
                  <CardHeader className="py-4 font-bold flex flex-row items-center justify-between border-b border-gray-50 bg-gray-50/30"><CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-[#002060]">Activity Timeline Analysis</CardTitle></CardHeader>
                  <CardContent className="h-72 pt-8 pb-4"><ResponsiveContainer width="100%" height="100%"><LineChart data={timelineData} margin={{top:5,right:40,left:0,bottom:5}}><CartesianGrid strokeDasharray="5 5" vertical={false} stroke="#e2e8f0"/><XAxis dataKey="date" tick={{fontSize:9,fill:'#64748b',fontWeight:'900'}} axisLine={false} tickLine={false}/><YAxis allowDecimals={false} tick={{fontSize:9,fill:'#64748b'}} axisLine={false} tickLine={false}/><RechartsTooltip contentStyle={{borderRadius:'0px',border:'none',fontSize:'12px',fontWeight:'900',background:'#002060',color:'#fff'}}/><Line type="stepAfter" dataKey="count" stroke="#002060" strokeWidth={4} dot={{r:5,fill:'#002060',strokeWidth:3,stroke:'#fff'}} activeDot={{r:8,fill:'#002060',strokeWidth:3,stroke:'#fff'}} name="Daily Bookings"/></LineChart></ResponsiveContainer></CardContent>
                </Card>
              </div>
            </div>

          ) : (activeTab === 'hod-login' || activeTab === 'sec2-login') ? (
             !isUnlocked ? (
               <div className="flex flex-col items-center justify-center py-20 animate-in fade-in duration-500">
                  <div className="w-20 h-20 bg-blue-50 flex items-center justify-center text-[#002060] rounded-none mb-6">
                    <Lock size={40}/>
                  </div>
                  <h2 className="text-2xl font-black text-[#002060] mb-2 uppercase tracking-tighter">ACCESS RESTRICTED</h2>
                  <p className="text-gray-400 text-sm mb-8 font-bold">Authorized Personnel Only. Please enter your Approval PIN.</p>
                  
                  <div className="w-full max-w-sm space-y-4">
                    <div className="flex flex-col gap-3">
                      <input 
                        type="text" 
                        placeholder="USERNAME" 
                        className={`w-full text-center py-4 bg-white border-2 text-sm font-black tracking-widest focus:outline-none transition-all ${authError?'border-red-500 bg-red-50':'border-slate-100 focus:border-[#002060]'}`}
                        value={username}
                        onChange={e => { setUsername(e.target.value); setAuthError(false); }}
                      />
                      <input 
                        type="password" 
                        placeholder="APPROVE PIN" 
                        className={`w-full text-center py-4 bg-white border-2 text-sm font-black tracking-widest focus:outline-none transition-all ${authError?'border-red-500 bg-red-50':'border-slate-100 focus:border-[#002060]'}`}
                        value={password}
                        onChange={e => { setPassword(e.target.value); setAuthError(false); }}
                        onKeyDown={e => e.key === 'Enter' && handleAuth()}
                      />
                      {authError && <p className="text-red-500 text-[10px] font-black uppercase mt-1 text-center">Incorrect Credentials. Access Denied.</p>}
                    </div>
                    <Button 
                      onClick={() => {
                        const isHOD = username === 'HOD' && password === '1234';
                        const isSecondID = username === 'SEC2' && password === '5678';
                        
                        if (isHOD || isSecondID) {
                          // Initialize unlocked rooms from storage or defaults if needed
                          setIsUnlocked(true);
                        } else {
                          setAuthError(true);
                        }
                      }}
                      className="w-full bg-[#002060] hover:bg-blue-800 text-white rounded-none py-6 font-black uppercase tracking-widest text-xs h-[56px] shadow-xl"
                    >
                      UNLOCK PANEL
                    </Button>
                  </div>
               </div>
             ) : (
                 <div className="max-w-7xl mx-auto pb-10 active-tab-view space-y-8" ref={auditRef}>
                    {/* HOD / SEC2 FILTER HEADER */}
                    <Card className="rounded-none bg-white border border-blue-100 p-6 shadow-sm no-print">
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div>
                           <h2 className="text-xl font-black text-[#002060] uppercase tracking-tighter flex items-center gap-2">
                             Booking Filters
                           </h2>
                           <p className="text-[10px] text-gray-400 font-bold uppercase mt-1 tracking-widest">Review, approve and reject incoming requisitions.</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-4">
                           <div className="flex flex-col gap-1">
                              <select className="px-3 py-1.5 border border-gray-100 text-xs font-bold outline-none focus:border-[#002060] bg-white">
                                <option>All Booking Types</option>
                                <option>Official</option>
                                <option>Personal</option>
                                <option>Company Guest</option>
                              </select>
                           </div>
                           <div className="relative">
                              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-3 w-3"/>
                              <input type="text" placeholder="Search name or ID..." className="pl-9 pr-4 py-1.5 border border-gray-100 text-xs font-bold outline-none focus:border-[#002060] w-48"/>
                           </div>
                           <div className="flex items-center gap-2">
                              <input type="date" value={bookingStartDate} onChange={e=>setBookingStartDate(e.target.value)} className="px-3 py-1.5 border border-gray-100 text-xs font-bold outline-none focus:border-[#002060]"/>
                              <span className="text-gray-400 text-xs">to</span>
                              <input type="date" value={bookingEndDate} onChange={e=>setBookingEndDate(e.target.value)} className="px-3 py-1.5 border border-gray-100 text-xs font-bold outline-none focus:border-[#002060]"/>
                           </div>
                           <Button onClick={downloadPDF} className="bg-[#002060] text-white h-10 px-6 rounded-none font-bold uppercase text-[10px] flex items-center gap-2 shadow-lg">
                             <Download size={14}/> Export Report
                           </Button>
                        </div>
                      </div>
                    </Card>

                    <Tabs defaultValue="applications">
                      <TabsList className="bg-slate-100/50 p-1 rounded-none w-fit mb-6 border border-slate-100 no-print">
                        <TabsTrigger value="applications" className="px-8 py-2.5 font-black text-[10px] uppercase tracking-widest rounded-none data-[state=active]:bg-[#002060] data-[state=active]:text-white">Review Board</TabsTrigger>
                        <TabsTrigger value="rooms" className="px-8 py-2.5 font-black text-[10px] uppercase tracking-widest rounded-none data-[state=active]:bg-[#002060] data-[state=active]:text-white">ROOMS</TabsTrigger>
                      </TabsList>
                      
                      <TabsContent value="applications" className="mt-0 space-y-6">
                        <AuditBoard 
                          bookings={allBookings} 
                          onView={(b, mode) => {
                            if (mode === 'edit') {
                              setEditingBooking(b);
                            } else {
                              onViewForm(b, 'view');
                            }
                          }} 
                          onStatusChange={handleStatusChange}
                        />
                      </TabsContent>

                      <TabsContent value="rooms" className="mt-0">
                         <GroundFloorView 
                           unlockedRoomIds={Array.isArray(unlockedRoomIds) ? unlockedRoomIds : []} 
                           onToggleRoom={(roomId) => {
                             const ids = Array.isArray(unlockedRoomIds) ? unlockedRoomIds : [];
                             if (ids.includes(roomId)) {
                               onSetUnlockedRoomIds(ids.filter(id => id !== roomId));
                             } else {
                               onSetUnlockedRoomIds([...ids, roomId]);
                             }
                           }}
                           onBulkToggle={(unlock) => {
                             if (unlock) {
                               onSetUnlockedRoomIds([...RESERVED_ROOM_IDS]);
                             } else {
                               onSetUnlockedRoomIds([]);
                             }
                           }}
                         />
                      </TabsContent>
                    </Tabs>
                 </div>
             )

          ) : activeTab === 'room-availability' ? (
            <div className="max-w-7xl mx-auto pb-10 space-y-6">
              <Card className="rounded-none border shadow-sm">
                <CardHeader className="bg-slate-50 border-b border-gray-100 p-6">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div>
                      <CardTitle className="text-lg font-black text-[#002060] uppercase tracking-tighter">Check Availability</CardTitle>
                      <p className="text-xs text-gray-500 font-bold uppercase mt-1">Select dates to view available rooms in both houses</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-4">
                      <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-black text-gray-400 uppercase">Check-in</span>
                        <input type="date" value={availCheckIn} onChange={e=>setAvailCheckIn(e.target.value)} className="px-3 py-2 border border-gray-200 text-xs font-bold outline-none focus:border-[#002060]"/>
                      </div>
                      <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-black text-gray-400 uppercase">Check-out</span>
                        <input type="date" value={availCheckOut} onChange={e=>setAvailCheckOut(e.target.value)} className="px-3 py-2 border border-gray-200 text-xs font-bold outline-none focus:border-[#002060]"/>
                      </div>
                      <Button 
                        disabled={checkingAvailability || !availCheckIn || !availCheckOut} 
                        onClick={async ()=>{
                          setCheckingAvailability(true);
                          const resMN = await getAvailabilityAction(availCheckIn, availCheckOut, "Mohan Nagar");
                          const resSH = await getAvailabilityAction(availCheckIn, availCheckOut, "Stainless House");
                          setAvailableRoomsData({
                            mohanNagar: resMN.success?resMN.bookedRooms:[],
                            stainlessHouse: resSH.success?resSH.bookedRooms:[]
                          });
                          setCheckingAvailability(false);
                        }}
                        className="bg-[#002060] text-white hover:bg-blue-800 rounded-none h-11 px-8 text-xs font-black uppercase tracking-widest mt-auto shadow-md"
                      >
                        {checkingAvailability ? "Checking..." : "Verify Availability"}
                      </Button>
                    </div>
                  </div>
                </CardHeader>
              </Card>

              {availableRoomsData && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                   {/* Mohan Nagar */}
                   <Card className="rounded-none border-0 shadow-xl overflow-hidden">
                      <div className="bg-[#002060] px-6 py-4 flex justify-between items-center text-white">
                        <h3 className="text-xs font-black uppercase tracking-widest">Mohan Nagar House</h3>
                        <Badge variant="outline" className="border-white/20 text-white text-[10px]">6 ROOMS TOTAL</Badge>
                      </div>
                      <CardContent className="p-0">
                        <Table>
                          <TableHeader className="bg-slate-50">
                            <TableRow>
                              <TableHead className="text-[10px] font-black uppercase py-4">Room No</TableHead>
                              <TableHead className="text-[10px] font-black uppercase py-4">Category</TableHead>
                              <TableHead className="text-[10px] font-black uppercase py-4 text-center">Status</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {[
                              ...Object.values(guestHouseData["Mohan Nagar"]["Ground Floor"]).flat(),
                              ...Object.values(guestHouseData["Mohan Nagar"]["First Floor"]).flat()
                            ].filter(room => {
                                // 1. Filter Reserved Rooms
                                if (RESERVED_ROOM_IDS.includes(room.id) && !unlockedRoomIds.includes(room.id)) return false;
                                // 2. Filter Occupied (user asked: "show only the available rooms")
                                const isOccupied = availableRoomsData.mohanNagar.some((rn:any)=>String(rn)===String(room.number));
                                return !isOccupied;
                            })
                            .map((room:any) => (
                              <TableRow key={room.number} className="hover:bg-slate-50 transition-colors">
                                <TableCell className="font-bold text-[#002060] text-xs">Room {room.number}</TableCell>
                                <TableCell className="text-[10px] font-black text-gray-500 uppercase">{room.type}</TableCell>
                                <TableCell className="text-center">
                                  {availableRoomsData.mohanNagar.some((rn:any)=>String(rn)===String(room.number)) ? (
                                    <Badge className="bg-red-50 text-red-600 border border-red-100 rounded-none text-[9px] font-bold">OCCUPIED</Badge>
                                  ) : (
                                    <Badge className="bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-none text-[9px] font-bold">AVAILABLE</Badge>
                                  )}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </CardContent>
                   </Card>

                   {/* Stainless House */}
                   <Card className="rounded-none border-0 shadow-xl overflow-hidden">
                      <div className="bg-emerald-700 px-6 py-4 flex justify-between items-center text-white">
                        <h3 className="text-xs font-black uppercase tracking-widest">Stainless House</h3>
                        <Badge variant="outline" className="border-white/20 text-white text-[10px]">ALL UNITS</Badge>
                      </div>
                      <CardContent className="p-0">
                        <Table>
                          <TableHeader className="bg-slate-50">
                            <TableRow>
                              <TableHead className="text-[10px] font-black uppercase py-4">Room No / Type</TableHead>
                              <TableHead className="text-[10px] font-black uppercase py-4">Floor</TableHead>
                              <TableHead className="text-[10px] font-black uppercase py-4 text-center">Status</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {[
                              ...guestHouseData["Stainless House"].suites,
                              ...guestHouseData["Stainless House"].acRooms
                            ].filter(room => {
                                if (RESERVED_ROOM_IDS.includes(room.id) && !unlockedRoomIds.includes(room.id)) return false;
                                const isOccupied = availableRoomsData.stainlessHouse.some((rn:any)=>String(rn)===String(room.number));
                                return !isOccupied;
                            })
                            .map((room:any) => (
                              <TableRow key={room.number} className="hover:bg-slate-50 transition-colors">
                                <TableCell className="font-bold text-emerald-900 text-xs">{room.number}</TableCell>
                                <TableCell className="text-[10px] font-black text-gray-500 uppercase">{room.type}</TableCell>
                                <TableCell className="text-center">
                                  {availableRoomsData.stainlessHouse.some((rn:any)=>String(rn)===String(room.number)) ? (
                                    <Badge className="bg-red-50 text-red-600 border border-red-100 rounded-none text-[9px] font-bold">OCCUPIED</Badge>
                                  ) : (
                                    <Badge className="bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-none text-[9px] font-bold">AVAILABLE</Badge>
                                  )}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </CardContent>
                   </Card>
                </div>
              )}
            </div>
          ) : activeTab === 'bookings' ? (
            <div className="max-w-7xl mx-auto pb-10">
              <Card className="rounded-none bg-white border shadow-sm p-6 md:p-8">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-6">
                  <div>
                    <h2 className="text-xl font-bold text-gray-800 uppercase tracking-widest">Room Booking Records</h2>
                    <p className="text-gray-500 text-sm mt-1">Audit log for all historical room stays and guest requisitions.</p>
                  </div>
                  <div className="flex flex-col xl:flex-row gap-3 w-full md:w-auto items-start xl:items-center">
                    <div className="flex items-center gap-2">
                       <Search className="text-gray-400 h-4 w-4"/>
                       <input type="text" placeholder="Search records..." className="w-full sm:w-64 px-1 py-2 bg-transparent border-b border-gray-200 rounded-none focus:outline-none focus:border-[#002060] text-sm font-bold" value={searchTerm} onChange={e=>setSearchTerm(e.target.value)}/>
                    </div>
                    <select value={bookingTypeFilter} onChange={e=>setBookingTypeFilter(e.target.value)} className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-none text-[10px] font-black uppercase tracking-widest text-[#002060]">
                      <option value="all">All Types</option>
                      <option value="personal">Personal</option>
                      <option value="official">Official</option>
                      <option value="company">Company</option>
                    </select>
                  </div>
                </div>
                <Tabs defaultValue="all">
                  <TabsList className="mb-6 bg-gray-50/50 p-1 rounded-none border-b border-gray-100">
                    <TabsTrigger value="all" className="px-8 font-black text-[10px] uppercase tracking-widest rounded-none data-[state=active]:bg-[#002060] data-[state=active]:text-white">All Records</TabsTrigger>
                    <TabsTrigger value="pending" className="px-8 font-black text-[10px] uppercase tracking-widest rounded-none data-[state=active]:bg-[#002060] data-[state=active]:text-white">Pending</TabsTrigger>
                    <TabsTrigger value="approved" className="px-8 font-black text-[10px] uppercase tracking-widest rounded-none data-[state=active]:bg-[#002060] data-[state=active]:text-white">Approved</TabsTrigger>
                  </TabsList>
                  <TabsContent value="all" className="mt-0">
                    <BookingTable bookings={filterList(allBookings)} onView={(b) => onViewForm(b, 'view')} onDelete={handleDeleteBooking}/>
                  </TabsContent>
                  <TabsContent value="pending" className="mt-0">
                    <BookingTable bookings={pendingBookings} onView={(b) => onViewForm(b, 'view')} onDelete={handleDeleteBooking}/>
                  </TabsContent>
                  <TabsContent value="approved" className="mt-0">
                    <BookingTable bookings={approvedBookings} onView={(b) => onViewForm(b, 'view')} onDelete={handleDeleteBooking}/>
                  </TabsContent>
                </Tabs>
              </Card>
            </div>

          ) : activeTab === 'boarding-history' ? (
            <div className="max-w-7xl mx-auto pb-10">
               <Card className="rounded-none bg-white border shadow-sm p-6 md:p-8 border-emerald-50">
                 <div className="mb-8 overflow-hidden rounded-none bg-emerald-50/50 p-6 border border-emerald-100 flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-bold text-emerald-900 uppercase tracking-widest">Boarding Records</h2>
                      <p className="text-emerald-700 text-sm mt-1">Audit log for all historical meal intake and catering stay records.</p>
                    </div>
                    <UtensilsCrossed size={48} className="text-emerald-200 transform -rotate-12"/>
                 </div>
                 <div className="relative w-full sm:w-80 mb-6 font-bold">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-400 h-4 w-4"/>
                    <input type="text" placeholder="Filter boarding guests..." className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-emerald-100 rounded-none text-sm focus:outline-none focus:ring-1 focus:ring-emerald-600" value={searchTerm} onChange={e=>setSearchTerm(e.target.value)}/>
                 </div>
                 {boardingBookings.length === 0 ? <EmptyState icon={<UtensilsCrossed className="h-10 w-10 text-gray-200"/>} title="No Boarding Data" message="Catering entries will appear here once submitted."/> : <BoardingTable bookings={boardingBookings.filter(b => (b.guestName||'').toLowerCase().includes(searchTerm.toLowerCase()))}/>}
               </Card>
            </div>

          ) : activeTab === 'billing' ? (
             <div className="active-tab-view">
                <ProfessionalBillingView roomBookings={allBookings} boardingBookings={boardingBookings}/>
             </div>

          ) : activeTab === 'revenue' ? (
            <RevenueReportView bookings={allBookings.filter(b=>b.status==='confirmed')} startDate={revStartDate} endDate={revEndDate} onStartDateChange={setRevStartDate} onEndDateChange={setRevEndDate}/>
          ) : activeTab === 'boarding-revenue' ? (
            <BoardingRevenueView bookings={boardingBookings} startDate={revStartDate} endDate={revEndDate} onStartDateChange={setRevStartDate} onEndDateChange={setRevEndDate}/>
          ) : activeTab === 'gst-report' ? (
            <GSTReportView roomBookings={allBookings.filter(b=>b.status==='confirmed')} boardingBookings={boardingBookings} startDate={revStartDate} endDate={revEndDate} onStartDateChange={setRevStartDate} onEndDateChange={setRevEndDate}/>
          ) : null}
        </main>
      </div>

      {/* MODIFICATION DIALOG */}
      {editingBooking && (
        <Dialog open={!!editingBooking} onOpenChange={() => setEditingBooking(null)}>
          <DialogContent className="bg-white rounded-none border-t-4 border-orange-500 max-w-md">
            <DialogHeader>
              <DialogTitle className="text-[#002060] flex items-center gap-2">
                <FileText className="text-orange-600" />
                Modify Booking #{editingBooking.id}
              </DialogTitle>
              <DialogDescription className="font-bold text-orange-700 bg-orange-50 p-2 mt-2">
                This booking has been modified {editingBooking.modificationCount || 0} times. (Limit: 2)
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleModifySubmit} className="space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-gray-400">Check-In Date</label>
                  <input type="date" className="w-full p-2 border border-gray-200 rounded-none text-sm" value={editingBooking.checkIn ? new Date(editingBooking.checkIn).toISOString().split('T')[0] : ''} onChange={e => setEditingBooking({...editingBooking, checkIn: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-gray-400">Check-Out Date</label>
                  <input type="date" className="w-full p-2 border border-gray-200 rounded-none text-sm" value={editingBooking.checkOut ? new Date(editingBooking.checkOut).toISOString().split('T')[0] : ''} onChange={e => setEditingBooking({...editingBooking, checkOut: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-gray-400">Adults</label>
                  <input type="number" className="w-full p-2 border border-gray-200 rounded-none text-sm" value={editingBooking.adults} onChange={e => setEditingBooking({...editingBooking, adults: parseInt(e.target.value)})} />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-gray-400">Children</label>
                  <input type="number" className="w-full p-2 border border-gray-200 rounded-none text-sm" value={editingBooking.children} onChange={e => setEditingBooking({...editingBooking, children: parseInt(e.target.value)})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-gray-400">Single Occupancy</label>
                  <input type="number" className="w-full p-2 border border-gray-200 rounded-none text-sm" value={editingBooking.singleOccupancy} onChange={e => setEditingBooking({...editingBooking, singleOccupancy: parseInt(e.target.value)})} />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-gray-400">Double Occupancy</label>
                  <input type="number" className="w-full p-2 border border-gray-200 rounded-none text-sm" value={editingBooking.doubleOccupancy} onChange={e => setEditingBooking({...editingBooking, doubleOccupancy: parseInt(e.target.value)})} />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setEditingBooking(null)} className="rounded-none font-bold uppercase text-[10px] h-10">Cancel</Button>
                <Button type="submit" disabled={modifying} className="bg-orange-600 hover:bg-orange-700 text-white rounded-none font-black uppercase text-[10px] h-10 px-8">
                  {modifying ? "Saving..." : "Confirm Modification"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
