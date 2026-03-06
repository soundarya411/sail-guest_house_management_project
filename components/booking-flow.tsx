"use client"

import { useState, useEffect } from "react"
import { LoadingPage } from "./loading-page"
import { Employee } from "../models/employee"
import { HeroPage } from "./hero-page"
import { AdminLogin } from "./admin-login"
import { EmployeeDetails } from "./employee-details"
import { BookingDates } from "./booking-dates"
import { GuestHouseSelection } from "./guest-house-selection"
import { CateringPage } from "./catering-page"
import { PaymentPage } from "./payment-page"
import { ConfirmationPage } from "./confirmation-page"
import { ReportPage } from "./report-page"
import { BookingsDashboard } from "./bookings-dashboard"

interface BookingFlowProps {
  onComplete: () => void;
}

export function BookingFlow({ onComplete }: BookingFlowProps) {
  const [currentStep, setCurrentStep] = useState("loading")
  interface LocalBookingData {
    employeeData?: Employee;
    bookingType?: string;
    bookingCharge?: number;
    startDate?: string;
    endDate?: string;
    guestHouseId?: string;
    guestHouseName?: string;
    cateringDetails?: string;
    paymentDetails?: string;
    checkIn?: string;
    checkOut?: string;
    meals?: string;
    guestHouse?: string;
    room?: string;
    payment?: any;
  }

  interface BookingData {
    checkIn?: Date;
    checkOut?: Date;
    bookingCharge: number;
    meals: {
      grandTotal: {
        total: number;
      };
    };
    employeeData: {
      name: string;
    };
    guestHouse: string;
    room: {
      number: string;
    };
  }

  const [bookingData, setBookingData] = useState<LocalBookingData>({})

  // Initialize from sessionStorage on mount
  useEffect(() => {
    const savedStep = sessionStorage.getItem("currentBookingStep");
    const savedData = sessionStorage.getItem("currentBookingData");
    if (savedStep && savedStep !== "loading") {
      setCurrentStep(savedStep);
    }
    if (savedData) {
      try {
        setBookingData(JSON.parse(savedData));
      } catch (e) {
        console.error("Failed to parse saved booking data", e);
      }
    }
  }, []);

  // Save to sessionStorage when state changes
  useEffect(() => {
    if (currentStep !== "loading") {
      sessionStorage.setItem("currentBookingStep", currentStep);
    }
  }, [currentStep]);

  useEffect(() => {
    if (Object.keys(bookingData).length > 0) {
      sessionStorage.setItem("currentBookingData", JSON.stringify(bookingData));
    }
  }, [bookingData]);


  const handleLoadingComplete = () => {
    // If not restored by useEffect (still loading)
    if (!sessionStorage.getItem("currentBookingStep")) {
      setCurrentStep("adminLogin")
    }
  }


  const handleHeroProceed = () => {
    setCurrentStep("adminLogin")
  }


  const handleAdminLogin = () => {
    setCurrentStep("employeeDetails")
  }

  const handleEmployeeDetailsSubmit = (data: { employeeData: Employee; bookingType: string; bookingCharge: number }) => {
    setBookingData(data)
    setCurrentStep("bookingDates")
  }

  const handleBookingDatesSubmit = (data: { employeeData: { name: string }; bookingType: string; bookingCharge: number; checkIn: Date; checkOut: Date; duration: number }) => {
    setBookingData({
      employeeData: data.employeeData,
      bookingType: data.bookingType,
      bookingCharge: data.bookingCharge,
      startDate: data.checkIn.toISOString(),
      endDate: data.checkOut.toISOString(),
    })
    setCurrentStep("guestHouseSelection")
  }


  const handleGuestHouseSubmit = (data: { guestHouseId: string; guestHouseName: string }) => {
    setBookingData(data)
    setCurrentStep("payment")
  }

  const handleCateringSubmit = (data: { cateringDetails: string }) => {
    setBookingData(data)
    setCurrentStep("payment")
  }


  const handlePaymentComplete = (data: any) => {
    setBookingData(data)
    setCurrentStep("confirmation")
  }

  const handleAdminLoginBack = () => {
    setCurrentStep("hero")
  }

  const handleEmployeeDetailsBack = () => {
    setCurrentStep("adminLogin")
  }

  const handleBookingDatesBack = () => {
    setCurrentStep("employeeDetails")
  }

  const handleGuestHouseBack = () => {
    setCurrentStep("bookingDates")
  }

  const handleCateringBack = () => {
    setCurrentStep("guestHouseSelection")
  }
  const handlePaymentBack = () => {
    setCurrentStep("guestHouseSelection")
  }

  const handleConfirmationBack = () => {
    setCurrentStep("payment")
  }

  const handleBookingComplete = async () => {
    // Save booking to database before completing
    if (bookingData.employeeData && bookingData.room && bookingData.guestHouse) {
      try {
        // Import the booking action
        const { createBookingAction } = await import('@/app/actions/booking-actions');

        const bookingPayload = {
          employeeId: bookingData.employeeData.id || 'UNKNOWN',
          roomNumber: typeof bookingData.room === 'string' ? bookingData.room : (bookingData.room as any).number || 'N/A',
          roomType: (bookingData.room as any).type || 'Standard',
          guestHouse: bookingData.guestHouse,
          checkIn: bookingData.startDate ? new Date(bookingData.startDate) : new Date(),
          checkOut: bookingData.endDate ? new Date(bookingData.endDate) : new Date(),
          bookingType: (bookingData.bookingType as 'personal' | 'official') || 'personal',
          totalAmount: bookingData.bookingCharge || 0,
          mealTotal: typeof bookingData.meals === 'string' ? parseFloat(bookingData.meals) || 0 : ((bookingData.meals as any)?.grandTotal?.total || 0),
          paymentMethod: 'card' as 'card' | 'salary'
        };

        console.log('Saving booking:', bookingPayload);

        const result = await createBookingAction(bookingPayload);

        if (result.success) {
          console.log('✅ Booking saved successfully:', result.bookingId);
        } else {
          console.error('❌ Failed to save booking:', result.error);
        }
      } catch (error) {
        console.error('Error saving booking:', error);
      }
    }

    // Go to final report page instead of immediately ending flow
    setCurrentStep("report")
  }

  const handleReportComplete = () => {
    setBookingData({})
    sessionStorage.removeItem("currentBookingStep")
    sessionStorage.removeItem("currentBookingData")
    setCurrentStep("adminLogin")
  }


  switch (currentStep) {
    case "loading":
      return <LoadingPage onComplete={handleLoadingComplete} />

    case "hero":
      return <HeroPage onProceed={handleHeroProceed} />

    case "adminLogin":
      return <AdminLogin onLogin={handleAdminLogin} onViewBookings={() => setCurrentStep("bookingsDashboard")} />

    case "bookingsDashboard":
      return <BookingsDashboard onBack={() => setCurrentStep("adminLogin")} />

    case "employeeDetails":
      return <EmployeeDetails
        onContinue={handleEmployeeDetailsSubmit}
        onBack={handleEmployeeDetailsBack}
        initialData={{
          employeeData: bookingData.employeeData,
          bookingType: bookingData.bookingType
        }}
      />

    case "bookingDates":
      return (
        <BookingDates
          employeeData={bookingData.employeeData}
          bookingType={bookingData.bookingType || ""}
          bookingCharge={bookingData.bookingCharge || 0}
          onContinue={handleBookingDatesSubmit}
          onBack={handleBookingDatesBack}
          initialData={{
            checkIn: bookingData.startDate || (bookingData.checkIn ? bookingData.checkIn.toString() : undefined),
            checkOut: bookingData.endDate || (bookingData.checkOut ? bookingData.checkOut.toString() : undefined)
          }}
        />
      )

    case "guestHouseSelection":
      return (
        <GuestHouseSelection
          bookingData={{
            ...bookingData,
            checkIn: bookingData.startDate ? new Date(bookingData.startDate) : new Date(),
            checkOut: bookingData.endDate ? new Date(bookingData.endDate) : new Date(),
            meals: bookingData.meals
              ? { grandTotal: { total: parseFloat(bookingData.meals) } }
              : undefined,
            room: bookingData.room
              ? { number: (typeof bookingData.room === 'string' ? bookingData.room : (bookingData.room as any).number || bookingData.room), type: "" }
              : { number: "", type: "" },
          }}
          onContinue={handleGuestHouseSubmit}
          onBack={handleGuestHouseBack}
          initialData={{
            guestHouse: bookingData.guestHouse,
            room: bookingData.room
          }}
        />
      )

    case "catering":
      return (
        <CateringPage
          bookingData={{
            ...bookingData,
            checkIn: bookingData.startDate ? new Date(bookingData.startDate) : new Date(),
            checkOut: bookingData.endDate ? new Date(bookingData.endDate) : new Date(),
            meals: bookingData.meals
              ? (typeof bookingData.meals === 'string'
                ? { selectedMeals: JSON.parse(bookingData.meals) }
                : (bookingData.meals as any))
              : { selectedMeals: {} },
            room: bookingData.room
              ? { number: (typeof bookingData.room === 'string' ? bookingData.room : (bookingData.room as any).number || bookingData.room) }
              : { number: "" }
          } as any}
          onContinue={handleCateringSubmit}
          onBack={handleGuestHouseBack}
          initialData={{
            // Handle both stringified and object versions of meals
            selectedMeals: bookingData.meals
              ? (typeof bookingData.meals === 'string'
                ? JSON.parse(bookingData.meals).selectedMeals
                : (bookingData.meals as any).selectedMeals)
              : undefined
          }}
        />
      )

    case "payment":
      return (
        <PaymentPage
          bookingData={{
            ...bookingData,
            bookingCharge: bookingData.bookingCharge || 0,
            checkIn: bookingData.checkIn ? new Date(bookingData.checkIn) : new Date(),
            checkOut: bookingData.checkOut ? new Date(bookingData.checkOut) : new Date(),
            meals: bookingData.meals
              ? (typeof bookingData.meals === 'string'
                ? { grandTotal: { total: parseFloat(bookingData.meals) || 0 } }
                : bookingData.meals)
              : { grandTotal: { total: 0 } },
            employeeData: bookingData.employeeData || { name: "" },
            room: bookingData.room
              ? { number: (typeof bookingData.room === 'string' ? bookingData.room : (bookingData.room as any).number || bookingData.room) }
              : { number: "" },
            guestHouse: bookingData.guestHouse || "",
          }}
          onContinue={handlePaymentComplete}
          onBack={handlePaymentBack}
        />
      )

    case "confirmation":
      return (
        <ConfirmationPage
          bookingData={{
            ...bookingData,
            payment: bookingData.payment
              ? bookingData.payment
              : bookingData.paymentDetails
                ? JSON.parse(bookingData.paymentDetails)
                : {
                  method: "card",
                  roomCharges: 0,
                  mealCharges: 0,
                  totalCharges: 0,
                },
            bookingCharge: bookingData.bookingCharge || 0,
            checkIn: bookingData.startDate ? new Date(bookingData.startDate) : new Date(),
            checkOut: bookingData.endDate ? new Date(bookingData.endDate) : new Date(),
            meals: bookingData.meals
              ? { grandTotal: { total: parseFloat(bookingData.meals) } }
              : { grandTotal: { total: 0 } },
            employeeData: bookingData.employeeData || { name: "" },
            guestHouse: bookingData.guestHouse || "",
            room: bookingData.room
              ? { number: (typeof bookingData.room === 'string' ? bookingData.room : (bookingData.room as any).number || bookingData.room), type: (bookingData.room as any).type || "Standard" }
              : { number: "", type: "Standard" },
          }}
          onDone={handleBookingComplete}
          onBack={handleConfirmationBack}
        />
      )

    case "report":
      return (
        <ReportPage
          bookingData={{
            ...bookingData,
            payment: bookingData.payment
              ? bookingData.payment
              : bookingData.paymentDetails
                ? JSON.parse(bookingData.paymentDetails)
                : {
                  method: "card",
                  roomCharges: 0,
                  mealCharges: 0,
                  totalCharges: 0,
                },
            bookingType: (bookingData.bookingType as "personal" | "official") || "personal",
            checkIn: bookingData.startDate ? new Date(bookingData.startDate) : new Date(),
            checkOut: bookingData.endDate ? new Date(bookingData.endDate) : new Date(),
            employeeData: (bookingData.employeeData as any) || { name: "", id: "", designation: "", department: "" },
            guestHouse: bookingData.guestHouse || "",
            room: bookingData.room
              ? { number: (typeof bookingData.room === 'string' ? bookingData.room : (bookingData.room as any).number || bookingData.room), type: (bookingData.room as any).type || "Standard" }
              : { number: "", type: "Standard" },
            meals: bookingData.meals
              ? (typeof bookingData.meals === 'string'
                ? { selectedMeals: JSON.parse(bookingData.meals).selectedMeals || {} }
                : (bookingData.meals as any))
              : { selectedMeals: {} },
          }}
          onDone={handleReportComplete}
          onBack={() => setCurrentStep("confirmation")}
        />
      )

    default:
      return <LoadingPage onComplete={handleLoadingComplete} />
  }
}
