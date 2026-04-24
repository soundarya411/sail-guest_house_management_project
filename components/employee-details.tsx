"use client"

import { useState } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { HelpCircle, ClipboardList } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { fetchEmployeeAction } from "@/app/actions/employee-actions"
import { Employee } from "../models/employee"

interface EmployeeDetailsProps {
  onContinue: (data: { employeeData: Employee; bookingType: string; bookingCharge: number }) => void;
  onBack?: () => void;
  initialData?: {
    employeeData?: Employee;
    bookingType?: string;
  };
  onViewBookings?: () => void;
}

// Local interface removed, using import from ../models/employee

export function EmployeeDetails({ onContinue, onBack, initialData, onViewBookings }: EmployeeDetailsProps) {
  const [employeeId, setEmployeeId] = useState(initialData?.employeeData?.id || "")
  const [bookingType, setBookingType] = useState(initialData?.bookingType || "personal")

  const [employeeData, setEmployeeData] = useState<Employee | null>(initialData?.employeeData || null)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [recommendation, setRecommendation] = useState<string>(
    initialData?.employeeData ? getGuestHouseRecommendation(initialData.employeeData.designation) : ""
  )

  function getGuestHouseRecommendation(designation: string | undefined) {
    if (!designation) return "Mohan Nagar"; // Default fallback
    const seniorDesignations = ['GM', 'President', 'General Manager', 'Chief Executive'];
    return seniorDesignations.some(d => designation.toLowerCase().includes(d.toLowerCase()))
      ? "Stainless House"
      : "Mohan Nagar";
  }

  const handleFetchEmployee = async () => {
    if (!employeeId) {
      setError("Please enter an Employee ID")
      return
    }

    setLoading(true)
    setError("")

    try {
      console.log('Calling server action for:', employeeId);

      // Ensure this runs only on client side to avoid hydration issues
      if (typeof window === 'undefined') {
        setError("Please wait for page to load completely")
        setLoading(false)
        return
      }

      // Use server action to get employee data directly from XAMPP database
      const result = await fetchEmployeeAction(employeeId);

      if (result.success && result.employee) {
        const fetchedEmployee = result.employee;
        const employeeData = {
          id: fetchedEmployee.employeeId,
          name: fetchedEmployee.name,
          department: fetchedEmployee.department || "Not specified",
          designation: fetchedEmployee.role === 'admin' ? 'Administrator' : 'Employee',
          aadharId: "XXXX-XXXX-XXXX", // Privacy protected
          phoneNumber: fetchedEmployee.phone || "Not provided",
          address: fetchedEmployee.address || "Not provided",
          email: fetchedEmployee.email || "Not provided",
        }

        setEmployeeData(employeeData)
        setRecommendation(getGuestHouseRecommendation(employeeData.designation))
        console.log('Employee data set:', employeeData);
      } else {
        setError(result.error || "Employee not found in database")
        setEmployeeData(null)
      }

    } catch (error) {
      console.error('Error fetching employee:', error);
      setError("Failed to fetch employee details from XAMPP database. Please try again.")
      setEmployeeData(null)
    } finally {
      setLoading(false)
    }
  }

  const handleContinue = () => {
    if (!employeeData) {
      setError("Please fetch employee details first")
      return
    }

    if (!bookingType) {
      setError("Please select a booking type")
      return
    }

    onContinue({
      employeeData,
      bookingType,
      bookingCharge: bookingType === "company" ? 0 : (bookingType === "personal" ? 2000 : 2500),
    })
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
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader className="bg-[#f0f4fa]">
              <CardTitle className="text-[#002060]">Employee Details</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-6">
                <div className="space-y-4">
                  <div className="flex flex-col md:flex-row gap-4 items-end">
                    <div className="flex-1 space-y-2">
                      <Label htmlFor="employeeId">Employee ID</Label>
                      <Input
                        id="employeeId"
                        value={employeeId}
                        onChange={(e) => setEmployeeId(e.target.value)}
                        placeholder="Enter Employee ID"
                      />
                    </div>
                    <Button
                      onClick={handleFetchEmployee}
                      className="bg-[#002060] text-white hover:bg-[#003090]"
                      disabled={loading}
                    >
                      {loading ? "Fetching..." : "Fetch Details"}
                    </Button>
                  </div>

                  {error && <p className="text-red-500 text-sm">{error}</p>}

                  {employeeData && (
                    <div className="bg-gray-50 p-4 rounded-md space-y-2">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <h3 className="text-sm font-medium text-gray-500">Employee Name</h3>
                          <p className="font-medium">{employeeData.name}</p>
                        </div>
                        <div>
                          <h3 className="text-sm font-medium text-gray-500">Employee ID</h3>
                          <p className="font-medium">{employeeData.id}</p>
                        </div>
                        <div>
                          <h3 className="text-sm font-medium text-gray-500">Department</h3>
                          <p className="font-medium">{employeeData.department}</p>
                        </div>
                        <div>
                          <h3 className="text-sm font-medium text-gray-500">Designation</h3>
                          <p className="font-medium">{employeeData.designation}</p>
                        </div>
                        <div>
                          <h3 className="text-sm font-medium text-gray-500">Aadhar ID</h3>
                          <p className="font-medium">{employeeData.aadharId}</p>
                        </div>
                        <div>
                          <h3 className="text-sm font-medium text-gray-500">Phone Number</h3>
                          <p className="font-medium">{employeeData.phoneNumber}</p>
                        </div>
                        <div className="md:col-span-2">
                          <h3 className="text-sm font-medium text-gray-500">Address</h3>
                          <p className="font-medium">{employeeData.address}</p>
                        </div>
                        <div>
                          <h3 className="text-sm font-medium text-gray-500">Email</h3>
                          <p className="font-medium">{employeeData.email}</p>
                        </div>
                      </div>

                      <Alert className={recommendation === "Stainless House" ? "bg-blue-50" : "bg-green-50"}>
                        <AlertDescription className="text-sm">
                          <span className="font-medium">Recommended Guest House: </span>
                          {recommendation}
                          {recommendation === "Stainless House" ? (
                            <p className="mt-1 text-xs text-gray-600">
                              Based on your senior designation, we recommend the premium Stainless House accommodation.
                            </p>
                          ) : (
                            <p className="mt-1 text-xs text-gray-600">
                              We recommend the comfortable Mohan Nagar Guest House for your stay.
                            </p>
                          )}
                        </AlertDescription>
                      </Alert>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <div className="flex items-center">
                    <h3 className="font-medium">Booking Type</h3>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-auto p-0 ml-2">
                            <HelpCircle className="h-4 w-4 text-gray-500" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p className="max-w-xs">
                            Personal Booking: For personal use
                            <br />
                            Official Booking: For official purposes
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>

                  <RadioGroup value={bookingType} onValueChange={setBookingType}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="personal" id="personal" />
                      <Label htmlFor="personal">Personal Booking </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="official" id="official" />
                      <Label htmlFor="official">Official Booking</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="company" id="company" />
                      <Label htmlFor="company">Company Guest</Label>
                    </div>
                  </RadioGroup>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  {onBack && (
                    <Button
                      variant="outline"
                      onClick={onBack}
                      className="w-full"
                    >
                      Back
                    </Button>
                  )}
                  <Button
                    onClick={handleContinue}
                    className="w-full bg-[#002060] text-white hover:bg-[#003090]"
                    disabled={!employeeData}
                  >
                    Continue to Booking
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
