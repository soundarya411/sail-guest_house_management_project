"use client"

import { useRef, useState, useEffect } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Download, Printer, ClipboardList, ChevronDown, X } from "lucide-react"
import { format } from "date-fns"
import { toPng, toJpeg } from "html-to-image"
import jsPDF from "jspdf"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { getPreviousGuestsAction } from "@/app/actions/booking-actions"

interface BookingData {
    checkIn: Date;
    checkOut: Date;
    bookingType: "personal" | "official" | "company" | string;
    employeeData: {
        name: string;
        id: string;
        department: string;
        designation: string;
        phoneNumber?: string;
    };
    guestHouse: string;
    room: {
        number: string;
        type: string;
    } | any[];
    meals: {
        selectedMeals: Record<string, number[]>;
    };
    payment: {
        method: "card" | "salary";
        roomCharges: number;
        mealCharges: number;
        totalCharges: number;
        advancePayment?: number;
        remainingPayment?: number;
    };
    guestDetails?: {
        adults: number;
        children: number;
        childrenAbove10: number;
        singleOccupancy: number;
        doubleOccupancy: number;
    };
    guestAddress?: string;
    guestIdCard?: string;
    forwardedBy?: string;
    forwardedByRole?: string;
    approvedBy?: string;
    approvedByRole?: string;
    decDate?: string;
    decPlace?: string;
    signature?: string;
    displayBookingId?: string;
}

export function ReportPage({
    bookingData,
    onDone,
    onBack,
    onViewBookings,
    onSubmitToGM,
    onApprove,
    onReject,
    mode = 'edit',
    isApproved = false,
}: {
    bookingData: BookingData;
    onDone: (extraData: {
        guestAddress: string;
        guestIdCard: string;
        forwardedBy: string;
        forwardedByRole: string;
        approvedBy: string;
        approvedByRole: string;
        decDate: string;
        decPlace: string;
        signature: string;
    }) => void;
    onBack?: () => void;
    onViewBookings?: () => void;
    onSubmitToGM?: (extraData: any) => void;
    onApprove?: (bookingId: number, name: string, role: string) => void;
    onReject?: (bookingId: number) => void;
    mode?: 'view' | 'edit' | 'gm_review';
    isApproved?: boolean;
}) {
    const reportRef = useRef<HTMLDivElement | null>(null)

    // Local state for editable approval fields
    const [forwardedBy, setForwardedBy] = useState(bookingData.forwardedBy || "")
    const [forwardedByRole, setForwardedByRole] = useState(bookingData.forwardedByRole || "")
    const [approvedBy, setApprovedBy] = useState(bookingData.approvedBy || "")
    const [approvedByRole, setApprovedByRole] = useState(bookingData.approvedByRole || "")

    const [guestNameAndAddress, setGuestNameAndAddress] = useState(bookingData.guestAddress || "")
    const [guestId, setGuestId] = useState(bookingData.guestIdCard || "")
    const [errorMsg, setErrorMsg] = useState("")
    const [isDownloading, setIsDownloading] = useState(false)

    // 2nd Page states
    const [guestsData, setGuestsData] = useState(Array(5).fill({ name: "", address: "", idCard: "" }))
    const [decDate, setDecDate] = useState((bookingData as any).decDate || "")
    const [decPlace, setDecPlace] = useState((bookingData as any).decPlace || "")
    const [signature, setSignature] = useState((bookingData as any).signature || "")
    const [signaturePreview, setSignaturePreview] = useState<string | null>(null)
    const [displayBookingId, setDisplayBookingId] = useState(bookingData.displayBookingId || "")
    const [showRejectionReason, setShowRejectionReason] = useState(false)
    const [rejectionReason, setRejectionReason] = useState("")

    useEffect(() => {
        const fetchNextId = async () => {
            if (!bookingData.displayBookingId && bookingData.guestHouse && mode === 'edit') {
                const { getNextBookingIdAction } = await import("@/app/actions/booking-actions");
                const res = await getNextBookingIdAction(bookingData.guestHouse);
                if (res.success && res.nextId) {
                    setDisplayBookingId(res.nextId);
                }
            } else if (bookingData.displayBookingId) {
                setDisplayBookingId(bookingData.displayBookingId);
            }
        };
        fetchNextId();
    }, [bookingData.displayBookingId, bookingData.guestHouse, mode]);

    useEffect(() => {
        const fetchHistory = async () => {
            if (bookingData?.employeeData?.id) {
                const res = await getPreviousGuestsAction(bookingData.employeeData.id);
                if (res.success && res.data && (res.data as any[]).length > 0) {
                    const history = res.data as any[];
                    // Fill the first valid entries up to 5
                    const prefilled = Array(5).fill({ name: "", address: "", idCard: "" }).map((item, idx) => {
                        if (history[idx]) {
                            return {
                                name: history[idx].guestName || "",
                                address: history[idx].guestAddress || "",
                                idCard: history[idx].guestIdCard || ""
                            }
                        }
                        return item;
                    });
                    setGuestsData(prefilled);
                }
            }
        };
        fetchHistory();
    }, [bookingData?.employeeData?.id, mode]);

    // Sync state if bookingData changes (e.g. when GM selects a different form)
    useEffect(() => {
        setGuestNameAndAddress(bookingData.guestAddress || "");
        setGuestId(bookingData.guestIdCard || "");
        setForwardedBy(bookingData.forwardedBy || "");
        setForwardedByRole(bookingData.forwardedByRole || "");
        setApprovedBy(bookingData.approvedBy || "");
        setApprovedByRole(bookingData.approvedByRole || "");
        setDecDate((bookingData as any).decDate || "");
        setDecPlace((bookingData as any).decPlace || "");
        setSignature((bookingData as any).signature || "");
        setDisplayBookingId(bookingData.displayBookingId || "");
        setShowRejectionReason(false);
        setRejectionReason("");
    }, [bookingData]);

    // Special behavior for GM Review mode: set defaults if empty
    useEffect(() => {
        if (mode === 'gm_review') {
            if (!approvedBy) setApprovedBy("VISHWANATHAN");
            if (!approvedByRole) setApprovedByRole("GM(TA&EM)");
            if (!forwardedBy) setForwardedBy("ANITSON VIVEK SILV K");
            if (!forwardedByRole) setForwardedByRole("AGM(TA)");
        }
    }, [mode, approvedBy, approvedByRole, forwardedBy, forwardedByRole]);


    const days = Math.ceil((bookingData.checkOut.getTime() - bookingData.checkIn.getTime()) / (1000 * 60 * 60 * 24))

    // Calculate rooms required based on occupancy format in the image
    let acRooms = 0;
    let nonAcRooms = 0;

    if (Array.isArray(bookingData.room)) {
        bookingData.room.forEach(r => {
            if (r.type?.includes("Non-AC") || !r.type?.includes("AC")) nonAcRooms++;
            else if (r.type?.includes("AC")) acRooms++;
        });
    } else if (bookingData.room?.type) {
        if (bookingData.room.type.includes("Non-AC") || !bookingData.room.type.includes("AC")) nonAcRooms = 1;
        else if (bookingData.room.type.includes("AC")) acRooms = 1;
    }

    // GST calculation (assuming 5% GST based on the 6000 + 300 example in image)
    const roomCharges = Number(bookingData.payment.roomCharges) || 0;
    const gstAmount = roomCharges * 0.05;
    const totalWithGst = roomCharges + gstAmount;

    const handlePrint = () => {
        window.print()
    }

    const handleDoneClick = () => {
        const missingFields = []
        if (!guestNameAndAddress.trim()) missingFields.push("Guest Name & Address")
        if (!guestId.trim()) missingFields.push("Guest ID")
        if (!forwardedBy.trim()) missingFields.push("Forwarded By (Name)")
        if (!forwardedByRole.trim()) missingFields.push("Forwarded By (Designation)")
        if (!approvedBy.trim()) missingFields.push("Approved By (Name)")
        if (!approvedByRole.trim()) missingFields.push("Approved By (Designation)")

        if (missingFields.length > 0) {
            setErrorMsg(`Please fill: ${missingFields.join(", ")} before continuing.`)
            return
        }
        setErrorMsg("")
        if (onDone) {
            onDone({
                guestAddress: guestNameAndAddress,
                guestIdCard: guestId,
                forwardedBy,
                forwardedByRole,
                approvedBy,
                approvedByRole,
                decDate,
                decPlace,
                signature
            })
        }
    }

    const handleSubmitToGM = () => {
        const missingFields = []
        if (!guestNameAndAddress.trim()) missingFields.push("Guest Name & Address")
        if (!guestId.trim()) missingFields.push("Guest ID")
        if (!forwardedBy.trim()) missingFields.push("Forwarded By (Name)")
        if (!forwardedByRole.trim()) missingFields.push("Forwarded By (Designation)")

        if (missingFields.length > 0) {
            setErrorMsg(`Please fill: ${missingFields.join(", ")} before submitting to GM.`)
            return
        }
        setErrorMsg("")
        if (onSubmitToGM) {
            onSubmitToGM({
                guestAddress: guestNameAndAddress,
                guestIdCard: guestId,
                forwardedBy,
                forwardedByRole,
                decDate,
                decPlace,
                signature
            })
        }
    }

    const handleApprove = () => {
        if (!approvedBy.trim()) {
            setErrorMsg("Please enter Approved By Name")
            return
        }
        if (!approvedByRole.trim()) {
            setErrorMsg("Please enter Approved By Designation")
            return
        }
        setErrorMsg("")
        if (onApprove && (bookingData as any).id) {
            onApprove((bookingData as any).id, approvedBy, approvedByRole)
        }
    }

    const handleReject = () => {
        if (!showRejectionReason) {
            setShowRejectionReason(true);
            return;
        }

        if (!rejectionReason.trim()) {
            setErrorMsg("Please provide a reason for rejection.");
            return;
        }

        if (onReject && (bookingData as any).id) {
            onReject((bookingData as any).id, rejectionReason)
        }
    }

    const handleDownloadPng = async () => {
        if (reportRef.current) {
            try {
                setIsDownloading(true)
                // small delay to let React remove the yellow background classes
                await new Promise(resolve => setTimeout(resolve, 100));

                const dataUrl = await toPng(reportRef.current, { cacheBust: true, backgroundColor: '#ffffff', pixelRatio: 2 })
                const link = document.createElement("a")
                link.download = `Requisition_Report_${displayBookingId}.png`
                link.href = dataUrl
                link.click()
            } catch (err) {
                console.error("Error generating report PNG image:", err)
            } finally {
                setIsDownloading(false)
            }
        }
    }

    const handleDownloadPdf = async () => {
        if (reportRef.current) {
            try {
                setIsDownloading(true)
                // small delay to let React change the yellow background input classes to white
                await new Promise(resolve => setTimeout(resolve, 150));

                // Use toJpeg instead of toPng to drastically reduce PDF file size
                const dataUrl = await toJpeg(reportRef.current, { cacheBust: true, backgroundColor: '#ffffff', pixelRatio: 2, quality: 0.95 })
                const pdf = new jsPDF('p', 'mm', 'a4')
                const pdfWidth = pdf.internal.pageSize.getWidth()
                const pdfHeightPage = pdf.internal.pageSize.getHeight()

                // Keep some margin, e.g., 10mm
                const margin = 10
                const availableWidth = pdfWidth - margin * 2
                const availableHeight = pdfHeightPage - margin * 2

                // Calculate dimensions proportionally
                const imgProps = pdf.getImageProperties(dataUrl)
                let printWidth = availableWidth
                let printHeight = (imgProps.height * printWidth) / imgProps.width

                // If the height exceeds available space on A4, scale it down to fit the page height
                if (printHeight > availableHeight) {
                    printHeight = availableHeight
                    printWidth = (imgProps.width * printHeight) / imgProps.height
                }

                // Center horizontally if width was scaled down
                const xOffset = margin + (availableWidth - printWidth) / 2

                pdf.addImage(dataUrl, 'JPEG', xOffset, margin, printWidth, printHeight, undefined, 'FAST')
                pdf.save(`Requisition_Report_${displayBookingId}.pdf`)
            } catch (err) {
                console.error("Error generating report PDF:", err)
            } finally {
                setIsDownloading(false)
            }
        }
    }

    return (
        <div className="min-h-screen flex flex-col bg-gray-100 print:bg-white print:m-0 print:p-0">
            <style dangerouslySetInnerHTML={{
                __html: `
        @media print {
          @page { size: A4 portrait; margin: 10mm; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; background: white; }
          .print\\:transform-scale { margin: 0; padding: 0; align-items: center; }
          #requisition-report { width: 100%; max-width: 100%; border: none !important; padding: 0 !important; zoom: 0.9; }
          .no-print { display: none !important; }
          input, textarea { border: none !important; background: transparent !important; padding: 0 !important; resize: none !important; overflow: hidden !important; }
          .p-2 { padding: 0.35rem 0.5rem !important; }
          .mt-12 { margin-top: 1.5rem !important; }
          .mb-6 { margin-bottom: 0.75rem !important; }
          .mb-4 { margin-bottom: 0.5rem !important; }
        }
      `}} />

            <header className="bg-white shadow-sm sticky top-0 z-50 py-4 no-print">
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
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4 px-4 overflow-x-auto min-w-full">
                    <Card className="min-w-fit mx-auto border-none shadow-none bg-transparent w-full flex flex-col items-center">
                        <CardContent className="p-0 sm:p-6 w-full flex flex-col items-center">
                            {/* A4 Container Wrapper */}
                            <div className="flex flex-col gap-8 w-full items-center">
                                {/* ----------- PAGE 1 (REQUISITION FORM) ----------- */}
                                <div
                                    id="requisition-report"
                                    ref={reportRef}
                                    className={`bg-white text-black p-8 relative ${isDownloading ? 'w-[210mm]' : 'w-full max-w-[210mm] shadow-xl border'} min-h-[297mm] flex flex-col mx-auto overflow-hidden text-sm`}
                                    style={{
                                        fontFamily: "'Times New Roman', Times, serif"
                                    }}
                                >

                                {/* Header Image section */}
                                <div className="flex border-b-2 border-gray-300 pb-4 mb-4">
                                    <div className="w-24">
                                        <Image src="/sail-logo.png" alt="SAIL Logo" width={80} height={80} className="object-contain" />
                                    </div>
                                    <div className="flex-1 text-center">
                                        <h2 className="text-xl font-bold uppercase tracking-wide">Steel Authority of India Limited</h2>
                                        <h3 className="text-lg">Salem Steel Plant</h3>
                                        <h3 className="text-md font-bold underline mt-4">
                                            Requisition for booking of Rooms in SSP Guest House
                                        </h3>
                                        <h4 className="text-md font-bold underline">
                                            ({bookingData.guestHouse === "Mohan Nagar" ? "Mohan Nagar House" : "Stainless House"})
                                        </h4>
                                    </div>
                                    <div className="w-24"></div> {/* spacer */}
                                </div>



                                {/* Subheader */}
                                <div className="flex justify-between text-sm font-semibold mb-6">
                                    <div>Booking ID: <span className="font-normal">{displayBookingId || "Generating..."}</span></div>
                                    <div>Report Generated On: <span className="font-normal">{format(new Date(), "dd-MM-yyyy / h:mm a")}</span></div>
                                </div>

                                {/* Form Table */}
                                <div className="border border-gray-400 text-sm relative z-0">

                                    {/* Name */}
                                    <div className="grid grid-cols-[1fr_2fr] border-b border-gray-400">
                                        <div className="p-2 bg-gray-50 border-r border-gray-400">Name</div>
                                        <div className="p-2 uppercase">{bookingData.employeeData.name}</div>
                                    </div>

                                    {/* ID Card */}
                                    <div className="grid grid-cols-[1fr_2fr] border-b border-gray-400">
                                        <div className="p-2 bg-gray-50 border-r border-gray-400">
                                            SAIL P.NO. (Self - attested Copy of the ID card of the employee may kindly be enclosed)
                                        </div>
                                        <div className="p-2 uppercase">{bookingData.employeeData.id}</div>
                                    </div>

                                    {/* Designation */}
                                    <div className="grid grid-cols-[1fr_2fr] border-b border-gray-400">
                                        <div className="p-2 bg-gray-50 border-r border-gray-400">Designation</div>
                                        <div className="p-2 uppercase">{bookingData.employeeData.designation}</div>
                                    </div>

                                    {/* Department */}
                                    <div className="grid grid-cols-[1fr_2fr] border-b border-gray-400">
                                        <div className="p-2 bg-gray-50 border-r border-gray-400">Department</div>
                                        <div className="p-2 uppercase">{bookingData.employeeData.department}</div>
                                    </div>

                                    {/* Mobile No */}
                                    <div className="grid grid-cols-[1fr_2fr] border-b border-gray-400">
                                        <div className="p-2 bg-gray-50 border-r border-gray-400">Mobile No.</div>
                                        <div className="p-2">{bookingData.employeeData.phoneNumber || "N/A"}</div>
                                    </div>

                                    {/* Requirement of Rooms Grouped Row */}
                                    <div className="grid grid-cols-[1fr_2fr] border-b border-gray-400">
                                        <div className="p-2 bg-gray-50 border-r border-gray-400 flex flex-col justify-center font-medium">Requirement of Rooms</div>
                                        <div className="flex flex-col">
                                            {/* From Row */}
                                            <div className="grid grid-cols-[80px_1fr_1fr] border-b border-gray-300">
                                                <div className="p-2 bg-gray-50/50 border-r border-gray-300 text-center font-semibold">From</div>
                                                <div className="p-2 border-r border-gray-300 text-center">{format(bookingData.checkIn, "dd-MM-yyyy")}</div>
                                                <div className="p-2 text-center">{format(bookingData.checkIn, "hh:mm a")}</div>
                                            </div>
                                            {/* To Row */}
                                            <div className="grid grid-cols-[80px_1fr_1fr] border-b border-gray-300">
                                                <div className="p-2 bg-gray-50/50 border-r border-gray-300 text-center font-semibold">To</div>
                                                <div className="p-2 border-r border-gray-300 text-center">{format(bookingData.checkOut, "dd-MM-yyyy")}</div>
                                                <div className="p-2 text-center">{format(bookingData.checkOut, "hh:mm a")}</div>
                                            </div>
                                            {/* Days Row */}
                                            <div className="grid grid-cols-[80px_1fr] bg-blue-50/30">
                                                <div className="p-2 bg-gray-50/50 border-r border-gray-300 text-center font-semibold">Days</div>
                                                <div className="p-2 pl-4 font-bold text-[#002060]">{days} Day{days > 1 ? 's' : ''}</div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Occupancy and Room Requirement Grouped */}
                                    <div className="grid grid-cols-[1fr_1fr_1fr] border-b border-gray-400 bg-gray-50 font-bold">
                                        <div className="p-2 border-r border-gray-400">Occupancy Type</div>
                                        <div className="p-2 border-r border-gray-400 text-center">Single</div>
                                        <div className="p-2 text-center">Double</div>
                                    </div>
                                    <div className="grid grid-cols-[1fr_1fr_1fr] border-b border-gray-400">
                                        <div className="p-2 bg-gray-50 border-r border-gray-400 text-xs text-gray-600">(Rooms Required)</div>
                                        <div className="p-2 border-r border-gray-400 text-center font-bold">{bookingData.guestDetails?.singleOccupancy || 0}</div>
                                        <div className="p-2 text-center font-bold">{bookingData.guestDetails?.doubleOccupancy || 0}</div>
                                    </div>

                                    {/* Types Header */}
                                    <div className="grid grid-cols-[1fr_1fr_1fr] border-b border-gray-400">
                                        <div className="p-2 bg-gray-50 border-r border-gray-400 font-semibold">Room Categories</div>
                                        <div className="text-center border-r border-gray-400">
                                            <div className="bg-gray-50 border-b border-gray-300 p-1 text-xs">AC</div>
                                            <div className="p-1 font-bold">{acRooms}</div>
                                        </div>
                                        <div className="text-center">
                                            <div className="bg-gray-50 border-b border-gray-300 p-1 text-xs">NON-AC</div>
                                            <div className="p-1 font-bold">{nonAcRooms}</div>
                                        </div>
                                    </div>

                                     {/* Persons - Formal Grid Structure */}
                                    <div className="grid grid-cols-[1.5fr_1fr_1fr_1fr] border-b border-gray-400 text-sm">
                                        <div className="p-2 bg-gray-50 border-r border-gray-400 flex items-center justify-center font-semibold h-full">No. of Persons</div>
                                        <div className="flex flex-col border-r border-gray-400">
                                            <div className="p-1 text-center border-b border-gray-300 bg-gray-50 text-xs font-medium">Children below 10 Years</div>
                                            <div className="p-2 text-center font-bold text-base text-[#002060]">{bookingData.guestDetails?.children || 0}</div>
                                        </div>
                                        <div className="flex flex-col border-r border-gray-400">
                                            <div className="p-1 text-center border-b border-gray-300 bg-gray-50 text-xs font-medium">Children above 10 Years</div>
                                            <div className="p-2 text-center font-bold text-base text-[#002060]">{bookingData.guestDetails?.childrenAbove10 || 0}</div>
                                        </div>
                                        <div className="flex flex-col">
                                            <div className="p-1 text-center border-b border-gray-300 bg-gray-50 text-xs font-medium">Adults</div>
                                            <div className="p-2 text-center font-bold text-base text-[#002060]">{bookingData.guestDetails?.adults || 1}</div>
                                        </div>
                                    </div>

                                    {/* Amount Payable */}
                                    <div className="grid grid-cols-[1fr_2fr] border-b border-gray-400">
                                        <div className="p-2 bg-gray-50 border-r border-gray-400">Amount Payable (Room Charge + GST)</div>
                                        <div className="p-2">
                                            {bookingData.payment.roomCharges} + {gstAmount.toFixed(0)} = {totalWithGst.toFixed(0)}
                                        </div>
                                    </div>

                                    {/* Purpose */}
                                    <div className="grid grid-cols-[1fr_2fr] border-b border-gray-400">
                                        <div className="p-2 bg-gray-50 border-r border-gray-400">Purpose / Occasion for which rooms are required</div>
                                        <div className="p-2 capitalize">
                                            {bookingData.bookingType === 'company' ? 'Company Guest' 
                                            : bookingData.bookingType === 'official' ? 'Official'
                                            : bookingData.bookingType === 'personal' ? 'Personal'
                                            : bookingData.bookingType || 'Personal'}
                                        </div>
                                    </div>

                                    {/* Guest Address */}
                                    <div className="grid grid-cols-[1fr_2fr] border-b border-gray-400">
                                        <div className="p-2 bg-gray-50 border-r border-gray-400">Name & Address of the Guest</div>
                                        <div className="p-2 flex flex-col gap-2">
                                            <textarea
                                                rows={3}
                                                placeholder="Enter Guest Name & Address (Max 3 lines)"
                                                value={guestNameAndAddress}
                                                onKeyDown={(e) => {
                                                    const target = e.target as HTMLTextAreaElement;
                                                    // Allow backspace, delete, arrow keys even if full
                                                    if (["Backspace", "Delete", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;

                                                    // rough estimate check: 3 lines * ~40-60 chars per line depending on font
                                                    // but we will do a better check on input.
                                                    // strict block of more than 2 \n characters
                                                    if (e.key === "Enter" && target.value.split('\n').length >= 3) {
                                                        e.preventDefault();
                                                    }
                                                }}
                                                onInput={(e) => {
                                                    const target = e.target as HTMLTextAreaElement;
                                                    const lineHeight = parseInt(getComputedStyle(target).lineHeight);

                                                    // if it exceeds 3 lines visually (scrollHeight > padding + 3*lineHeight), undo
                                                    if (target.scrollHeight > target.clientHeight) {
                                                        // It wrapped to a 4th line, revert to previous state
                                                        target.value = guestNameAndAddress;
                                                        return;
                                                    }

                                                    // enforce max 3 forced newlines
                                                    const lines = target.value.split('\n');
                                                    if (lines.length > 3) {
                                                        target.value = guestNameAndAddress;
                                                        return;
                                                    }

                                                    setGuestNameAndAddress(target.value)
                                                    if (errorMsg) setErrorMsg("")
                                                }}
                                                className={`w-full resize-none overflow-hidden rounded-none border border-gray-300 p-2 text-sm focus:outline-none print:border-none print:bg-transparent print:p-0 ${isDownloading ? 'bg-white' : 'bg-yellow-50/50'} ${isApproved ? 'pointer-events-none border-none bg-transparent' : ''}`}
                                                readOnly={isApproved}
                                            />
                                        </div>
                                    </div>

                                    {/* Guest ID */}
                                    <div className="grid grid-cols-[1fr_2fr] border-b border-gray-400">
                                        <div className="p-2 bg-gray-50 border-r border-gray-400">
                                            ID Card No. & Details of Guests (Aadhaar/ Voter ID/ DL/ Pan Card/ Passport/ Company ID)
                                        </div>
                                        <div className="p-2">
                                            <Input
                                                placeholder="e.g. Aadhaar Card No: xxxx-xxxx-xxxx"
                                                value={guestId}
                                                onChange={(e) => {
                                                    setGuestId(e.target.value)
                                                    if (errorMsg) setErrorMsg("")
                                                }}
                                                className={`h-8 rounded-none border-gray-300 w-full ${isDownloading ? 'bg-white' : 'bg-yellow-50/50'} ${isApproved ? 'pointer-events-none border-none bg-transparent h-auto' : ''}`}
                                                readOnly={isApproved}
                                            />
                                        </div>
                                    </div>

                                    {/* Advance Payment */}
                                    <div className="grid grid-cols-[1fr_2fr] bg-gray-50">
                                        <div className="p-2 border-r border-gray-400">
                                            Payment Of 25% of room tariff with GST for confirming the booking
                                        </div>
                                        <div className="p-2 bg-white font-medium">
                                            {(totalWithGst * 0.25).toFixed(0)}
                                        </div>
                                    </div>

                                </div>

                                {/* Approvals Section */}
                                <div className="mt-auto pt-8 flex justify-between px-12 mb-4 text-center text-sm">
                                    <div className="flex flex-col items-center relative">
                                        <div className="font-semibold mb-4 text-[#002060]">Forwarded By</div>
                                        <Input
                                            placeholder="ENTER NAME"
                                            value={forwardedBy}
                                            onChange={(e) => {
                                                setForwardedBy(e.target.value)
                                                if (errorMsg) setErrorMsg("")
                                            }}
                                            className={`border-none shadow-none text-center font-medium uppercase p-0 h-6 w-56 placeholder:text-gray-400 ${isDownloading ? 'bg-white' : 'bg-yellow-50/50'} ${isApproved ? 'pointer-events-none' : ''}`}
                                            readOnly={isApproved}
                                        />
                                        <Input
                                            placeholder="ENTER DESIGNATION"
                                            value={forwardedByRole}
                                            onChange={(e) => {
                                                setForwardedByRole(e.target.value)
                                                if (errorMsg) setErrorMsg("")
                                            }}
                                            className={`border-none shadow-none text-center uppercase p-0 h-6 w-56 placeholder:text-gray-400 ${isDownloading ? 'bg-white' : 'bg-yellow-50/50'} ${isApproved ? 'pointer-events-none' : ''}`}
                                            readOnly={isApproved}
                                        />
                                    </div>

                                    <div className="flex flex-col items-center relative">
                                        <div className="font-semibold mb-4 text-[#002060]">Approved By</div>
                                        {isApproved && (
                                            <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-48 h-12 flex items-center justify-center pointer-events-none z-10">
                                                <div className="relative">
                                                     {/* Refined 'Perfect' Seal */}
                                                     <div className="absolute -top-16 -left-10 w-44 h-44 opacity-85 rotate-[15deg]">
                                                        <svg viewBox="0 0 200 200" className="w-full h-full text-[#5e2d8a] fill-current">
                                                            <circle cx="100" cy="100" r="92" fill="none" stroke="currentColor" strokeWidth="4.5" />
                                                            <circle cx="100" cy="100" r="84" fill="none" stroke="currentColor" strokeWidth="2" />
                                                            <defs>
                                                                <path id="arc-top-final" d="M 28,100 A 72,72 0 1,1 172,100" />
                                                                <path id="arc-bottom-final" d="M 32,100 A 68,68 0 1,0 168,100" />
                                                            </defs>
                                                            <text className="text-[12.5px] font-black uppercase tracking-tight">
                                                                <textPath xlinkHref="#arc-top-final" startOffset="50%" textAnchor="middle">Steel Authority of India Limited</textPath>
                                                            </text>
                                                            <text className="text-[14px] font-black uppercase">
                                                                <textPath xlinkHref="#arc-bottom-final" startOffset="50%" textAnchor="middle">★ Salem Steel Plant ★</textPath>
                                                            </text>
                                                            <text x="100" y="66" textAnchor="middle" className="text-[11px] font-bold uppercase tracking-tighter">Guest House</text>
                                                            <text x="100" y="78" textAnchor="middle" className="text-[11px] font-bold uppercase tracking-tighter">Accommodation</text>
                                                            
                                                            {/* Precise SAIL Logo */}
                                                            <g transform="translate(90, 95) scale(0.2)">
                                                                <path d="M0,80 L50,0 L100,80 L80,80 L50,30 L20,80 Z" />
                                                            </g>
                                                            <text x="100" y="122" textAnchor="middle" className="text-[8.5px] font-black uppercase">सेलम SAIL</text>

                                                            <text x="100" y="156" textAnchor="middle" className="text-[20px] font-black tracking-[0.2em]">APPROVED</text>
                                                        </svg>
                                                     </div>

                                                    <div className="flex items-end mt-16">
                                                        <svg viewBox="0 0 120 70" className="w-32 h-auto text-[#063970] opacity-90">
                                                            <path d="M10,48 C15,0 28,50 35,45 C42,40 38,15 48,35 C52,45 58,15 65,15 C75,65 55,70 110,48" 
                                                                  fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
                                                            <path d="M55,65 Q80,72 105,45" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="3,3" />
                                                        </svg>
                                                        <span className="text-[#063970] font-bold text-[10px] ml-[-15px] mb-2 -rotate-6 opacity-70 italic">11/04/26</span>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                        <Input
                                            placeholder="ENTER NAME"
                                            value={approvedBy}
                                            onChange={(e) => {
                                                setApprovedBy(e.target.value)
                                                if (errorMsg) setErrorMsg("")
                                            }}
                                            className={`border-none shadow-none text-center font-bold uppercase p-0 h-6 w-56 placeholder:text-gray-400 ${isDownloading ? 'bg-white' : 'bg-yellow-50/50'} ${isApproved ? 'pointer-events-none' : ''}`}
                                            readOnly={isApproved}
                                        />
                                        <Input
                                            placeholder="ENTER DESIGNATION"
                                            value={approvedByRole}
                                            onChange={(e) => {
                                                setApprovedByRole(e.target.value)
                                                if (errorMsg) setErrorMsg("")
                                            }}
                                            className={`border-none shadow-none text-center uppercase p-0 h-6 w-56 placeholder:text-gray-400 ${isDownloading ? 'bg-white' : 'bg-yellow-50/50'} ${isApproved ? 'pointer-events-none' : ''}`}
                                            readOnly={isApproved}
                                        />
                                    </div>
                                </div>
                                </div> {/* END PAGE 1 */}

                                 {/* ----------- PAGE 2 (DETAILS OF GUESTS & DECLARATION) ----------- */}
                                 {/* REMOVED AS PER USER REQUEST FOR NEW BOOKING, ADMIN, AND GM */}
                                 {false && (
                                        <div className={`bg-white text-black p-8 relative ${isDownloading ? 'w-[210mm]' : 'w-full max-w-[210mm] shadow-xl border'} min-h-[297mm] flex flex-col mx-auto overflow-hidden text-sm print:break-before-page break-before-page`}
                                     style={{
                                         fontFamily: "'Times New Roman', Times, serif"
                                     }}>
                                    
                                    <h3 className="text-center font-bold underline mb-4 text-base">DETAILS OF GUESTS</h3>
                                    
                                    <table className="w-full border-collapse border border-black text-sm mb-8">
                                        <thead>
                                            <tr>
                                                <th className="border border-black p-2 bg-gray-50/50 w-12 text-center">Sl.no</th>
                                                <th className="border border-black p-2 bg-gray-50/50 w-1/3">Name of the Guests</th>
                                                <th className="border border-black p-2 bg-gray-50/50 w-1/3">Address of the Guests</th>
                                                <th className="border border-black p-2 bg-gray-50/50">Details of ID Card</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {guestsData.map((guest, index) => (
                                                <tr key={index}>
                                                    <td className="border border-black p-1 text-center font-medium h-8">{index + 1}</td>
                                                    <td className="border border-black p-0">
                                                        <Input 
                                                            value={guest.name}
                                                            onChange={(e) => {
                                                                const newGuests = [...guestsData];
                                                                newGuests[index] = { ...newGuests[index], name: e.target.value };
                                                                setGuestsData(newGuests);
                                                            }}
                                                            className={`border-none h-full w-full rounded-none shadow-none focus-visible:ring-0 px-2 py-1 ${isDownloading ? 'bg-white' : 'bg-white hover:bg-yellow-50/20'}`}
                                                            readOnly={isApproved}
                                                        />
                                                    </td>
                                                    <td className="border border-black p-0">
                                                        <Input 
                                                            value={guest.address}
                                                            onChange={(e) => {
                                                                const newGuests = [...guestsData];
                                                                newGuests[index] = { ...newGuests[index], address: e.target.value };
                                                                setGuestsData(newGuests);
                                                            }}
                                                            className={`border-none h-full w-full rounded-none shadow-none focus-visible:ring-0 px-2 py-1 ${isDownloading ? 'bg-white' : 'bg-white hover:bg-yellow-50/20'}`}
                                                            readOnly={isApproved}
                                                        />
                                                    </td>
                                                    <td className="border border-black p-0">
                                                        <Input 
                                                            value={guest.idCard}
                                                            onChange={(e) => {
                                                                const newGuests = [...guestsData];
                                                                newGuests[index] = { ...newGuests[index], idCard: e.target.value };
                                                                setGuestsData(newGuests);
                                                            }}
                                                            className={`border-none h-full w-full rounded-none shadow-none focus-visible:ring-0 px-2 py-1 ${isDownloading ? 'bg-white' : 'bg-white hover:bg-yellow-50/20'}`}
                                                            readOnly={isApproved}
                                                        />
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>

                                    <h3 className="text-center font-bold underline mb-4 mt-8 text-base">DECLARATION BY THE APPLICANT</h3>
                                    
                                    <div className="text-sm text-justify leading-relaxed mb-6">
                                        <p className="mb-4">
                                            I, <span className="font-bold border-b border-black inline-block px-4 min-w-[200px] text-center uppercase">{bookingData.employeeData.name}</span>, employee No: <span className="font-bold border-b border-black inline-block px-4 min-w-[150px] text-center uppercase">{bookingData.employeeData.id}</span>, hereby declare that in case of any damages or unpleasant event occurring because of me / my guest during the stay in SSP Guest House, I shall be responsible for the same and I shall pay the penalty imposed by the management. The charges applicable for stay/food also shall be settled by me/guest at the time of vacating the Guest House, failing which I will abide by the decision taken by the SSP Management.
                                        </p>
                                        <p className="font-semibold mb-2">Further, I am aware that:</p>
                                        <ol className="list-decimal pl-6 space-y-4">
                                            <li>
                                                After the approval of Competent Authority for allotment of rooms in Guest House, I shall pay 25% of rooms tariff with GST to confirm the booking and the same shall be adjusted at the final billing. If the booking is cancelled, the same shall be accounted as cancellation charge proportionately.
                                            </li>
                                            <li>
                                                For the Children up to 10 years of age is allowed to stay at free of cost in single occupancy / double occupancy room and for more than 10 years of age it is Chargeable at the rate of Rs. 400 + GST in AC room and Rs. 250+ GST in Non AC room without any extra bed (50% of single occupancy charges).
                                            </li>
                                        </ol>
                                    </div>

                                    <div className="flex justify-between items-end mt-auto pt-16 text-sm">
                                        <div className="flex flex-col gap-4">
                                            <div className="flex items-center gap-2">
                                                <span className="font-bold">Date :</span>
                                                <Input 
                                                    value={decDate}
                                                    onChange={(e) => setDecDate(e.target.value)}
                                                    className={`border-b border-black border-x-0 border-t-0 p-0 h-6 w-32 rounded-none shadow-none focus-visible:ring-0 ${isDownloading ? 'bg-white' : 'bg-yellow-50/50'}`}
                                                    readOnly={isApproved}
                                                />
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-bold">Place:</span>
                                                <Input 
                                                    value={decPlace}
                                                    onChange={(e) => setDecPlace(e.target.value)}
                                                    className={`border-b border-black border-x-0 border-t-0 p-0 h-6 w-32 rounded-none shadow-none focus-visible:ring-0 ${isDownloading ? 'bg-white' : 'bg-yellow-50/50'}`}
                                                    readOnly={isApproved}
                                                />
                                            </div>
                                        </div>
                                        
                                        <div className="flex flex-col items-center">
                                            <Input 
                                                value={signature}
                                                onChange={(e) => setSignature(e.target.value)}
                                                placeholder="ENTER SIGNATURE"
                                                className={`w-48 h-8 font-medium text-center border-b border-black border-x-0 border-t-0 rounded-none shadow-none focus-visible:ring-0 px-0 mb-1 placeholder:text-gray-400 ${isDownloading ? 'bg-white' : 'bg-yellow-50/50'}`}
                                                readOnly={isApproved}
                                            />
                                            <span className="font-bold">Signature of the Employee</span>
                                        </div>
                                    </div>
                                        </div>
                                )}
                            </div> {/* END A4 WRAPPER */}

                            {/* Action Buttons */}
                            <div className="w-full max-w-[210mm] mt-8 no-print">
                                {errorMsg && (
                                    <div className="text-red-500 text-center font-bold mb-4 bg-red-50 p-3 border border-red-100 uppercase text-[10px] tracking-widest animate-pulse">
                                        {errorMsg}
                                    </div>
                                )}

                                {showRejectionReason && (
                                    <div className="mb-6 animate-in slide-in-from-top-2 duration-300">
                                        <div className="flex flex-col gap-2 bg-rose-50 p-6 border-2 border-rose-200">
                                            <label className="text-[10px] font-black text-rose-700 uppercase tracking-widest flex items-center gap-2">
                                                <X size={14}/> Reason for Requisition Rejection
                                            </label>
                                            <div className="flex gap-2">
                                                <input 
                                                    autoFocus
                                                    placeholder="Enter administrative reason for rejection..."
                                                    value={rejectionReason}
                                                    onChange={e => setRejectionReason(e.target.value)}
                                                    className="flex-1 px-4 py-3 bg-white border-2 border-rose-100 text-sm font-bold focus:outline-none focus:border-rose-500 transition-all uppercase placeholder:text-rose-200"
                                                />
                                                <Button onClick={() => setShowRejectionReason(false)} variant="outline" className="rounded-none border-gray-200 font-black uppercase text-[10px]">Cancel</Button>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div className="flex flex-row flex-wrap justify-center gap-3 bg-white p-6 shadow-lg border border-gray-100">
                                    {onBack && (
                                         <Button onClick={onBack} variant="outline" className="rounded-none border-[#002060] text-[#002060] font-black uppercase text-[10px] h-11 px-6 hover:bg-blue-50">
                                             Back to Menu
                                         </Button>
                                     )}
                                     <Button 
                                       onClick={() => window.location.href = "/"} 
                                       variant="outline" 
                                       className="rounded-none border-rose-200 text-rose-600 font-black uppercase text-[10px] h-11 px-6 hover:bg-rose-50 hover:border-rose-300"
                                     >
                                         Cancel Booking
                                     </Button>
                                    <Button onClick={handlePrint} variant="outline" className="rounded-none border-gray-200 font-black uppercase text-[10px] h-11 px-6">
                                        <Printer className="mr-2" size={14} />
                                        Print Form
                                    </Button>

                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button className="bg-[#002060] hover:bg-[#003090] text-white rounded-none font-black uppercase text-[10px] h-11 px-6 shadow-md">
                                                <Download className="mr-2" size={14} />
                                                Download Form
                                                <ChevronDown className="ml-2" size={14} />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end" className="w-48 bg-white shadow-2xl border-0 rounded-none p-0">
                                            <DropdownMenuItem onClick={handleDownloadPdf} className="cursor-pointer hover:bg-gray-50 flex items-center p-4 font-black text-[10px] uppercase text-gray-700">
                                                <Download className="mr-3" size={16} />
                                                As Professional PDF
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={handleDownloadPng} className="cursor-pointer hover:bg-gray-50 flex items-center p-4 font-black text-[10px] uppercase text-gray-700">
                                                <Download className="mr-3" size={16} />
                                                As High-Res Image
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>

                                    {mode === 'gm_review' && !isApproved && (
                                        <>
                                            <Button onClick={handleReject} className="bg-rose-600 hover:bg-rose-700 text-white rounded-none font-black uppercase text-[10px] h-11 px-8 shadow-lg">
                                                {showRejectionReason ? "Confirm Rejection" : "Reject Requisition"}
                                            </Button>
                                            {!showRejectionReason && (
                                                <Button onClick={handleApprove} className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-none font-black uppercase text-[10px] h-11 px-8 shadow-lg">
                                                    Approve Requisition
                                                </Button>
                                            )}
                                        </>
                                    )}

                                    {mode === 'edit' && !isApproved && (
                                        <Button onClick={handleSubmitToGM} className="bg-blue-600 hover:bg-blue-700 text-white rounded-none font-black uppercase text-[10px] h-11 px-8 shadow-lg">
                                            Submit to General Manager
                                        </Button>
                                    )}
                                    
                                    {(isApproved || mode === 'view') && (
                                         <Button onClick={() => onBack && onBack()} className="bg-[#002060] hover:bg-[#003090] text-white rounded-none font-black uppercase text-[10px] h-11 px-8 shadow-lg">
                                             Done
                                         </Button>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    )
}
