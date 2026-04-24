"use client"

import { useState, useEffect } from "react"
import { LoadingPage } from "./loading-page"
import { Employee } from "../models/employee"
import { AdminLogin } from "./admin-login"
import { EmployeeDetails } from "./employee-details"
import { BookingDates } from "./booking-dates"
import { RoleSelection } from "./role-selection"
import { GuestHouseSelection } from "./guest-house-selection"
import { CateringPage } from "./catering-page"
import { PaymentPage } from "./payment-page"
import { ConfirmationPage } from "./confirmation-page"
import { ReportPage } from "./report-page"
import { BookingsDashboard } from "./bookings-dashboard"
import { MealPaymentPage } from "./meal-payment-page"
import { CheckoutPage } from "./checkout-page"
import { BoardingGuestDetails, BoardingGuestData } from "./boarding-guest-details"
import { BoardingMealSelection, BoardingMealData } from "./boarding-meal-selection"
import { BoardingPayment } from "./boarding-payment"
import { BoardingBookingsDashboard } from "./boarding-bookings-dashboard"
import { GMLogin } from "./gm-login"
import { GMDashboard } from "./gm-dashboard"
import { AdminDashboard } from "./admin-dashboard"
import { createBookingAction } from "@/app/actions/booking-actions"
import { guestHouseData } from "@/lib/guest-house-data"

interface BookingFlowProps {
  onComplete: () => void;
}

export function BookingFlow({ onComplete }: BookingFlowProps) {
  const [currentStep, setCurrentStep] = useState("loading")
  const [previousStep, setPreviousStep] = useState<string | null>(null)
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
    meals?: any; // changed from string to any for flexibility
    guestHouse?: string;
    room?: any; // changed from string to any
    payment?: any;
    bookingId?: number;
    preferredFilter?: string | null;
    guestDetails?: {
      adults: number;
      children: number;
      childrenAbove10: number;
      singleOccupancy: number;
      doubleOccupancy: number;
    };
  }

  interface BookingData {
    checkIn: Date;
    checkOut: Date;
    bookingCharge: number;
    meals: {
      selectedMeals: Record<string, number[]>;
      grandTotal?: { total: number };
    };
    employeeData: {
      name: string;
      id: string;
      designation: string;
      department: string;
    };
    guestHouse: string;
    room: any;
    bookingType: "personal" | "official" | "company" | string;
    paymentDetails?: string;
    bookingId?: number;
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
  }

  const [bookingData, setBookingData] = useState<LocalBookingData>({})
  const [checkoutBooking, setCheckoutBooking] = useState<any>(null)
  const [selectedBookingForGM, setSelectedBookingForGM] = useState<any>(null)
  const [isApproved, setIsApproved] = useState(false)
  const [gmReviewMode, setGmReviewMode] = useState<'approve' | 'view'>('approve')
  const [unlockedRoomIds, setUnlockedRoomIds] = useState<string[]>([])
  const [boardingGuestData, setBoardingGuestData] = useState<BoardingGuestData | null>(null)
  const [boardingMealData, setBoardingMealData] = useState<BoardingMealData | null>(null)

  // Initialize from sessionStorage on mount
  useEffect(() => {
    const savedStep = sessionStorage.getItem("currentBookingStep");
    const savedData = sessionStorage.getItem("currentBookingData");
    const savedUnlocked = sessionStorage.getItem("isReservedUnlocked");
    if (savedStep && savedStep !== "loading") {
      setCurrentStep(savedStep);
    }
    if (savedUnlocked) {
      try {
        const parsed = JSON.parse(savedUnlocked);
        setUnlockedRoomIds(Array.isArray(parsed) ? parsed : []);
      } catch (e) {
        setUnlockedRoomIds([]);
      }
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

  useEffect(() => {
    sessionStorage.setItem("isReservedUnlocked", JSON.stringify(unlockedRoomIds));
  }, [unlockedRoomIds]);


  const handleLoadingComplete = () => {
    // If not restored by useEffect (still loading)
    if (!sessionStorage.getItem("currentBookingStep")) {
      setCurrentStep("roleSelection")
    }
  }


  const handleAdminSelect = () => {
    setCurrentStep("adminLogin")
  }

  const handleGMSelect = () => {
    setCurrentStep("gmDashboard")
  }

  const handleGMLogin = () => {
    setCurrentStep("gmDashboard")
  }


  const handleAdminLogin = () => {
    // Clear out any stale session booking data when starting a new flow from Admin Login
    setBookingData({})
    sessionStorage.removeItem("currentBookingData")
    sessionStorage.removeItem("currentBookingStep")
    setCurrentStep("adminDashboard")
  }

  const handleStartNewBooking = () => {
    setBookingData({})
    sessionStorage.removeItem("currentBookingData")
    setPreviousStep("adminDashboard")
    setCurrentStep("employeeDetails")
  }

  const handleEmployeeDetailsSubmit = (data: { employeeData: Employee; bookingType: string; bookingCharge: number }) => {
    setBookingData({ ...bookingData, ...data })
    setCurrentStep("bookingDates")
  }

  const handleBookingDatesSubmit = (data: {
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
  }) => {
    setBookingData({
      ...bookingData,
      employeeData: data.employeeData as Employee,
      bookingType: data.bookingType,
      bookingCharge: data.bookingCharge,
      startDate: data.checkIn.toISOString(),
      endDate: data.checkOut.toISOString(),
      guestDetails: data.guestDetails,
      preferredFilter: data.preferredFilter,
    })
    setCurrentStep("guestHouseSelection")
  }


  const handleGuestHouseSubmit = (data: { guestHouseId: string; guestHouseName: string }) => {
    setBookingData({ ...bookingData, ...data })
    setCurrentStep("payment")
  }

  const handleCateringSubmit = (data: { cateringDetails: string }) => {
    setBookingData({ ...bookingData, ...data })
    setCurrentStep("mealPayment")
  }


  const handlePaymentComplete = (data: any) => {
    setBookingData({ ...bookingData, ...data })
    setCurrentStep("confirmation")
  }

  const handleBoarding = () => {
    setBoardingGuestData(null)
    setBoardingMealData(null)
    setCurrentStep("boardingGuestDetails")
  }

  const handleBoardingGuestDetails = (data: BoardingGuestData) => {
    setBoardingGuestData(data)
    setCurrentStep("boardingMealSelection")
  }

  const handleBoardingMealSelection = (data: BoardingMealData) => {
    setBoardingMealData(data)
    setCurrentStep("boardingPayment")
  }

  const handleBoardingComplete = () => {
    setBoardingGuestData(null)
    setBoardingMealData(null)
    if (previousStep === "adminDashboard") {
      setCurrentStep("adminDashboard");
    } else {
      setCurrentStep("adminLogin");
    }
  }

  const handleAdminLoginBack = () => {
    setCurrentStep("roleSelection")
  }

  const handleEmployeeDetailsBack = () => {
    if (previousStep === "roleSelection") {
      setCurrentStep("roleSelection")
    } else if (previousStep === "adminDashboard") {
      setCurrentStep("adminDashboard")
    } else {
      setCurrentStep("adminLogin")
    }
  }

  const handleBookingDatesBack = () => {
    setCurrentStep("employeeDetails")
  }

  const handleGuestHouseBack = () => {
    setCurrentStep("bookingDates")
  }

  const handleCateringBack = () => {
    if (previousStep === "bookingsDashboard") {
      setCurrentStep("bookingsDashboard")
      setPreviousStep(null)
    } else {
      setCurrentStep("guestHouseSelection")
    }
  }
  const handlePaymentBack = () => {
    setCurrentStep("guestHouseSelection")
  }

  const handleMealPaymentBack = () => {
    setCurrentStep("catering")
  }

  const handleMealPaymentComplete = async (data: any) => {
    const updatedData = { ...bookingData, ...data };
    setBookingData(updatedData);

    // Save to database if this is an existing booking
    if (updatedData.bookingId) {
      try {
        const { updateBookingMealsAction } = await import('@/app/actions/booking-actions');

        let processedMeals: { date: string, mealId: number, price?: number }[] = [];

        // Debugging the exact payload
        console.log("handleMealPaymentComplete updatedData:", updatedData);

        let mealsObj: any = null;
        if (updatedData.meals) {
          if (typeof updatedData.meals === 'string') {
            try {
              mealsObj = JSON.parse(updatedData.meals);
            } catch (e) { }
          } else {
            mealsObj = updatedData.meals;
          }
        }

        if (mealsObj && mealsObj.selectedMeals) {
          const checkInDate = updatedData.checkIn || updatedData.startDate ? new Date(updatedData.checkIn || updatedData.startDate as string) : new Date();
          const checkOutDate = updatedData.checkOut || updatedData.endDate ? new Date(updatedData.checkOut || updatedData.endDate as string) : new Date();

          Object.entries(mealsObj.selectedMeals as Record<string, string[]>).forEach(([category, mealIds]) => {
            mealIds.forEach(mealIdStr => {
              const priceStr = mealsObj.customPrices?.[mealIdStr];
              const price = priceStr ? parseFloat(priceStr) : undefined;
              
              const numMatch = mealIdStr.match(/\d+/);
              const mealIdNum = numMatch ? parseInt(numMatch[0], 10) : 1;

              const startD = new Date(checkInDate);
              const endD = new Date(checkOutDate);
              
              if (startD.getTime() === endD.getTime() || startD > endD) {
                processedMeals.push({ date: startD.toISOString().split('T')[0], mealId: mealIdNum, price: isNaN(price as number) ? undefined : price });
              } else {
                for (let d = new Date(startD); d < endD; d.setDate(d.getDate() + 1)) {
                  processedMeals.push({ date: d.toISOString().split('T')[0], mealId: mealIdNum, price: isNaN(price as number) ? undefined : price });
                }
              }
            });
          });
        }

        // Pull mealCharges directly from the payment page output 
        // MealPaymentPage explicitly sets updatedData.payment.mealCharges
        const finalMealTotal = updatedData.payment?.mealCharges || 0;

        console.log(`Updating booking ID ${updatedData.bookingId} with ${processedMeals.length} meals. Total: ${finalMealTotal}`);
        await updateBookingMealsAction(updatedData.bookingId, processedMeals, finalMealTotal);
      } catch (e) {
        console.error("Failed to update booking meals inside handleMealPaymentComplete:", e);
      }
    }

    // In a real app we would dispatch an update-booking API call here
    setCurrentStep("bookingsDashboard")
    setPreviousStep(null)
  }

  const handleConfirmationBack = () => {
    setCurrentStep("payment")
  }

  const handleBookingComplete = async () => {
    setCurrentStep("report")
  }

  const handleBookingComplete_OLD = async () => {
    // Save booking to database before completing
    if (bookingData.employeeData && bookingData.room && bookingData.guestHouse) {
      try {
        // Import the booking action
        const { createBookingAction } = await import('@/app/actions/booking-actions');

        const paymentData = bookingData.payment ? bookingData.payment : (bookingData.paymentDetails ? JSON.parse(bookingData.paymentDetails) : null);

        const checkInDate = bookingData.startDate ? new Date(bookingData.startDate) : new Date();
        const checkOutDate = bookingData.endDate ? new Date(bookingData.endDate) : new Date();
        const durationDays = Math.max(1, Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24)));
        const mealTotalCalc = typeof bookingData.meals === 'string' ? parseFloat(bookingData.meals) || 0 : ((bookingData.meals as any)?.grandTotal?.total || 0);

        // Process meals into an array for database insertion
        let processedMeals: { date: string, mealId: number, price?: number }[] = [];
        try {
          const mealsObj = bookingData.meals
            ? (typeof bookingData.meals === 'string' ? JSON.parse(bookingData.meals) : bookingData.meals)
            : null;

          if (mealsObj && mealsObj.selectedMeals) {
            Object.entries(mealsObj.selectedMeals as Record<string, string[]>).forEach(([category, mealIds]) => {
              mealIds.forEach(mealIdStr => {
                const priceStr = mealsObj.customPrices?.[mealIdStr];
                const price = priceStr ? parseFloat(priceStr) : undefined;
                
                const numMatch = mealIdStr.match(/\d+/);
                const mealIdNum = numMatch ? parseInt(numMatch[0], 10) : 1;

                const startD = new Date(checkInDate);
                const endD = new Date(checkOutDate);
                
                if (startD.getTime() === endD.getTime() || startD > endD) {
                  processedMeals.push({ date: startD.toISOString().split('T')[0], mealId: mealIdNum, price: isNaN(price as number) ? undefined : price });
                } else {
                  for (let d = new Date(startD); d < endD; d.setDate(d.getDate() + 1)) {
                    processedMeals.push({ date: d.toISOString().split('T')[0], mealId: mealIdNum, price: isNaN(price as number) ? undefined : price });
                  }
                }
              });
            });
          }
        } catch (e) {
          console.error("Failed to parse meals for saving:", e);
        }

        const roomsToBook = Array.isArray(bookingData.room) ? bookingData.room : [bookingData.room].filter(Boolean);
        
        let lastResult: any = { success: true };
        for (const room of roomsToBook) {
          // ... code in between ...
          const bookingPayload = {
            employeeId: (bookingData.employeeData as any).id || 'UNKNOWN',
            guestName: (bookingData.employeeData as any).name || undefined,
            roomNumber: String((room as any)?.number || 'N/A'),
            roomType: (room as any)?.type || 'Standard',
            guestHouse: bookingData.guestHouse,
            checkIn: checkInDate,
            checkOut: checkOutDate,
            bookingType: (bookingData.bookingType as 'personal' | 'official') || 'personal',
            totalAmount: (paymentData?.totalCharges || ((bookingData.bookingCharge || 0) * durationDays + mealTotalCalc)) / roomsToBook.length,
            mealTotal: (paymentData?.mealCharges || mealTotalCalc) / roomsToBook.length,
            paymentMethod: paymentData?.method || 'card' as 'card' | 'salary',
            meals: processedMeals
          };

          console.log('Saving individual room booking:', bookingPayload);
          lastResult = await createBookingAction(bookingPayload as any);
          if (lastResult.success) {
            console.log('✅ Room saved successfully:', lastResult.bookingId);
          }
        }

        if (lastResult.success) {
          console.log('✅ Booking saved successfully');
        } else {
          console.error('❌ Failed to save booking:', lastResult.error);
        }
      } catch (error) {
        console.error('Error saving booking:', error);
      }
    }

    // Go to final report page instead of immediately ending flow
    setCurrentStep("report")
  }

  const handleReportComplete = async (extraData: {
    guestAddress: string;
    guestIdCard: string;
    forwardedBy: string;
    forwardedByRole: string;
    approvedBy: string;
    approvedByRole: string;
  }) => {
    // 1. Prepare and Save to Database
    if (bookingData.employeeData?.id) {
      try {
        const checkInDate = bookingData.startDate ? new Date(bookingData.startDate) : new Date();
        const checkOutDate = bookingData.endDate ? new Date(bookingData.endDate) : new Date();
        const durationDays = Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24)) || 1;
        
        let mealTotalCalc = 0;
        const processedMeals: any[] = [];
        
        try {
          if (bookingData.meals && typeof bookingData.meals === 'string') {
            const mealsJson = JSON.parse(bookingData.meals);
            const selectedMeals = mealsJson.selectedMeals || {};
            
            Object.keys(selectedMeals).forEach(mealId => {
              const daysIndices = selectedMeals[mealId];
              const mealIdNum = parseInt(mealId);
              const price = 50; 

              daysIndices.forEach((dayIdx: number) => {
                const mealDate = new Date(checkInDate);
                mealDate.setDate(mealDate.getDate() + dayIdx);
                processedMeals.push({ 
                  date: mealDate.toISOString().split('T')[0], 
                  mealId: mealIdNum, 
                  price: price 
                });
                mealTotalCalc += price;
              });
            });
          }
        } catch (e) {
          console.error("Failed to parse meals:", e);
        }

        const roomsToBook = Array.isArray(bookingData.room) ? bookingData.room : [bookingData.room].filter(Boolean);
        const bookingResults = [];

        for (const room of roomsToBook) {
          const bookingPayload = {
            employeeId: bookingData.employeeData.id,
            guestName: bookingData.employeeData.name,
            guestAddress: extraData.guestAddress,
            guestIdCard: extraData.guestIdCard,
            forwardedBy: extraData.forwardedBy,
            forwardedByRole: extraData.forwardedByRole,
            approvedBy: extraData.approvedBy,
            approvedByRole: extraData.approvedByRole,
            roomNumber: String((room as any)?.number || 'N/A'),
            roomType: (room as any)?.type || 'Standard',
            guestHouse: bookingData.guestHouse || "",
            checkIn: checkInDate,
            checkOut: checkOutDate,
            bookingType: (bookingData.bookingType as any) || 'personal',
            totalAmount: (bookingData.payment?.totalCharges || ((bookingData.bookingCharge || 0) * durationDays + mealTotalCalc)) / roomsToBook.length,
            mealTotal: (bookingData.payment?.mealCharges || mealTotalCalc) / roomsToBook.length,
            paymentMethod: bookingData.payment?.method || 'salary',
            meals: processedMeals, // Meals could be per room or per booking, usually per booking but shared here
            adults: (bookingData.guestDetails?.adults || 1) / roomsToBook.length,
            children: (bookingData.guestDetails?.children || 0) / roomsToBook.length,
            childrenAbove10: (bookingData.guestDetails?.childrenAbove10 || 0) / roomsToBook.length,
            singleOccupancy: (bookingData.guestDetails?.singleOccupancy || 0) / roomsToBook.length,
            doubleOccupancy: (bookingData.guestDetails?.doubleOccupancy || 0) / roomsToBook.length
          };

          const result = await createBookingAction(bookingPayload as any);
          bookingResults.push(result);
        }

        const allSuccess = bookingResults.every(r => r.success);
        if (!allSuccess) {
          const errors = bookingResults.filter(r => !r.success).map(r => r.error).join(', ');
          alert("DATABASE ERROR: " + errors);
        } else {
          console.log('✅ All bookings saved successfully');
          alert("Saved successfully!");
        }
      } catch (error) {
        console.error('Critical save error:', error);
      }
    }

    // Redirect to start fresh or back to dashboard
    setBookingData({}); // Clear current booking data
    sessionStorage.removeItem("currentBookingStep");
    sessionStorage.removeItem("currentBookingData");
    if (previousStep === "adminDashboard") {
      setCurrentStep("adminDashboard");
    } else {
      setCurrentStep("roleSelection");
    }
  }

  const handleSubmitToGM = async (extraData: any) => {
    if (bookingData.employeeData && bookingData.room && bookingData.guestHouse) {
      try {
        const { createBookingAction } = await import('@/app/actions/booking-actions');
        
        const checkInDate = bookingData.startDate ? new Date(bookingData.startDate) : new Date();
        const checkOutDate = bookingData.endDate ? new Date(bookingData.endDate) : new Date();
        const durationDays = Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24)) || 1;
        
        const roomsToBook = Array.isArray(bookingData.room) ? bookingData.room : [bookingData.room].filter(Boolean);
        
        for (const room of roomsToBook) {
          const bookingPayload = {
            employeeId: bookingData.employeeData.id,
            guestName: bookingData.employeeData.name,
            guestAddress: extraData.guestAddress,
            guestIdCard: extraData.guestIdCard,
            forwardedBy: extraData.forwardedBy,
            forwardedByRole: extraData.forwardedByRole,
            roomNumber: String((room as any)?.number || 'N/A'),
            roomType: (room as any)?.type || 'Standard',
            guestHouse: bookingData.guestHouse || "",
            checkIn: checkInDate,
            checkOut: checkOutDate,
            bookingType: (bookingData.bookingType as any) || 'personal',
            totalAmount: (bookingData.payment?.totalCharges || (bookingData.bookingCharge || 0) * durationDays) / roomsToBook.length,
            mealTotal: (bookingData.payment?.mealCharges || 0) / roomsToBook.length,
            paymentMethod: bookingData.payment?.method || 'salary',
            status: 'pending' as const,
            adults: (bookingData.guestDetails?.adults || 1) / roomsToBook.length,
            children: (bookingData.guestDetails?.children || 0) / roomsToBook.length,
            childrenAbove10: (bookingData.guestDetails?.childrenAbove10 || 0) / roomsToBook.length,
            singleOccupancy: (bookingData.guestDetails?.singleOccupancy || 0) / roomsToBook.length,
            doubleOccupancy: (bookingData.guestDetails?.doubleOccupancy || 0) / roomsToBook.length,
            decDate: extraData.decDate,
            decPlace: extraData.decPlace,
            signature: extraData.signature
          };

          await createBookingAction(bookingPayload as any);
        }
        
        alert("Requisition Form submitted to Approval Authority successfully!");
        setBookingData({});
        sessionStorage.removeItem("currentBookingStep");
        sessionStorage.removeItem("currentBookingData");
        if (previousStep === "adminDashboard") {
          setCurrentStep("adminDashboard");
        } else {
          setCurrentStep("roleSelection");
        }
      } catch (error) {
        console.error('Submission to GM failed:', error);
        alert("Failed to submit to GM.");
      }
    }
  }

  const handleGMApprove = async (bookingId: number, name: string, role: string) => {
    try {
      const { approveBookingAction } = await import('@/app/actions/booking-actions');
      const result = await approveBookingAction(bookingId, name, role);
      if (result.success) {
        setIsApproved(true);
        alert("Booking Approved Successfully!");
      } else {
        alert("Error: " + result.error);
      }
    } catch (e) {
      console.error(e);
      alert("Approval action failed.");
    }
  }

  const handleGMReject = async (bookingId: number, reason: string = "") => {
    try {
      const { rejectBookingAction } = await import('@/app/actions/booking-actions');
      const result = await rejectBookingAction(bookingId, reason);
      if (result.success) {
        alert("Booking Rejected.");
        setCurrentStep(previousStep === "adminDashboard" ? "adminDashboard" : "gmDashboard");
      } else {
        alert("Error: " + result.error);
      }
    } catch (e) {
      console.error(e);
      alert("Rejection action failed.");
    }
  }


  const handleViewBookings = () => {
    setPreviousStep(currentStep)
    setCurrentStep("bookingsDashboard")
  }

  const handleBookingsBack = () => {
    if (previousStep) {
      setCurrentStep(previousStep)
      setPreviousStep(null)
    } else {
      setCurrentStep("adminLogin")
    }
  }

  const handleViewBoardingBookings = () => {
    setPreviousStep(currentStep)
    setCurrentStep("boardingBookingsDashboard")
  }

  const handleBoardingBookingsBack = () => {
    if (previousStep) {
      setCurrentStep(previousStep)
      setPreviousStep(null)
    } else {
      setCurrentStep("adminLogin")
    }
  }

  const handleCheckout = (booking: any) => {
    setCheckoutBooking(booking)
    setCurrentStep("checkout")
  }

  // Boarding steps
  if (currentStep === "boardingGuestDetails") {
    return (
      <BoardingGuestDetails
        onContinue={handleBoardingGuestDetails}
        onBack={() => setCurrentStep("adminLogin")}
      />
    )
  }

  if (currentStep === "boardingMealSelection" && boardingGuestData) {
    return (
      <BoardingMealSelection
        guestData={boardingGuestData}
        onContinue={handleBoardingMealSelection}
        onBack={() => setCurrentStep("boardingGuestDetails")}
      />
    )
  }

  if (currentStep === "boardingPayment" && boardingGuestData && boardingMealData) {
    return (
      <BoardingPayment
        guestData={boardingGuestData}
        mealData={boardingMealData}
        onConfirm={handleBoardingComplete}
        onBack={() => setCurrentStep("boardingMealSelection")}
      />
    )
  }


  switch (currentStep) {
    case "loading":
      return <LoadingPage onComplete={handleLoadingComplete} />

    case "roleSelection":
      return <RoleSelection onAdminSelect={handleAdminSelect} onGMSelect={handleGMSelect} />

    case "adminLogin":
      return <AdminLogin onLogin={handleAdminLogin} onBack={handleAdminLoginBack} onViewBookings={handleViewBookings} onViewBoardingBookings={handleViewBoardingBookings} onBoarding={handleBoarding} />

    case "boardingBookingsDashboard":
      return <BoardingBookingsDashboard onBack={handleBoardingBookingsBack} />

    case "adminDashboard":
      return <AdminDashboard
        onLogout={() => { sessionStorage.clear(); setCurrentStep("roleSelection"); }}
        onBack={() => setCurrentStep("roleSelection")}
        onStartNewBooking={handleStartNewBooking}
        unlockedRoomIds={unlockedRoomIds}
        onSetUnlockedRoomIds={setUnlockedRoomIds}
        onStartNewBoarding={() => {
          setPreviousStep("adminDashboard");
          setCurrentStep("boardingGuestDetails");
        }}
        onViewForm={(booking: any, mode: 'approve' | 'view') => {
          setSelectedBookingForGM(booking);
          setIsApproved(booking.status === 'confirmed');
          setGmReviewMode(mode);
          setPreviousStep("adminDashboard");
          setCurrentStep("gmReportReview");
        }}
      />

    case "gmLogin":
      return <GMLogin onLogin={handleGMLogin} onBack={() => setCurrentStep("roleSelection")} />

    case "gmDashboard":
      return <GMDashboard 
        onLogout={() => window.location.href = "/"} 
        onBack={() => setCurrentStep("roleSelection")}
        onViewForm={(booking: any) => {
          setSelectedBookingForGM(booking);
          setIsApproved(booking.status === 'confirmed');
          setGmReviewMode('approve');
          setPreviousStep("gmDashboard");
          setCurrentStep("gmReportReview");
        }} 
      />

    case "gmReportReview": {
      const reviewOrigin = previousStep === "adminDashboard" ? "adminDashboard" : "gmDashboard";
      if (!selectedBookingForGM) {
        setCurrentStep(reviewOrigin);
        return null;
      }
      return <ReportPage
        bookingData={{
          id: selectedBookingForGM.id,
          checkIn: new Date(selectedBookingForGM.checkIn),
          checkOut: new Date(selectedBookingForGM.checkOut),
          bookingType: selectedBookingForGM.bookingType || "official",
          employeeData: {
            name: selectedBookingForGM.guestName || "",
            id: selectedBookingForGM.employeeId || "",
            department: "Not Specified",
            designation: "Not Specified"
          },
          guestHouse: selectedBookingForGM.guestHouse || "",
          room: { number: selectedBookingForGM.roomNumber || "", type: selectedBookingForGM.roomType || "" },
          meals: { selectedMeals: {} },
          payment: {
            method: "card",
            roomCharges: Number(selectedBookingForGM.totalAmount) || 0,
            mealCharges: 0,
            totalCharges: Number(selectedBookingForGM.totalAmount) || 0
          },
          guestDetails: {
            adults: selectedBookingForGM.adults || 1,
            children: selectedBookingForGM.children || 0,
            singleOccupancy: selectedBookingForGM.singleOccupancy || 0,
            doubleOccupancy: selectedBookingForGM.doubleOccupancy || 0
          },
          guestAddress: selectedBookingForGM.guestAddress,
          guestIdCard: selectedBookingForGM.guestIdCard,
          forwardedBy: selectedBookingForGM.forwardedBy,
          forwardedByRole: selectedBookingForGM.forwardedByRole,
          approvedBy: selectedBookingForGM.approvedBy,
          approvedByRole: selectedBookingForGM.approvedByRole,
          decDate: selectedBookingForGM.decDate,
          decPlace: selectedBookingForGM.decPlace,
          signature: selectedBookingForGM.signature,
          displayBookingId: selectedBookingForGM.displayBookingId,
        } as any}
        mode={gmReviewMode === 'approve' ? "gm_review" : "view"}
        isApproved={isApproved}
        onApprove={handleGMApprove}
        onReject={handleGMReject}
        onBack={() => setCurrentStep(reviewOrigin)}
        onDone={() => setCurrentStep(reviewOrigin)}
      />
    }

    case "bookingsDashboard":

      return (
        <BookingsDashboard
          onBack={handleBookingsBack}
          onCheckout={handleCheckout}
          onSelectMeals={(booking) => {
            // Pre-fill bookingData so CateringPage has necessary context
            setBookingData({
              ...bookingData,
              bookingId: booking.id, // Store the reference
              employeeData: { name: booking.guestName || "", id: booking.employeeId || "" } as Employee,
              guestHouse: booking.guestHouse,
              room: { number: booking.roomNumber, type: "" },
              startDate: booking.checkIn,
              endDate: booking.checkOut,
              bookingCharge: 0,
            });
            setPreviousStep("bookingsDashboard");
            setCurrentStep("catering");
          }}
        />
      )

    case "employeeDetails":
      return <EmployeeDetails
        onContinue={handleEmployeeDetailsSubmit}
        onBack={handleEmployeeDetailsBack}
        onViewBookings={handleViewBookings}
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
          onViewBookings={handleViewBookings}
          guestHouseData={guestHouseData}
          initialData={{
            checkIn: bookingData.startDate || (bookingData.checkIn ? bookingData.checkIn.toString() : undefined),
            checkOut: bookingData.endDate || (bookingData.checkOut ? bookingData.checkOut.toString() : undefined)
          }}
        />
      )

    case "guestHouseSelection": {
      const isReservedUnlocked = unlockedRoomIds.length > 0;
      return (
        <GuestHouseSelection
          bookingData={{
            ...bookingData,
            checkIn: bookingData.startDate ? new Date(bookingData.startDate) : new Date(),
            checkOut: bookingData.endDate ? new Date(bookingData.endDate) : new Date(),
            meals: bookingData.meals
              ? { grandTotal: { total: parseFloat(bookingData.meals) } }
              : undefined,
            room: { number: "", type: "" },
          }}
          onContinue={handleGuestHouseSubmit}
          onBack={handleGuestHouseBack}
          onViewBookings={handleViewBookings}
          isReservedUnlocked={isReservedUnlocked}
          initialData={{
            guestHouse: bookingData.guestHouse,
            room: bookingData.room
          }}
        />
      )
    }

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
            room: (Array.isArray(bookingData.room) ? bookingData.room : bookingData.room
              ? { number: (typeof bookingData.room === 'string' ? bookingData.room : (bookingData.room as any).number || "") }
              : { number: "" }) as any
          } as any}
          onContinue={handleCateringSubmit}
          onBack={handleCateringBack}
          onViewBookings={handleViewBookings}
          initialData={{
            // Handle both stringified and object versions of meals
            selectedMeals: bookingData.meals
              ? (typeof bookingData.meals === 'string'
                ? JSON.parse(bookingData.meals).selectedMeals
                : (bookingData.meals as any).selectedMeals)
              : undefined,
            customPrices: bookingData.meals
              ? (typeof bookingData.meals === 'string'
                ? JSON.parse(bookingData.meals).customPrices
                : (bookingData.meals as any).customPrices)
              : undefined
          }}
        />
      )

    case "payment":
      return (
        <PaymentPage
          bookingData={{
            ...bookingData,
            bookingType: bookingData.bookingType || "personal",
            bookingCharge: bookingData.bookingCharge || 0,
            checkIn: bookingData.checkIn ? new Date(bookingData.checkIn) : (bookingData.startDate ? new Date(bookingData.startDate) : new Date()),
            checkOut: bookingData.checkOut ? new Date(bookingData.checkOut) : (bookingData.endDate ? new Date(bookingData.endDate) : new Date()),
            meals: bookingData.meals
              ? (typeof bookingData.meals === 'string'
                ? { grandTotal: { total: parseFloat(bookingData.meals) || 0 } }
                : (bookingData.meals as any))
              : { grandTotal: { total: 0 } },
            employeeData: bookingData.employeeData || { name: "" },
            room: (Array.isArray(bookingData.room) ? bookingData.room : bookingData.room
              ? { number: (typeof bookingData.room === 'string' ? bookingData.room : (bookingData.room as any).number || bookingData.room), type: (bookingData.room as any).type || "Standard" }
              : { number: "", type: "Standard" }) as any,
            guestHouse: bookingData.guestHouse || "",
            guestDetails: bookingData.guestDetails || { adults: 1, children: 0, childrenAbove10: 0, singleOccupancy: 1, doubleOccupancy: 0 }
          }}
          onContinue={handlePaymentComplete}
          onBack={handlePaymentBack}
          onViewBookings={handleViewBookings}
        />
      )

    case "mealPayment":
      return (
        <MealPaymentPage
          bookingData={{
            ...bookingData,
            checkIn: bookingData.checkIn ? new Date(bookingData.checkIn) : new Date(bookingData.startDate || new Date()),
            checkOut: bookingData.checkOut ? new Date(bookingData.checkOut) : new Date(bookingData.endDate || new Date()),
            meals: bookingData.meals
              ? (typeof bookingData.meals === 'string'
                ? { grandTotal: { total: parseFloat(bookingData.meals) || 0 } }
                : (bookingData.meals as any))
              : { grandTotal: { total: 0 } },
            employeeData: bookingData.employeeData || { name: "" },
            room: (Array.isArray(bookingData.room) ? bookingData.room : bookingData.room
              ? { number: (typeof bookingData.room === 'string' ? bookingData.room : (bookingData.room as any).number || bookingData.room) }
              : { number: "" }) as any,
            guestHouse: bookingData.guestHouse || "",
          } as any}
          onContinue={handleMealPaymentComplete}
          onBack={handleMealPaymentBack}
          onViewBookings={handleViewBookings}
        />
      )

    case "confirmation":
    case "report":
      {
        const mealsObj = typeof bookingData.meals === 'string'
          ? { selectedMeals: {}, grandTotal: { total: parseFloat(bookingData.meals) || 0 } }
          : bookingData.meals || { selectedMeals: {}, grandTotal: { total: 0 } };

        const employeeInfo = {
          name: bookingData.employeeData?.name || "",
          id: bookingData.employeeData?.id || "",
          designation: (bookingData.employeeData as any)?.designation || "Not Specified",
          department: (bookingData.employeeData as any)?.department || "Not Specified",
        };

        const paymentInfo = bookingData.payment
          ? {
            method: bookingData.payment.method || "card",
            roomCharges: Number(bookingData.payment.roomCharges) || 0,
            mealCharges: Number(bookingData.payment.mealCharges) || 0,
            totalCharges: Number(bookingData.payment.totalCharges) || 0,
            advancePayment: Number(bookingData.payment.advancePayment) || 0,
            remainingPayment: Number(bookingData.payment.remainingPayment) || 0,
          }
          : {
            method: "card",
            roomCharges: 0,
            mealCharges: 0,
            totalCharges: 0,
          };

        return (
          <ReportPage
            bookingData={{
              ...bookingData,
              bookingType: (bookingData.bookingType as any) || "personal",
              checkIn: bookingData.startDate ? new Date(bookingData.startDate) : new Date(),
              checkOut: bookingData.endDate ? new Date(bookingData.endDate) : new Date(),
              employeeData: employeeInfo as any,
              meals: mealsObj as any,
              payment: paymentInfo as any,
              guestHouse: bookingData.guestHouse || "",
              room: (Array.isArray(bookingData.room) ? bookingData.room : bookingData.room
                ? { number: (typeof bookingData.room === 'string' ? bookingData.room : (bookingData.room as any).number || bookingData.room), type: (bookingData.room as any).type || "Standard" }
                : { number: "", type: "Standard" }) as any,
            } as any}
            onDone={handleReportComplete}
            onSubmitToGM={handleSubmitToGM}
            onBack={handleConfirmationBack}
            onViewBookings={handleViewBookings}
          />
        )
      }

    case "checkout":
      return checkoutBooking ? (
        <CheckoutPage
          booking={checkoutBooking}
          onBack={() => setCurrentStep("bookingsDashboard")}
          onDone={() => {
            setCheckoutBooking(null)
            setCurrentStep("bookingsDashboard")
          }}
          onMenu={() => {
            setCheckoutBooking(null)
            setCurrentStep("adminLogin")
          }}
        />
      ) : <LoadingPage onComplete={handleLoadingComplete} />

    default:
      return <LoadingPage onComplete={handleLoadingComplete} />
  }
}
