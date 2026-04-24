"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Eye, CheckCircle, XCircle, Clock, Search, LogOut, Download, LayoutDashboard, X, IndianRupee, Printer, FileText, Trash2, UtensilsCrossed, Info, History } from "lucide-react"
import { getGMBookingsAction, deleteBookingAction } from "@/app/actions/booking-actions"
import { getBoardingBookingsAction } from "@/app/actions/boarding-actions"
import { format } from "date-fns"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line } from "recharts"
import jsPDF from "jspdf"
import { toJpeg } from "html-to-image"
import { useRef } from "react"

export const safeFormatDate = (dateVal: any, fmt: string) => {
  if (!dateVal) return "";
  try {
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return "";
    return format(d, fmt);
  } catch(e) { return ""; }
}

interface GMDashboardProps {
  onLogout: () => void;
  onBack: () => void;
  onViewForm: (booking: any) => void;
}

export function GMDashboard({ onLogout, onBack, onViewForm }: GMDashboardProps) {
  const [allBookings, setAllBookings] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [bookingTypeFilter, setBookingTypeFilter] = useState("all")
  const [bookingStartDate, setBookingStartDate] = useState<string>("")
  const [bookingEndDate, setBookingEndDate] = useState<string>("")
  const [activeTab, setActiveTab] = useState<'dashboard' | 'bookings' | 'revenue' | 'boarding-revenue' | 'gst-report'>('dashboard')
  const [dashboardMonth, setDashboardMonth] = useState(format(new Date(), "yyyy-MM"))

  
  // Boarding revenue state
  const [boardingBookings, setBoardingBookings] = useState<any[]>([])
  const currentDate = new Date()
  const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)
  const lastDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0)
  const [revStartDate, setRevStartDate] = useState<string>(format(firstDay, "yyyy-MM-dd"))
  const [revEndDate, setRevEndDate] = useState<string>(format(lastDay, "yyyy-MM-dd"))

  useEffect(() => {
    fetchBookings()
    fetchBoardingBookings()
  }, [])

  const fetchBookings = async () => {
    setLoading(true)
    const result = await getGMBookingsAction()
    if (result.success) {
      setAllBookings((result.data as any[]) || [])
    }
    setLoading(false)
  }

  const fetchBoardingBookings = async () => {
    const result = await getBoardingBookingsAction()
    if (result.success) {
      setBoardingBookings((result.data as any[]) || [])
    }
  }

  const filteredAllBookings = allBookings.filter(b => {
    if (!dashboardMonth) return true;
    const bd = b.createdAt ? new Date(b.createdAt) : (b.checkIn ? new Date(b.checkIn) : null);
    if (!bd) return false;
    return format(bd, "yyyy-MM") === dashboardMonth;
  });

  const filteredBoardingBookings = boardingBookings.filter(b => {
    if (!dashboardMonth) return true;
    const bd = b.createdAt ? new Date(b.createdAt) : null;
    if (!bd) return false;
    return format(bd, "yyyy-MM") === dashboardMonth;
  });

  // GST Calculations for Dashboard
  const roomGstTotal = filteredAllBookings.filter(b => b.status === 'confirmed').reduce((sum, b) => {
    const amount = Number(b.totalAmount) || 0;
    return sum + (amount * 0.12);
  }, 0);

  const foodGstTotal = filteredBoardingBookings.reduce((sum, b) => sum + (Number(b.gstTotal) || 0), 0);
  const grandGstTotal = roomGstTotal + foodGstTotal;

  const filterList = (list: any[]) => list.filter(b => {
    const matchesSearch = b.guestName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          b.employeeId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          b.id.toString().includes(searchTerm)
    const matchesType = bookingTypeFilter === "all" || b.bookingType === bookingTypeFilter
    let matchesDate = true;
    if (bookingStartDate || bookingEndDate) {
      const bDate = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      const sDate = bookingStartDate ? new Date(bookingStartDate).getTime() : 0;
      const eDate = bookingEndDate ? new Date(bookingEndDate).getTime() + 86400000 : Infinity;
      matchesDate = bDate >= sDate && bDate <= eDate;
    }
    return matchesSearch && matchesType && matchesDate;
  })

  const handleDeleteBooking = async (bookingId: number) => {
    if (!confirm("Are you sure you want to completely delete this booking record? This action cannot be undone.")) return;
    try {
      const response = await deleteBookingAction(bookingId);
      if (response.success) {
        setAllBookings(prev => prev.filter(b => b.id !== bookingId));
      } else {
        alert(response.error || "Failed to delete booking.");
      }
    } catch (e) {
      alert("An error occurred during deletion.");
    }
  }

  const pendingBookings  = filterList(allBookings.filter(b => b.status === 'pending'))
  const approvedBookings = filterList(allBookings.filter(b => b.status === 'confirmed'))
  const rejectedBookings = filterList(allBookings.filter(b => b.status === 'cancelled'))

  // ─── STATISTICS CALCULATIONS ───
  const personalCount = filteredAllBookings.filter(b => b.bookingType === 'personal').length;
  const officialCount = filteredAllBookings.filter(b => b.bookingType === 'official').length;
  const companyCount = filteredAllBookings.filter(b => b.bookingType === 'company').length;

  const bookingTypeData = [
    { name: 'Personal', value: personalCount },
    { name: 'Official', value: officialCount },
    { name: 'Company', value: companyCount },
  ].filter(d => d.value > 0);

  const guestHouseCounts = filteredAllBookings.reduce((acc, b) => {
    const gh = b.guestHouse || 'N/A';
    acc[gh] = (acc[gh] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  const guestHouseData = Object.entries(guestHouseCounts).map(([name, value]) => ({ name, value }));

  const approvalData = [
    { name: 'Approved', value: filteredAllBookings.filter(b => b.status === 'confirmed').length },
    { name: 'Rejected', value: filteredAllBookings.filter(b => b.status === 'cancelled').length },
    { name: 'Pending', value: filteredAllBookings.filter(b => b.status === 'pending').length }
  ].filter(d => d.value > 0);

  const timelineCounts = [...filteredAllBookings]
    .filter(b => b.createdAt)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
    .reduce((acc, b) => {
      const dateStr = format(new Date(b.createdAt), "MMM dd");
      acc[dateStr] = (acc[dateStr] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  const timelineData = Object.entries(timelineCounts).map(([date, count]) => ({ date, count })).slice(-7);

  const csvSafeFormatDate = (dateVal: any, fmt: string) => {
    if (!dateVal) return '""';
    try {
      const d = new Date(dateVal);
      if (isNaN(d.getTime())) return '""';
      return `"${format(d, fmt)}"`;
    } catch(e) { return '""'; }
  }

  const downloadCSV = () => {
    const headers = [
      "ID",
      "Booking Type", 
      "Status",
      "Guest Name", 
      "Employee ID", 
      "Guest Address", 
      "Guest ID Card",
      "Guest House", 
      "Room Number", 
      "Room Type", 
      "Check-in", 
      "Check-out", 
      "Adults", 
      "Children (<10)", 
      "Children (>10)", 
      "Single Occupancy", 
      "Double Occupancy", 
      "Forwarded By",
      "Forwarded By Role",
      "Approved By",
      "Approved By Role",
      "Total Amount",
      "Declaration Date",
      "Declaration Place",
      "Submitted On"
    ];

    const dataToExport = filterList(allBookings);

    const rows = dataToExport.map(b => [
      b.id,
      `"${b.bookingType || ""}"`,
      `"${b.status || ""}"`,
      `"${(b.guestName || "").replace(/"/g, '""')}"`,
      `"${(b.employeeId || "").replace(/"/g, '""')}"`,
      `"${(b.guestAddress || "").replace(/"/g, '""')}"`,
      `"${(b.guestIdCard || "").replace(/"/g, '""')}"`,
      `"${b.guestHouse || ""}"`,
      `"${b.roomNumber || ""}"`,
      `"${b.roomType || ""}"`,
      csvSafeFormatDate(b.checkIn, "dd MMM yyyy"),
      csvSafeFormatDate(b.checkOut, "dd MMM yyyy"),
      b.adults || 0,
      b.children || 0,
      b.childrenAbove10 || 0,
      b.singleOccupancy || 0,
      b.doubleOccupancy || 0,
      `"${(b.forwardedBy || "").replace(/"/g, '""')}"`,
      `"${(b.forwardedByRole || "").replace(/"/g, '""')}"`,
      `"${(b.approvedBy || "").replace(/"/g, '""')}"`,
      `"${(b.approvedByRole || "").replace(/"/g, '""')}"`,
      b.totalAmount || 0,
      csvSafeFormatDate(b.decDate, "yyyy-MM-dd"),
      `"${(b.decPlace || "").replace(/"/g, '""')}"`,
      csvSafeFormatDate(b.createdAt, "yyyy-MM-dd HH:mm")
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n" 
      + rows.map(r => r.join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `monthly_booking_report_${format(new Date(), "MMM_yyyy")}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6'];
  const STATUS_COLORS: Record<string, string> = { Approved: '#10b981', Rejected: '#ef4444', Pending: '#f59e0b' };
  const TYPE_COLORS: Record<string, string> = { Personal: '#3b82f6', Official: '#10b981', Company: '#f59e0b' };

  return (
    <div className="min-h-screen bg-slate-50 flex text-gray-800 font-sans">
      {/* SIDEBAR */}
      <aside className="w-64 bg-white hidden lg:flex flex-col shadow-[0_0_15px_rgba(0,0,0,0.05)] z-20">
        <div className="h-20 flex items-center justify-center border-b border-gray-100">
          <Image src="/sail-logo.png" alt="SAIL Logo" width={40} height={40} className="object-contain" />
          <h1 className="ml-3 text-xl font-bold text-[#002060]">SAIL Portal</h1>
        </div>
        <nav className="flex-1 p-4 space-y-2 mt-2">
          <button 
            onClick={() => setActiveTab('dashboard')} 
            className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-sm font-medium transition-all duration-200 ${activeTab === 'dashboard' ? 'bg-[#002060] text-white shadow-sm' : 'text-gray-500 hover:bg-gray-50 hover:text-[#002060]'}`}
          >
            <LayoutDashboard size={20} />
            Dashboard
          </button>
          <button 
            onClick={() => setActiveTab('bookings')} 
            className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-sm font-medium transition-all duration-200 ${activeTab === 'bookings' ? 'bg-[#002060] text-white shadow-sm' : 'text-gray-500 hover:bg-gray-50 hover:text-[#002060]'}`}
          >
            <Clock size={20} />
            Booking Details
          </button>
          <button 
            onClick={() => setActiveTab('revenue')} 
            className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-sm font-medium transition-all duration-200 ${activeTab === 'revenue' ? 'bg-[#002060] text-white shadow-sm' : 'text-gray-500 hover:bg-gray-50 hover:text-[#002060]'}`}
          >
            <IndianRupee size={20} />
            Revenue Report
          </button>
          <button 
            onClick={() => setActiveTab('boarding-revenue')} 
            className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-sm font-medium transition-all duration-200 ${activeTab === 'boarding-revenue' ? 'bg-[#002060] text-white shadow-sm' : 'text-gray-500 hover:bg-gray-50 hover:text-[#002060]'}`}
          >
            <UtensilsCrossed size={20} />
            Boarding Revenue
          </button>
          <button 
            onClick={() => setActiveTab('gst-report')} 
            className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-sm font-medium transition-all duration-200 ${activeTab === 'gst-report' ? 'bg-[#002060] text-white shadow-sm' : 'text-gray-500 hover:bg-gray-50 hover:text-[#002060]'}`}
          >
            <IndianRupee size={20} />
            GST Report
          </button>
        </nav>
        <div className="p-4 border-t border-gray-100">
          <button onClick={onBack} className="w-full flex items-center gap-4 px-4 py-3.5 text-gray-500 hover:bg-gray-50 hover:text-[#002060] rounded-sm transition-all duration-200 mb-1">
            <Eye className="rotate-180" size={20} />
            Back to Site
          </button>
          <button onClick={() => window.location.href = "/"} className="w-full flex items-center gap-4 px-4 py-3.5 text-red-500 hover:bg-red-50 rounded-sm transition-all duration-200">
            <LogOut size={20} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden print:h-auto print:overflow-visible print:block">
        {/* TOP NAVBAR */}
        <header className="bg-white/60 backdrop-blur-md sticky top-0 z-10 px-6 py-4 flex items-center justify-between shadow-[0_4px_20px_rgba(0,0,0,0.03)] border-b border-gray-100 lg:border-none print:hidden">
          <div className="flex items-center gap-3 lg:hidden">
            <Image src="/sail-logo.png" alt="SAIL Logo" width={32} height={32} className="object-contain" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#002060] hidden lg:block tracking-tight">
              {activeTab === 'dashboard' ? 'Dashboard Overview' : activeTab === 'bookings' ? 'Booking Management' : activeTab === 'revenue' ? 'Revenue Report' : activeTab === 'boarding-revenue' ? 'Boarding Revenue Report' : 'GST Report Overview'}
            </h2>
          </div>
          <div className="flex items-center gap-4 sm:gap-6 ml-auto">
            {activeTab !== 'revenue' && (
              <Button onClick={downloadCSV} className="gap-2 bg-[#002060] hover:bg-blue-800 text-white rounded-sm shadow-sm font-medium px-4 no-print">
                <Download size={16} /> <span className="hidden sm:inline">Export Report</span>
              </Button>
            )}
            <div className="flex items-center gap-4 pl-4 sm:pl-6 border-l border-gray-200">
              <div className="hidden sm:block text-right">
                <p className="font-semibold text-gray-800 leading-tight">General Manager</p>
                <p className="text-gray-500 text-xs font-medium uppercase tracking-widest text-[#002060]">Admin</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-[#002060] font-bold">
                GM
              </div>
            </div>
            {/* Mobile Actions */}
            <div className="lg:hidden flex items-center gap-2">
               <button onClick={onBack} className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg"><Eye className="rotate-180" size={20}/></button>
               <button onClick={() => window.location.href = "/"} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><LogOut size={20}/></button>
            </div>
          </div>
        </header>

        {/* SCROLLABLE MAIN */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 print:p-0 print:overflow-visible print:h-auto print:block">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-full min-h-[300px]">
              <div className="w-12 h-12 border-4 border-[#002060] border-t-transparent rounded-full animate-spin mb-4"></div>
              <p className="text-gray-500 font-medium tracking-wide">Fetching data...</p>
            </div>
          ) : activeTab === 'dashboard' ? (
            <>
              <div className="space-y-6 max-w-7xl mx-auto pb-10">
              {/* Month Filter Section */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-2 bg-white p-6 border border-blue-50 shadow-sm rounded-xl">
                <div>
                  <h3 className="text-sm font-black text-[#002060] uppercase tracking-[0.2em]">Data Analytics Filter</h3>
                  <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">Select month to view periodic performance insights</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-[#002060] h-4 w-4" />
                    <input 
                      type="month" 
                      className="pl-10 pr-4 py-2 border-2 border-[#002060]/10 focus:border-[#002060] rounded-lg outline-none text-xs font-black uppercase tracking-widest transition-all"
                      value={dashboardMonth}
                      onChange={e => setDashboardMonth(e.target.value)}
                    />
                  </div>
                  <Button variant="outline" className="rounded-lg border-gray-200 text-gray-400 hover:text-[#002060] text-[10px] font-black uppercase h-9" onClick={() => setDashboardMonth(format(new Date(), "yyyy-MM"))}>
                    Current
                  </Button>
                </div>
              </div>

              {/* Dashboard Analytics Section */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                <Card className="rounded-xl border-none shadow-[0_8px_30px_rgb(0,0,0,0.06)] bg-gradient-to-br from-[#002060] to-blue-800 text-white overflow-hidden relative transition-transform hover:-translate-y-1 hover:shadow-xl">
                  <div className="absolute -right-4 -bottom-4 opacity-10">
                    <LayoutDashboard size={120} />
                  </div>
                  <div className="p-6 flex items-center gap-5 relative z-10">
                    <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center text-white shrink-0 shadow-inner">
                      <LayoutDashboard size={26} strokeWidth={2} />
                    </div>
                    <div>
                      <p className="text-blue-100 font-medium text-sm mb-1 uppercase tracking-wider">Total Bookings</p>
                      <p className="text-3xl sm:text-4xl font-black text-white leading-none drop-shadow-sm">{filteredAllBookings.length}</p>
                    </div>
                  </div>
                </Card>
                
                <Card className="rounded-xl bg-white border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-transform hover:-translate-y-1 hover:shadow-[0_8px_30px_rgba(245,158,11,0.15)] relative overflow-hidden group">
                  <div className="absolute top-0 left-0 w-1 h-full bg-amber-400 group-hover:w-2 transition-all"></div>
                  <div className="p-6 flex items-center gap-5 pl-8">
                    <div className="w-14 h-14 bg-amber-50 rounded-xl flex items-center justify-center text-amber-500 shrink-0 shadow-sm border border-amber-100/50">
                      <Clock size={26} strokeWidth={2} />
                    </div>
                    <div>
                      <p className="text-gray-500 font-medium text-xs mb-1 uppercase tracking-wider">Pending Request</p>
                      <p className="text-3xl sm:text-4xl font-bold text-gray-800 leading-none">{pendingBookings.length}</p>
                    </div>
                  </div>
                </Card>

                <Card className="rounded-xl bg-white border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-transform hover:-translate-y-1 hover:shadow-[0_8px_30px_rgba(16,185,129,0.15)] relative overflow-hidden group">
                  <div className="absolute top-0 left-0 w-1 h-full bg-emerald-400 group-hover:w-2 transition-all"></div>
                  <div className="p-6 flex items-center gap-5 pl-8">
                    <div className="w-14 h-14 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-500 shrink-0 shadow-sm border border-emerald-100/50">
                      <CheckCircle size={26} strokeWidth={2} />
                    </div>
                    <div>
                      <p className="text-gray-500 font-medium text-xs mb-1 uppercase tracking-wider">Approved Forms</p>
                      <p className="text-3xl sm:text-4xl font-bold text-gray-800 leading-none">{approvedBookings.length}</p>
                    </div>
                  </div>
                </Card>

                <Card className="rounded-xl bg-white border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-transform hover:-translate-y-1 hover:shadow-[0_8px_30px_rgba(139,92,246,0.15)] relative overflow-hidden group">
                  <div className="absolute top-0 left-0 w-1 h-full bg-purple-400 group-hover:w-2 transition-all"></div>
                  <div className="p-6 flex items-center gap-5 pl-8">
                    <div className="w-14 h-14 bg-purple-50 rounded-xl flex items-center justify-center text-purple-500 shrink-0 shadow-sm border border-purple-100/50">
                      <XCircle size={26} strokeWidth={2} />
                    </div>
                    <div>
                      <p className="text-gray-500 font-medium text-xs mb-1 uppercase tracking-wider">Rejected Forms</p>
                      <p className="text-3xl sm:text-4xl font-bold text-gray-800 leading-none">{rejectedBookings.length}</p>
                    </div>
                  </div>
                </Card>

                {/* GST SUMMARY CARDS */}
                <Card className="rounded-xl bg-gradient-to-br from-[#002060] to-[#003090] border-0 shadow-lg relative overflow-hidden group">
                  <div className="p-6 flex items-center justify-between text-white">
                    <div>
                      <p className="text-blue-100 font-medium text-xs mb-1 uppercase tracking-wider">Total Booking GST</p>
                      <p className="text-3xl font-bold">₹{roomGstTotal.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
                    </div>
                    <div className="w-12 h-12 bg-white/10 rounded-lg flex items-center justify-center text-blue-100">
                      <IndianRupee size={24} />
                    </div>
                  </div>
                </Card>

                <Card className="rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 border-0 shadow-lg relative overflow-hidden group">
                  <div className="p-6 flex items-center justify-between text-white">
                    <div>
                      <p className="text-emerald-50 font-medium text-xs mb-1 uppercase tracking-wider">Total Boarding GST</p>
                      <p className="text-3xl font-bold">₹{foodGstTotal.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
                    </div>
                    <div className="w-12 h-12 bg-white/10 rounded-lg flex items-center justify-center text-emerald-50">
                      <IndianRupee size={24} />
                    </div>
                  </div>
                </Card>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {/* Booking Type Distribution */}
                <Card className="rounded-sm bg-white border shadow-sm">
                  <CardHeader className="pb-2 text-center items-center font-bold">
                    <CardTitle className="text-base text-gray-700">Booking Type Distribution</CardTitle>
                  </CardHeader>
                  <CardContent className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={bookingTypeData} cx="50%" cy="50%" innerRadius={65} outerRadius={85} paddingAngle={3} dataKey="value" stroke="none">
                          {bookingTypeData.map((entry, index) => <Cell key={`cell-${index}`} fill={TYPE_COLORS[entry.name] || COLORS[index % COLORS.length]} />)}
                        </Pie>
                        <RechartsTooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                        <Legend iconType="circle" wrapperStyle={{ fontSize: '13px', paddingTop: '10px' }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Guest House Usage */}
                <Card className="rounded-sm bg-white border shadow-sm">
                  <CardHeader className="pb-2 items-center font-bold">
                    <CardTitle className="text-base text-gray-700">Guest House Usage</CardTitle>
                  </CardHeader>
                  <CardContent className="h-64 pt-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={guestHouseData} margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                        <XAxis dataKey="name" tick={{fontSize: 12, fill: '#64748b'}} axisLine={false} tickLine={false} />
                        <YAxis allowDecimals={false} tick={{fontSize: 12, fill: '#64748b'}} axisLine={false} tickLine={false} />
                        <RechartsTooltip cursor={{fill: '#f8fafc'}} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                        <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={32}>
                          {guestHouseData.map((entry, index) => <Cell key={`cell-${index}`} fill="#002060" />)}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Approval vs Rejection Rate */}
                <Card className="rounded-sm bg-white border shadow-sm">
                  <CardHeader className="pb-2 items-center font-bold">
                    <CardTitle className="text-base text-gray-700">Approval vs Rejection</CardTitle>
                  </CardHeader>
                  <CardContent className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={approvalData} cx="50%" cy="50%" innerRadius={65} outerRadius={85} paddingAngle={4} dataKey="value" stroke="none">
                          {approvalData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={STATUS_COLORS[entry.name] || COLORS[index]} />
                          ))}
                        </Pie>
                        <RechartsTooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                        <Legend iconType="circle" wrapperStyle={{ fontSize: '13px', paddingTop: '10px' }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card className="rounded-xl bg-white border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] lg:col-span-2 xl:col-span-3 overflow-hidden">
                  <CardHeader className="pb-2 font-bold flex flex-row items-center justify-between border-b border-gray-100 bg-gray-50/50 rounded-t-xl">
                    <CardTitle className="text-base text-gray-700">Bookings Per Day (Recent)</CardTitle>
                  </CardHeader>
                  <CardContent className="h-72 pt-6 pb-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={timelineData} margin={{ top: 5, right: 30, left: -10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                        <XAxis dataKey="date" tick={{fontSize: 12, fill: '#64748b'}} axisLine={false} tickLine={false} />
                        <YAxis allowDecimals={false} tick={{fontSize: 12, fill: '#64748b'}} axisLine={false} tickLine={false} />
                        <RechartsTooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                        <Line type="monotone" dataKey="count" stroke="#002060" strokeWidth={3} activeDot={{ r: 6, fill: '#002060', strokeWidth: 2, stroke: '#fff' }} name="Bookings" />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
              </div>
            </>
          ) : activeTab === 'bookings' ? (
            <>
              <div className="max-w-7xl mx-auto pb-10">
              <Card className="rounded-sm bg-white border shadow-sm p-6 md:p-8">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-6">
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">Booking Filters</h2>
                    <p className="text-gray-500 text-sm mt-1">Review, approve and reject incoming requisitions.</p>
                  </div>
                  <div className="flex flex-col xl:flex-row gap-3 w-full md:w-auto items-start xl:items-center">
                    <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                      <select
                        value={bookingTypeFilter}
                        onChange={(e) => setBookingTypeFilter(e.target.value)}
                        className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-[#002060] text-gray-700 font-medium w-full sm:w-auto"
                      >
                        <option value="all">All Booking Types</option>
                        <option value="personal">Personal</option>
                        <option value="official">Official</option>
                        <option value="company">Company</option>
                      </select>
                      <div className="relative w-full sm:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                        <input
                          type="text"
                          placeholder="Search name or ID..."
                          className="w-full pl-9 pr-8 py-2.5 bg-gray-50 border border-gray-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-[#002060] text-gray-700"
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        {searchTerm && (
                          <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                            <X className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 w-full xl:w-auto border-t xl:border-t-0 xl:border-l border-gray-200 pt-3 xl:pt-0 xl:pl-3">
                      <input 
                        type="date" 
                        value={bookingStartDate} 
                        onChange={(e) => setBookingStartDate(e.target.value)}
                        className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-[#002060] text-xs sm:text-sm w-full md:w-auto"
                      />
                      <span className="text-gray-400 font-medium whitespace-nowrap">to</span>
                      <input 
                        type="date" 
                        value={bookingEndDate} 
                        onChange={(e) => setBookingEndDate(e.target.value)}
                        className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-[#002060] text-xs sm:text-sm w-full md:w-auto"
                      />
                    </div>
                    </div>
                </div>

                <Tabs defaultValue="pending">
                  <TabsList className="mb-6 bg-gray-50/50 p-1 flex justify-start rounded-sm w-full sm:w-auto overflow-x-auto h-auto min-w-[200px]">
                    <TabsTrigger value="pending" className="px-6 py-2.5 gap-2 rounded-sm data-[state=active]:shadow-sm">
                      <Clock size={14} className="text-amber-500" />
                      Pending ({pendingBookings.length})
                    </TabsTrigger>
                    <TabsTrigger value="approved" className="px-6 py-2.5 gap-2 rounded-sm data-[state=active]:shadow-sm">
                      <CheckCircle size={14} className="text-green-500" />
                      Approved ({approvedBookings.length})
                    </TabsTrigger>
                    <TabsTrigger value="rejected" className="px-6 py-2.5 gap-2 rounded-sm data-[state=active]:shadow-sm">
                      <XCircle size={14} className="text-red-500" />
                      Rejected ({rejectedBookings.length})
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="pending" className="mt-0">
                    {pendingBookings.length === 0 ? (
                      <EmptyState icon={<CheckCircle className="h-10 w-10 text-gray-300" />} title="All caught up!" message="There are currently no requisition forms waiting." />
                    ) : (
                      <BookingTable bookings={pendingBookings} onView={onViewForm} onDelete={handleDeleteBooking} />
                    )}
                  </TabsContent>

                  <TabsContent value="approved" className="mt-0">
                    {approvedBookings.length === 0 ? (
                      <EmptyState icon={<CheckCircle className="h-10 w-10 text-gray-300" />} title="No approved forms" message="Forms approved by you will appear here." />
                    ) : (
                      <BookingTable bookings={approvedBookings} onView={onViewForm} onDelete={handleDeleteBooking} />
                    )}
                  </TabsContent>

                  <TabsContent value="rejected" className="mt-0">
                    {rejectedBookings.length === 0 ? (
                      <EmptyState icon={<XCircle className="h-10 w-10 text-gray-300" />} title="No rejected forms" message="Requisition forms rejected by you will appear here." />
                    ) : (
                      <BookingTable bookings={rejectedBookings} onView={onViewForm} onDelete={handleDeleteBooking} />
                    )}
                  </TabsContent>
                </Tabs>
              </Card>
            </div>
            </>
          ) : activeTab === 'revenue' ? (
            <RevenueReportView 
              bookings={allBookings.filter(b => b.status === 'confirmed')} 
              startDate={revStartDate} 
              endDate={revEndDate} 
              onStartDateChange={setRevStartDate} 
              onEndDateChange={setRevEndDate} 
            />
          ) : activeTab === 'boarding-revenue' ? (
            <BoardingRevenueView 
              bookings={boardingBookings}
              startDate={revStartDate}
              endDate={revEndDate}
              onStartDateChange={setRevStartDate}
              onEndDateChange={setRevEndDate}
            />
          ) : activeTab === 'gst-report' ? (
            <GSTReportView 
              roomBookings={allBookings.filter(b => b.status === 'confirmed')}
              boardingBookings={boardingBookings}
              startDate={revStartDate}
              endDate={revEndDate}
              onStartDateChange={setRevStartDate}
              onEndDateChange={setRevEndDate}
            />
          ) : null}
        </main>
      </div>
    </div>
  )
}

/* ─── Helper Components ─────────────────────────────────────────────────── */

function EmptyState({ icon, title, message }: { icon: React.ReactNode; title: string; message: string }) {
  return (
    <Card className="border-dashed border-2 py-20 flex flex-col items-center justify-center bg-white">
      <div className="bg-gray-100 p-6 rounded-full mb-4">{icon}</div>
      <h3 className="text-xl font-semibold text-gray-700">{title}</h3>
      <p className="text-gray-400 max-w-sm text-center mt-2">{message}</p>
    </Card>
  )
}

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

function bookingTypeLabel(type: string) {
  if (type === 'all') return 'All Bookings';
  if (type === 'company') return 'Company Guest';
  if (type === 'official') return 'Official Booking';
  if (type === 'personal') return 'Personal Booking';
  return 'Unknown';
}

function BookingTable({ bookings, onView, onDelete }: { bookings: any[]; onView: (b: any) => void; onDelete: (id: number) => void; }) {
  return (
    <Card className="overflow-hidden shadow-sm border border-gray-100">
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
            <TableRow key={booking.id || booking._id || idx} className="hover:bg-blue-50/20 transition-colors">
              <TableCell className="font-medium text-[#002060]">{booking.displayBookingId || `#${booking.id}`}</TableCell>
              <TableCell className="font-semibold text-gray-800">{booking.guestName}</TableCell>
              <TableCell className="text-gray-600">{booking.employeeId}</TableCell>
              <TableCell>
                <div className="font-medium text-gray-700">{bookingTypeLabel(booking.bookingType)}</div>
              </TableCell>
              <TableCell className="text-gray-600">{booking.guestHouse}</TableCell>
              <TableCell>
                <div className="text-sm leading-tight text-gray-700">
                  <div>{safeFormatDate(booking.checkIn, "dd MMM yyyy")}</div>
                </div>
              </TableCell>
              <TableCell>
                {booking.createdAt ? (
                  <div className="text-sm leading-tight">
                    <div className="font-medium text-gray-700">{safeFormatDate(booking.createdAt, "dd MMM yyyy")}</div>
                    <div className="text-gray-400 text-[11px]">{safeFormatDate(booking.createdAt, "hh:mm a")}</div>
                  </div>
                ) : (
                  <span className="text-gray-400 text-sm">—</span>
                )}
              </TableCell>
              <TableCell>
                <Badge variant="outline" className={statusBadge(booking.status)}>
                  {statusLabel(booking.status)}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-[#002060] hover:bg-blue-50 hover:text-blue-700 transition-colors h-8 px-2"
                    onClick={() => onView(booking)}
                    title="View Form"
                  >
                    <Eye size={16} />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  )
}

export function RevenueReportView({ bookings, startDate, endDate, onStartDateChange, onEndDateChange }: any) {
  const [activeTab, setActiveTab] = useState("all")
  const [isExporting, setIsExporting] = useState(false)
  const reportRef = useRef<HTMLDivElement>(null)

  // Filter by date
  const filteredByDate = bookings.filter((b: any) => {
    if (!b.createdAt) return false;
    const bDate = new Date(b.createdAt).getTime();
    const sDate = startDate ? new Date(startDate).getTime() : 0;
    const eDate = endDate ? new Date(endDate).getTime() + 86400000 : Infinity; // add 1 day to include end date
    return bDate >= sDate && bDate <= eDate;
  });

  // Then filter by type
  const displayBookings = activeTab === "all" 
    ? filteredByDate 
    : filteredByDate.filter((b: any) => b.bookingType === activeTab);

  const totalRevenue = displayBookings.reduce((sum: number, b: any) => sum + (Number(b.totalAmount) || 0), 0);

  const downloadExcel = () => {
    const headers = ["ID", "Guest Name", "Employee ID", "Booking Type", "Check-in", "Check-out", "Amount"];
    const rows = displayBookings.map((b: any) => [
      b.id,
      `"${b.guestName || ""}"`,
      b.employeeId || "",
      bookingTypeLabel(b.bookingType),
      b.checkIn ? format(new Date(b.checkIn), "yyyy-MM-dd") : "",
      b.checkOut ? format(new Date(b.checkOut), "yyyy-MM-dd") : "",
      b.totalAmount || 0
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n" + rows.map((r: any) => r.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `revenue_report_${activeTab}_${startDate}_to_${endDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportPDF = async () => {
    if (!reportRef.current) return;
    try {
      setIsExporting(true);
      // Wait for layout updates
      await new Promise(resolve => setTimeout(resolve, 200));

      const dataUrl = await toJpeg(reportRef.current, { 
        cacheBust: true, 
        backgroundColor: '#ffffff', 
        pixelRatio: 2, 
        quality: 0.95 
      });
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      
      const imgProps = pdf.getImageProperties(dataUrl);
      const margin = 10;
      const availableWidth = pdfWidth - margin * 2;
      const printWidth = availableWidth;
      const printHeight = (imgProps.height * printWidth) / imgProps.width;

      pdf.addImage(dataUrl, 'JPEG', margin, margin, printWidth, printHeight, undefined, 'FAST');
      pdf.save(`SAIL_Revenue_${activeTab}_${startDate}_${endDate}.pdf`);
    } catch (err) {
      console.error("Error generating PDF:", err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className={`max-w-6xl mx-auto pb-10 ${isExporting ? 'export-pdf-mode' : ''}`} ref={reportRef}>
      <style dangerouslySetInnerHTML={{
        __html: `
        @media print {
          @page { margin: 0; size: A4 portrait; }
          body { padding-top: 15mm; padding-bottom: 15mm; background: white !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; color: black; }
          nav, aside, header, .no-print { display: none !important; }
          .print-block { display: block !important; }
          /* CRITICAL overrides for printing full multipage lists without clipping */
          html, body, #__next, .min-h-screen, main, section, div { height: auto !important; max-height: none !important; overflow: visible !important; }
          #revenue-report-container { box-shadow: none !important; border: none !important; padding: 0 !important; }
          .overflow-hidden { overflow: visible !important; }
          .overflow-y-auto { overflow: visible !important; }
          /* Format Table properly */
          table { width: 100% !important; border-collapse: collapse !important; border: 1px solid black !important; page-break-inside: auto; }
          tr { page-break-inside: avoid; page-break-after: auto; }
          thead { display: table-header-group; }
          tfoot { display: table-footer-group; }
          th, td { border: 1px solid black !important; padding: 8px 12px !important; color: black !important; font-size: 13px !important; }
          th { background-color: #f3f4f6 !important; font-weight: bold !important; text-align: left !important; }
          td.text-right, th.text-right { text-align: right !important; }
        }
        
        .export-pdf-mode, .export-pdf-mode * {
          overflow: visible !important;
          height: auto !important;
          max-height: none !important;
        }
        .export-pdf-mode table { width: 100% !important; border-collapse: collapse !important; border: 1px solid #e5e7eb !important; }
        .export-pdf-mode th, .export-pdf-mode td { border: 1px solid #e5e7eb !important; padding: 8px 12px !important; }
        .export-pdf-mode th { background-color: #f9fafb !important; }
      `}} />

      {/* Required Details Formating for Print & Export */}
      <div className={`${isExporting ? 'block' : 'hidden print-block'} w-full mb-8 border-b-2 border-black pb-6 text-black bg-white print:bg-white`}>
        <div className="flex border-b-2 border-black pb-4 mb-4 items-center">
            <div className="w-24 flex items-center justify-center">
                {/* Use native img tag to ensure it completely loads during print */}
                <img src="/sail-logo.png" alt="SAIL Logo" style={{ width: '80px', height: '80px', objectFit: 'contain' }} />
            </div>
            <div className="flex-1 text-center">
                <h2 className="text-xl font-bold uppercase tracking-wide">Steel Authority of India Limited</h2>
                <h3 className="text-lg font-semibold">Salem Steel Plant</h3>
                <h3 className="text-md font-bold underline mt-4 uppercase">
                    Guest House Revenue Report
                </h3>
            </div>
            <div className="w-24"></div> {/* spacer */}
        </div>
        <div className="flex justify-between font-bold text-sm">
           <div>Report Type: {bookingTypeLabel(activeTab)}</div>
           <div>Period: {format(new Date(startDate), "dd MMM yyyy")} - {format(new Date(endDate), "dd MMM yyyy")}</div>
        </div>
        <div className="text-right mt-2 text-sm">Generated On: {format(new Date(), "dd MMM yyyy HH:mm")}</div>
      </div>

      <Card id="revenue-report-container" className={`rounded-sm bg-white shadow-sm md:p-8 relative ${isExporting ? 'p-0 shadow-none border-none' : 'p-6 border'}`}>
        <div className={`flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4 no-print ${isExporting ? 'hidden' : ''}`}>
          <div>
            <h2 className="text-xl font-bold text-gray-800">Revenue Generation</h2>
            <p className="text-gray-500 text-sm mt-1">Review revenue for confirmed bookings filtered by date.</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto items-center">
             <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-600">From</span>
                <input 
                  type="date" 
                  value={startDate} 
                  onChange={(e) => onStartDateChange(e.target.value)}
                  className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-[#002060] text-sm"
                />
             </div>
             <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-600">To</span>
                <input 
                  type="date" 
                  value={endDate} 
                  onChange={(e) => onEndDateChange(e.target.value)}
                  className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-[#002060] text-sm"
                />
             </div>
          </div>
        </div>

        <div className={`flex items-center justify-between no-print mb-6 border-b border-gray-100 pb-4 ${isExporting ? 'hidden' : ''}`}>
           <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full sm:w-auto">
            <TabsList className="bg-gray-50/50 p-1 rounded-sm w-full sm:w-auto overflow-x-auto">
              <TabsTrigger value="all" className="px-4 py-2 text-sm rounded-sm data-[state=active]:shadow-sm">All</TabsTrigger>
              <TabsTrigger value="personal" className="px-4 py-2 text-sm rounded-sm data-[state=active]:shadow-sm">Personal</TabsTrigger>
              <TabsTrigger value="official" className="px-4 py-2 text-sm rounded-sm data-[state=active]:shadow-sm">Official</TabsTrigger>
              <TabsTrigger value="company" className="px-4 py-2 text-sm rounded-sm data-[state=active]:shadow-sm">Company Guest</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="flex gap-2 flex-wrap items-center justify-end">
             <Button onClick={downloadExcel} variant="outline" className="gap-2 border-gray-300 text-gray-700 h-9 px-3">
               <FileText size={16} /> <span className="hidden sm:inline">Excel</span>
             </Button>
             <Button onClick={handleExportPDF} variant="outline" className="gap-2 border-gray-300 text-red-600 hover:text-red-700 hover:bg-red-50 h-9 px-3" disabled={isExporting}>
               <FileText size={16} /> <span className="hidden sm:inline">{isExporting ? 'Exporting...' : 'Export PDF'}</span>
             </Button>
             <Button onClick={handlePrint} variant="outline" className="gap-2 border-gray-300 text-gray-700 h-9 px-3">
               <Printer size={16} /> <span className="hidden sm:inline">Print Report</span>
             </Button>
          </div>
        </div>

        <div className={`bg-[#f0f4ff] border border-blue-100 rounded-lg p-5 mb-6 flex justify-between items-center shadow-sm ${isExporting ? 'border-none shadow-none bg-white px-0 py-2 mb-2' : ''} print:bg-white print:border-none print:shadow-none print:px-0 print:py-2 print:mb-2`}>
           <div className={`flex ${isExporting ? 'items-center gap-4' : 'flex-col'} print:flex-row print:items-center print:gap-4`}>
             <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1 print:mb-0">Total Revenue{isExporting ? ':' : ''}<span className="hidden print:inline-block">:</span></h3>
             <p className={`font-bold text-[#002060] ${isExporting ? 'text-2xl' : 'text-3xl'} print:text-2xl`}>₹ {totalRevenue.toLocaleString('en-IN')}</p>
           </div>
           <div className={`h-12 w-12 bg-white rounded-full flex items-center justify-center text-blue-600 shadow-sm border border-blue-50 ${isExporting ? 'hidden' : 'print:hidden'}`}>
             <IndianRupee size={24} />
           </div>
        </div>

        <div className={`${isExporting ? 'border border-gray-200 rounded-sm overflow-visible bg-white' : 'overflow-hidden border border-gray-200 rounded-sm'}`}>
          <Table className="print:text-sm text-black">
            <TableHeader className="bg-gray-50 text-black">
              <TableRow>
                <TableHead className="font-bold text-gray-800">Booking ID</TableHead>
                <TableHead className="font-bold text-gray-800">Date</TableHead>
                <TableHead className="font-bold text-gray-800">Guest Name</TableHead>
                <TableHead className="font-bold text-gray-800">Employee ID</TableHead>
                <TableHead className="font-bold text-gray-800">Type</TableHead>
                <TableHead className="text-right font-bold text-gray-800">Amount (₹)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {displayBookings.length > 0 ? (
                displayBookings.map((b: any, idx: number) => (
                  <TableRow key={b.id || b._id || idx}>
                    <TableCell className="font-medium">#{b.id}</TableCell>
                    <TableCell>{b.createdAt ? format(new Date(b.createdAt), "dd MMM yyyy") : ""}</TableCell>
                    <TableCell>{b.guestName}</TableCell>
                    <TableCell>{b.employeeId}</TableCell>
                    <TableCell>{bookingTypeLabel(b.bookingType)}</TableCell>
                    <TableCell className="text-right font-semibold text-[#002060]">{Number(b.totalAmount) || 0}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                    No confirmed bookings found for the selected timeframe.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  )
}

export function BoardingRevenueView({ bookings, startDate, endDate, onStartDateChange, onEndDateChange }: any) {
  const [activeTab, setActiveTab] = useState("all")
  const [isExporting, setIsExporting] = useState(false)
  const reportRef = useRef<HTMLDivElement>(null)

  // Filter by date
  const filteredByDate = bookings.filter((b: any) => {
    if (!b.bookedAt) return false;
    const bDate = new Date(b.bookedAt).getTime();
    const sDate = startDate ? new Date(startDate).getTime() : 0;
    const eDate = endDate ? new Date(endDate).getTime() + 86400000 : Infinity;
    return bDate >= sDate && bDate <= eDate;
  });

  // Then filter by guest house
  const displayBookings = activeTab === "all" 
    ? filteredByDate 
    : filteredByDate.filter((b: any) => b.guestHouse === activeTab);

  const totalRevenue = displayBookings.reduce((sum: number, b: any) => sum + (Number(b.totalAmount) || 0), 0);

  const downloadExcel = () => {
    const headers = ["ID", "Guest Name", "Guest ID", "Guest House", "Room", "Date", "Amount"];
    const rows = displayBookings.map((b: any) => [
      b.displayBookingId || b.id,
      `"${b.guestName || ""}"`,
      b.guestId || "",
      b.guestHouse || "N/A",
      b.roomNumber || "N/A",
      b.bookedAt ? format(new Date(b.bookedAt), "yyyy-MM-dd") : "",
      b.totalAmount || 0
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n" + rows.map((r: any) => r.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `boarding_revenue_${activeTab}_${startDate}_to_${endDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const [selectedBooking, setSelectedBooking] = useState<any>(null);

  return (
    <div className={`max-w-6xl mx-auto pb-10 ${isExporting ? 'export-pdf-mode' : ''}`} ref={reportRef}>
      {selectedBooking && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9999] flex items-center justify-center p-4">
          <Card className="w-full max-w-lg bg-white rounded-xl shadow-2xl relative overflow-hidden">
            <button onClick={() => setSelectedBooking(null)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors">
              <X size={24} />
            </button>
            <CardHeader className="bg-[#002060] text-white py-6">
              <CardTitle className="text-xl">Boarding Detail View</CardTitle>
              <p className="text-blue-100 text-xs mt-1">ID: {selectedBooking.displayBookingId || `#${selectedBooking.id}`}</p>
            </CardHeader>
            <CardContent className="p-6">
              <div className="flex justify-between mb-6 pb-4 border-b">
                <div>
                  <p className="text-gray-500 text-[10px] uppercase font-bold tracking-widest mb-1">Guest Details</p>
                  <p className="font-bold text-gray-800 text-lg">{selectedBooking.guestName}</p>
                  <p className="text-gray-600 text-sm">{selectedBooking.guestHouse} - Room {selectedBooking.roomNumber}</p>
                </div>
                <div className="text-right">
                  <p className="text-gray-500 text-[10px] uppercase font-bold tracking-widest mb-1">Stay Duration</p>
                  <p className="font-bold text-[#002060] text-lg">{selectedBooking.numberOfDays} Day(s)</p>
                </div>
              </div>
              <div className="space-y-3">
                <p className="text-gray-500 text-[10px] uppercase font-bold tracking-widest mb-2">Itemised Billing</p>
                <Table className="text-xs">
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="h-8 py-0">Item</TableHead>
                      <TableHead className="h-8 py-0 text-right">Price</TableHead>
                      <TableHead className="h-8 py-0 text-right">GST</TableHead>
                      <TableHead className="h-8 py-0 text-right font-bold">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {selectedBooking.mealItems?.map((m: any, idx: number) => (
                      <TableRow key={idx}>
                        <TableCell className="py-2">{m.name}</TableCell>
                        <TableCell className="text-right py-2">₹{(m.basePrice || 0).toFixed(2)}</TableCell>
                        <TableCell className="text-right py-2">₹{(m.gstAmount || 0).toFixed(2)}</TableCell>
                        <TableCell className="text-right py-2 font-medium">₹{(m.total || 0).toFixed(2)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <div className="mt-6 pt-4 border-t space-y-2">
                <div className="flex justify-between text-xs text-gray-600">
                  <span>Daily Total Items Subtotal:</span>
                  <span>₹{(Number(selectedBooking.subtotal) / (selectedBooking.numberOfDays || 1)).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xs font-bold text-gray-800">
                  <span>Total (for {selectedBooking.numberOfDays} days):</span>
                  <span className="text-lg text-[#002060]">₹ {Number(selectedBooking.totalAmount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2 py-1 rounded">
                  <span>Included Total GST:</span>
                  <span>₹ {Number(selectedBooking.gstTotal).toFixed(2)}</span>
                </div>
              </div>
              <Button onClick={() => setSelectedBooking(null)} className="w-full mt-6 bg-[#002060] hover:bg-[#003090] text-white h-12 rounded-lg font-bold">
                Close View
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
      <Card id="boarding-revenue-container" className={`rounded-sm bg-white shadow-sm md:p-8 relative ${isExporting ? 'p-0 shadow-none border-none' : 'p-6 border'}`}>
        <div className={`flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4 no-print ${isExporting ? 'hidden' : ''}`}>
          <div>
            <h2 className="text-xl font-bold text-gray-800">Boarding Revenue</h2>
            <p className="text-gray-500 text-sm mt-1">Review revenue from food &amp; services provided during stay.</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto items-center">
             <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-600">From</span>
                <input 
                  type="date" 
                  value={startDate} 
                  onChange={(e) => onStartDateChange(e.target.value)}
                  className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-[#002060] text-sm"
                />
             </div>
             <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-600">To</span>
                <input 
                  type="date" 
                  value={endDate} 
                  onChange={(e) => onEndDateChange(e.target.value)}
                  className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-[#002060] text-sm"
                />
             </div>
          </div>
        </div>

        <div className={`flex items-center justify-between no-print mb-6 border-b border-gray-100 pb-4 ${isExporting ? 'hidden' : ''}`}>
           <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full sm:w-auto">
            <TabsList className="bg-gray-50/50 p-1 rounded-sm w-full sm:w-auto overflow-x-auto">
              <TabsTrigger value="all" className="px-4 py-2 text-sm rounded-sm data-[state=active]:shadow-sm">All Houses</TabsTrigger>
              <TabsTrigger value="Mohan Nagar" className="px-4 py-2 text-sm rounded-sm data-[state=active]:shadow-sm">Mohan Nagar</TabsTrigger>
              <TabsTrigger value="Stainless House" className="px-4 py-2 text-sm rounded-sm data-[state=active]:shadow-sm">Stainless House</TabsTrigger>
            </TabsList>
          </Tabs>

          <Button onClick={downloadExcel} variant="outline" className="gap-2 border-gray-300 text-gray-700 h-9 px-3">
            <Download size={16} /> <span className="hidden sm:inline">Export</span>
          </Button>
        </div>

        <div className={`bg-emerald-50 border border-emerald-100 rounded-lg p-5 mb-6 flex justify-between items-center shadow-sm ${isExporting ? 'border-none shadow-none bg-white px-0 py-2 mb-2' : ''} print:bg-white print:border-none print:shadow-none print:px-0 print:py-2 print:mb-2`}>
           <div className={`flex ${isExporting ? 'items-center gap-4' : 'flex-col'} print:flex-row print:items-center print:gap-4`}>
             <h3 className="text-sm font-semibold text-emerald-600 uppercase tracking-wider mb-1 print:mb-0">Total Boarding Revenue:</h3>
             <p className={`font-bold text-emerald-800 ${isExporting ? 'text-2xl' : 'text-3xl'} print:text-2xl`}>₹ {totalRevenue.toLocaleString('en-IN')}</p>
           </div>
           <div className={`h-12 w-12 bg-white rounded-full flex items-center justify-center text-emerald-600 shadow-sm border border-emerald-50 ${isExporting ? 'hidden' : 'print:hidden'}`}>
             <UtensilsCrossed size={24} />
           </div>
        </div>

        <div className="overflow-hidden border border-gray-200 rounded-sm">
          <Table className="print:text-sm text-black">
            <TableHeader className="bg-gray-50 text-black">
              <TableRow>
                <TableHead className="font-bold text-gray-800">Date</TableHead>
                <TableHead className="font-bold text-gray-800">Guest Name</TableHead>
                <TableHead className="font-bold text-gray-800">Guest House</TableHead>
                <TableHead className="font-bold text-gray-800">Room</TableHead>
                <TableHead className="font-bold text-gray-800">Items</TableHead>
                <TableHead className="text-right font-bold text-gray-800">Amount (₹)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {displayBookings.length > 0 ? (
                displayBookings.map((b: any, idx: number) => (
                  <TableRow key={b.id || b._id || idx}>
                    <TableCell className="text-xs whitespace-nowrap">{b.bookedAt ? format(new Date(b.bookedAt), "dd MMM yyyy") : ""}</TableCell>
                    <TableCell>
                      <div className="font-medium text-gray-800">{b.guestName}</div>
                      <div className="text-[10px] text-gray-400 font-mono uppercase">{b.displayBookingId || `#${b.id}`}</div>
                    </TableCell>
                    <TableCell className="text-xs">{b.guestHouse}</TableCell>
                    <TableCell className="text-xs font-semibold">{b.roomNumber}</TableCell>
                    <TableCell>
                      <div className="max-w-[200px] text-[10px] text-gray-600 leading-tight">
                        {b.mealItems?.map((m: any) => m.name).join(", ") || "—"}
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-bold text-emerald-700">{Number(b.totalAmount).toFixed(2)}</TableCell>
                    <TableCell className="text-right">
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="h-8 w-8 p-0 text-[#002060] hover:bg-blue-50"
                        onClick={() => setSelectedBooking(b)}
                      >
                        <Eye size={16} />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                    No boarding revenue records found for this selection.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  )
}

export function GSTReportView({ roomBookings, boardingBookings, startDate, endDate, onStartDateChange, onEndDateChange }: any) {
  const [activeTab, setActiveTab] = useState("all")
  const scrollRef = useRef<HTMLDivElement>(null)
  
  // Grab-to-scroll implementation
  const [isDown, setIsDown] = useState(false)
  const [startX, setStartX] = useState(0)
  const [scrollLeft, setScrollLeft] = useState(0)

  const handleMouseDown = (e: any) => {
    if (!scrollRef.current) return
    setIsDown(true)
    setStartX(e.pageX - scrollRef.current.offsetLeft)
    setScrollLeft(scrollRef.current.scrollLeft)
  }

  const handleMouseLeaveAndUp = () => {
    setIsDown(false)
  }

  const handleMouseMove = (e: any) => {
    if (!isDown || !scrollRef.current) return
    e.preventDefault()
    const x = e.pageX - scrollRef.current.offsetLeft
    const walk = (x - startX) * 2 // scroll-fast factor
    scrollRef.current.scrollLeft = scrollLeft - walk
  }
  
  // Combine all data for reporting
  const combinedData = [
    ...roomBookings.map((b: any) => ({
      id: b.displayBookingId || b.id,
      date: b.createdAt || b.bookedAt,
      guestName: b.guestName,
      type: 'Room Stay',
      roomGst: (Number(b.totalAmount) || 0) * 0.12, // Estimate 12%
      boardingGst: 0,
      totalGst: (Number(b.totalAmount) || 0) * 0.12
    })),
    ...boardingBookings.map((b: any) => ({
      id: b.displayBookingId || b.id,
      date: b.bookedAt,
      guestName: b.guestName,
      type: 'Boarding Food',
      roomGst: 0,
      boardingGst: Number(b.gstTotal) || 0,
      totalGst: Number(b.gstTotal) || 0
    }))
  ];

  const filteredData = combinedData.filter(d => {
    if (!d.date) return false;
    const itemDate = new Date(d.date).getTime();
    const sDate = startDate ? new Date(startDate).getTime() : 0;
    const eDate = endDate ? new Date(endDate).getTime() + 86400000 : Infinity;
    
    const matchesDate = itemDate >= sDate && itemDate <= eDate;
    const matchesTab = activeTab === "all" || (activeTab === "room" && d.type === "Room Stay") || (activeTab === "boarding" && d.type === "Boarding Food");
    
    return matchesDate && matchesTab;
  }).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const totalRoomGst = filteredData.filter(d => d.type === 'Room Stay').reduce((sum, d) => sum + d.roomGst, 0);
  const totalBoardingGst = filteredData.filter(d => d.type === 'Boarding Food').reduce((sum, d) => sum + d.boardingGst, 0);
  const grandTotalGst = totalRoomGst + totalBoardingGst;

  return (
    <div className="max-w-6xl mx-auto pb-10">
      <Card className="rounded-sm bg-white shadow-sm p-6 border">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4 border-b pb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-800">GST Transaction Report</h2>
            <p className="text-gray-500 text-sm mt-1 text-blue-600 font-medium tracking-tight">Consolidated Tax Summary for Rooms &amp; Food</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 items-center">
             <div className="flex flex-col gap-1">
                <span className="text-[10px] uppercase font-bold text-gray-400">Filter Period</span>
                <div className="flex items-center gap-2">
                  <input type="date" value={startDate} onChange={(e) => onStartDateChange(e.target.value)} className="text-xs border p-2 rounded bg-gray-50 focus:ring-1 focus:ring-blue-500" />
                  <span className="text-gray-400">-</span>
                  <input type="date" value={endDate} onChange={(e) => onEndDateChange(e.target.value)} className="text-xs border p-2 rounded bg-gray-50 focus:ring-1 focus:ring-blue-500" />
                </div>
             </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 mb-8">
           <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-blue-50/50 p-4 border border-blue-100 rounded-lg">
                <p className="text-[10px] text-blue-600 font-bold uppercase tracking-widest mb-1">Room GST</p>
                <p className="text-xl font-bold text-[#002060]">₹ {totalRoomGst.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</p>
              </div>
              <div className="bg-emerald-50/50 p-4 border border-emerald-100 rounded-lg">
                <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-widest mb-1">Boarding GST</p>
                <p className="text-xl font-bold text-emerald-800">₹ {totalBoardingGst.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</p>
              </div>
              <div className="bg-[#002060] p-4 border border-transparent rounded-lg shadow-md text-white">
                <p className="text-[10px] text-blue-100 font-bold uppercase tracking-widest mb-1">Total GST</p>
                <p className="text-xl font-bold">₹ {grandTotalGst.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</p>
              </div>
           </div>
           
           <div className="flex items-end">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full sm:w-auto">
                <TabsList className="bg-gray-100/50 p-1 rounded-md h-auto">
                  <TabsTrigger value="all" className="px-4 py-2 text-xs rounded-sm">All GST</TabsTrigger>
                  <TabsTrigger value="room" className="px-4 py-2 text-xs rounded-sm">Room Stay GST</TabsTrigger>
                  <TabsTrigger value="boarding" className="px-4 py-2 text-xs rounded-sm">Boarding Food GST</TabsTrigger>
                </TabsList>
              </Tabs>
           </div>
        </div>

        <div 
          ref={scrollRef}
          onMouseDown={handleMouseDown}
          onMouseLeave={handleMouseLeaveAndUp}
          onMouseUp={handleMouseLeaveAndUp}
          onMouseMove={handleMouseMove}
          className="overflow-x-auto border rounded-sm cursor-grab active:cursor-grabbing select-none"
        >
          <Table className="text-xs min-w-[800px]">
            <TableHeader className="bg-gray-50 pointer-events-none">
              <TableRow>
                <TableHead className="font-bold text-gray-700">Date</TableHead>
                <TableHead className="font-bold text-gray-700">Booking ID/Ref</TableHead>
                <TableHead className="font-bold text-gray-700">Particulars</TableHead>
                <TableHead className="text-right font-bold text-[#002060]">Room GST</TableHead>
                <TableHead className="text-right font-bold text-emerald-600">Boarding GST</TableHead>
                <TableHead className="text-right font-bold bg-gray-50">Total Tax</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.length > 0 ? (
                filteredData.map((d, index) => (
                  <TableRow key={index} className="hover:bg-gray-50/50 transition-colors">
                    <TableCell className="py-3 whitespace-nowrap font-medium text-gray-500">{d.date ? format(new Date(d.date), "dd MMM yyyy") : ""}</TableCell>
                    <TableCell className="py-3 font-mono uppercase text-[10px] text-blue-600 font-bold">{d.id}</TableCell>
                    <TableCell className="py-3">
                       <div className="font-bold text-gray-800">{d.type}</div>
                       <div className="text-[10px] text-gray-400 font-medium uppercase tracking-tighter">{d.guestName}</div>
                    </TableCell>
                    <TableCell className="text-right py-3 text-blue-600 font-medium">{d.roomGst > 0 ? `₹${d.roomGst.toFixed(2)}` : "—"}</TableCell>
                    <TableCell className="text-right py-3 text-emerald-600 font-medium">{d.boardingGst > 0 ? `₹${d.boardingGst.toFixed(2)}` : "—"}</TableCell>
                    <TableCell className="text-right py-3 font-bold bg-gray-50/30 text-gray-900">₹ {d.totalGst.toFixed(2)}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                   <TableCell colSpan={6} className="text-center py-20 text-gray-400 italic bg-gray-50/30">
                      <div className="flex flex-col items-center gap-2">
                        <Info size={32} className="text-gray-200" />
                        <span>No tax records found for the selected {activeTab === 'all' ? 'period' : activeTab + ' category'}.</span>
                      </div>
                   </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <p className="mt-4 text-[10px] text-gray-400 flex items-center gap-1">
          <Info size={10} /> Tip: Click and drag the table horizontally to view more details on smaller screens.
        </p>
      </Card>
    </div>
  )
}
