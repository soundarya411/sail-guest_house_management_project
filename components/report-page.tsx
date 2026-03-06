"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Download, Printer } from "lucide-react"
import { format } from "date-fns"
import { toPng } from "html-to-image"

interface BookingData {
    checkIn: Date;
    checkOut: Date;
    bookingType: "personal" | "official";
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
    };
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
}

export function ReportPage({
    bookingData,
    onDone,
    onBack,
}: {
    bookingData: BookingData;
    onDone: () => void;
    onBack?: () => void;
}) {
    const reportRef = useRef<HTMLDivElement | null>(null)

    // Local state for editable approval fields
    const [forwardedBy, setForwardedBy] = useState("")
    const [forwardedByRole, setForwardedByRole] = useState("")
    const [approvedBy, setApprovedBy] = useState("")
    const [approvedByRole, setApprovedByRole] = useState("")

    const [guestName, setGuestName] = useState("")
    const [guestId, setGuestId] = useState("")
    const [guestAddress, setGuestAddress] = useState("")
    const [errorMsg, setErrorMsg] = useState("")

    const bookingId = `SAIL${Math.floor(Math.random() * 10000)
        .toString()
        .padStart(4, "0")}`

    const days = Math.ceil((bookingData.checkOut.getTime() - bookingData.checkIn.getTime()) / (1000 * 60 * 60 * 24))

    // Calculate rooms required based on occupancy format in the image
    const acRooms = bookingData.room.type.includes("AC") ? 1 : 0;
    const nonAcRooms = bookingData.room.type.includes("Non-AC") || !bookingData.room.type.includes("AC") ? 1 : 0;

    // GST calculation (assuming 5% GST based on the 6000 + 300 example in image)
    const gstAmount = bookingData.payment.roomCharges * 0.05;
    const totalWithGst = bookingData.payment.roomCharges + gstAmount;

    const handlePrint = () => {
        window.print()
    }

    const handleDoneClick = () => {
        const missingFields = []
        if (!guestName.trim()) missingFields.push("Guest Name")
        if (!guestAddress.trim()) missingFields.push("Guest Address")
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
        if (onDone) onDone()
    }

    const handleDownload = async () => {
        if (reportRef.current) {
            try {
                const dataUrl = await toPng(reportRef.current, { cacheBust: true, backgroundColor: '#ffffff' })
                const link = document.createElement("a")
                link.download = `Requisition_Report_${bookingId}.png`
                link.href = dataUrl
                link.click()
            } catch (err) {
                console.error("Error generating report image:", err)
            }
        }
    }

    return (
        <div className="min-h-screen flex flex-col bg-gray-100 print:bg-white print:m-0 print:p-0">
            <style dangerouslySetInnerHTML={{
                __html: " \
        @media print { \
          @page { size: A4 portrait; margin: 5mm; } \
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; background: white; } \
          .print\\:transform-scale { transform: scale(0.8); transform-origin: top center; max-height: 98vh; overflow: hidden; } \
          .no-print { display: none !important; } \
          input { border: none !important; background: transparent !important; padding: 0 !important; } \
        } \
      "}} />

            <header className="bg-white shadow-sm sticky top-0 z-50 py-4 no-print">
                <div className="container mx-auto px-4 flex items-center">
                    <Image src="/sail-logo.png" alt="SAIL Logo" width={40} height={40} className="object-contain" />
                    <h1 className="text-xl font-bold text-[#002060] ml-4">Guest House Management System</h1>
                </div>
            </header>

            <main className="flex-1 container mx-auto px-4 py-8">
                <div className="max-w-4xl mx-auto print:max-w-none print:transform-scale">
                    <Card className="print:shadow-none print:border-none shadow-lg">
                        <CardContent className="p-8 print:p-0">

                            <div id="requisition-report" ref={reportRef} className="bg-white border-2 border-gray-300 p-8 print:border-none print:p-2">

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
                                            ({bookingData.guestHouse === "Mohan Nagar" ? "Mohan Nagar House" : "Steel House"})
                                        </h4>
                                    </div>
                                    <div className="w-24"></div> {/* spacer */}
                                </div>

                                {/* Subheader */}
                                <div className="flex justify-between text-sm font-semibold mb-6">
                                    <div>Booking ID: <span className="font-normal">{bookingId}</span></div>
                                    <div>Report Generated On: <span className="font-normal">{format(new Date(), "dd-MM-yyyy / h:mm a")}</span></div>
                                </div>

                                {/* Form Table */}
                                <div className="border border-gray-400 text-sm">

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

                                    {/* Date/Time Headers */}
                                    <div className="grid grid-cols-[1fr_1fr_1fr] border-b border-gray-400 bg-gray-50">
                                        <div className="p-2 border-r border-gray-400">Requirement of Rooms</div>
                                        <div className="p-2 border-r border-gray-400 text-center font-medium">Date</div>
                                        <div className="p-2 text-center font-medium">Tentative Time</div>
                                    </div>

                                    {/* From Date/Time */}
                                    <div className="grid grid-cols-[1fr_1fr_1fr] border-b border-gray-400">
                                        <div className="p-2 bg-gray-50 border-r border-gray-400 text-right pr-4">From</div>
                                        <div className="p-2 border-r border-gray-400 text-center">{format(bookingData.checkIn, "dd-MM-yyyy")}</div>
                                        <div className="p-2 text-center">{format(bookingData.checkIn, "hh:mm a")}</div>
                                    </div>

                                    {/* To Date/Time */}
                                    <div className="grid grid-cols-[1fr_1fr_1fr] border-b border-gray-400">
                                        <div className="p-2 bg-gray-50 border-r border-gray-400 text-right pr-4">To</div>
                                        <div className="p-2 border-r border-gray-400 text-center">{format(bookingData.checkOut, "dd-MM-yyyy")}</div>
                                        <div className="p-2 text-center">{format(bookingData.checkOut, "hh:mm a")}</div>
                                    </div>

                                    {/* Number of Days */}
                                    <div className="grid grid-cols-[1fr_2fr] border-b border-gray-400">
                                        <div className="p-2 bg-gray-50 border-r border-gray-400">Number of Days</div>
                                        <div className="p-2 pl-8">{days}</div>
                                    </div>

                                    {/* Occupancy Header */}
                                    <div className="grid grid-cols-[1fr_1fr_1fr] border-b border-gray-400 bg-gray-50">
                                        <div className="p-2 border-r border-gray-400"></div>
                                        <div className="p-2 border-r border-gray-400 text-center font-medium">Occupancy</div>
                                        <div className="p-2 text-center font-medium">Double</div>
                                    </div>

                                    {/* Rooms Required */}
                                    <div className="grid grid-cols-[1fr_1fr_1fr] border-b border-gray-400">
                                        <div className="p-2 bg-gray-50 border-r border-gray-400">Number of Rooms required</div>
                                        <div className="p-2 border-r border-gray-400 text-center">
                                            <div className="border-b border-gray-300 pb-1 mb-1 bg-gray-50 font-medium">AC</div>
                                            <div>{acRooms}</div>
                                        </div>
                                        <div className="p-2 text-center">
                                            <div className="border-b border-gray-300 pb-1 mb-1 bg-gray-50 font-medium">Non-AC</div>
                                            <div>{nonAcRooms}</div>
                                        </div>
                                    </div>

                                    {/* Persons */}
                                    <div className="grid grid-cols-[1fr_1fr_1fr] border-b border-gray-400">
                                        <div className="p-2 bg-gray-50 border-r border-gray-400">No. of Persons</div>
                                        <div className="p-2 border-r border-gray-400 text-center">
                                            <div className="border-b border-gray-300 pb-1 mb-1 bg-gray-50 font-medium">Children below 10 Years</div>
                                            <Input type="number" defaultValue="0" className="h-6 w-16 mx-auto text-center p-0" />
                                        </div>
                                        <div className="p-2 text-center">
                                            <div className="border-b border-gray-300 pb-1 mb-1 bg-gray-50 font-medium">Adults</div>
                                            <Input type="number" defaultValue="1" className="h-6 w-16 mx-auto text-center p-0" />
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
                                        <div className="p-2 capitalize">{bookingData.bookingType}</div>
                                    </div>

                                    {/* Guest Address */}
                                    <div className="grid grid-cols-[1fr_2fr] border-b border-gray-400">
                                        <div className="p-2 bg-gray-50 border-r border-gray-400">Name & Address of the Guest</div>
                                        <div className="p-2 flex flex-col gap-2">
                                            <Input
                                                placeholder="Enter Guest Name"
                                                value={guestName}
                                                onChange={(e) => {
                                                    setGuestName(e.target.value)
                                                    if (errorMsg) setErrorMsg("")
                                                }}
                                                className="h-8 rounded-none border-gray-300 bg-yellow-50/50"
                                            />
                                            <Input
                                                placeholder="Enter Full Address"
                                                value={guestAddress}
                                                onChange={(e) => {
                                                    setGuestAddress(e.target.value)
                                                    if (errorMsg) setErrorMsg("")
                                                }}
                                                className="h-8 rounded-none border-gray-300 bg-yellow-50/50"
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
                                                className="h-8 rounded-none border-gray-300 bg-yellow-50/50 w-full"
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
                                <div className="mt-12 print:mt-8 flex justify-between px-12 mb-4 print:mb-2 text-center text-sm">
                                    <div className="flex flex-col items-center">
                                        <div className="font-semibold mb-4 print:mb-2">Forwarded By</div>
                                        <Input
                                            placeholder="ENTER NAME"
                                            value={forwardedBy}
                                            onChange={(e) => {
                                                setForwardedBy(e.target.value)
                                                if (errorMsg) setErrorMsg("")
                                            }}
                                            className="border-none shadow-none text-center font-medium uppercase p-0 h-6 w-48 bg-yellow-50/50 placeholder:text-gray-400"
                                        />
                                        <Input
                                            placeholder="ENTER DESIGNATION"
                                            value={forwardedByRole}
                                            onChange={(e) => {
                                                setForwardedByRole(e.target.value)
                                                if (errorMsg) setErrorMsg("")
                                            }}
                                            className="border-none shadow-none text-center uppercase p-0 h-6 w-48 bg-yellow-50/50 placeholder:text-gray-400"
                                        />
                                    </div>

                                    <div className="flex flex-col items-center">
                                        <div className="font-semibold mb-4 print:mb-2">Approved By</div>
                                        <Input
                                            placeholder="ENTER NAME"
                                            value={approvedBy}
                                            onChange={(e) => {
                                                setApprovedBy(e.target.value)
                                                if (errorMsg) setErrorMsg("")
                                            }}
                                            className="border-none shadow-none text-center font-medium uppercase p-0 h-6 w-48 bg-yellow-50/50 placeholder:text-gray-400"
                                        />
                                        <Input
                                            placeholder="ENTER DESIGNATION"
                                            value={approvedByRole}
                                            onChange={(e) => {
                                                setApprovedByRole(e.target.value)
                                                if (errorMsg) setErrorMsg("")
                                            }}
                                            className="border-none shadow-none text-center uppercase p-0 h-6 w-48 bg-yellow-50/50 placeholder:text-gray-400"
                                        />
                                    </div>
                                </div>

                            </div>

                            {/* Action Buttons */}
                            {errorMsg && (
                                <div className="text-red-500 text-center font-medium mt-4 no-print text-sm">
                                    {errorMsg}
                                </div>
                            )}
                            <div className="flex flex-col sm:flex-row justify-center gap-4 mt-4 no-print">
                                {onBack && (
                                    <Button onClick={onBack} variant="outline" className="flex items-center">
                                        Back to Menu
                                    </Button>
                                )}
                                <Button onClick={handlePrint} variant="outline" className="flex items-center">
                                    <Printer className="mr-2" size={16} />
                                    Print Form
                                </Button>
                                <Button onClick={handleDownload} className="bg-[#002060] hover:bg-[#003090] flex items-center text-white">
                                    <Download className="mr-2" size={16} />
                                    Download Form
                                </Button>
                                <Button onClick={handleDoneClick} className="bg-green-600 hover:bg-green-700 flex items-center text-white">
                                    Done
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    )
}
