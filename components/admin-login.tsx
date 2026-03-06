"use client"

import { useState } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ClipboardList } from "lucide-react"

interface AdminLoginProps {
  onLogin: () => void;
  onBack?: () => void;
  onViewBookings?: () => void;
}

export function AdminLogin({ onLogin, onBack, onViewBookings }: AdminLoginProps) {
  const [adminId, setAdminId] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!adminId || !password) {
      setError("Please enter both Admin ID and Password")
      return
    }

    try {
      setError("") // Clear previous errors
      setIsLoading(true) // Show loading state

      // First try database authentication
      try {
        const response = await fetch('/api/auth', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            employeeId: adminId,
            password: password
          })
        });

        if (response.ok) {
          const data = await response.json();

          if (data.success) {
            // Store user data and token from database
            if (data.token) {
              localStorage.setItem('authToken', data.token);
            }
            if (data.user) {
              localStorage.setItem('userData', JSON.stringify(data.user));
            }
            console.log('✅ Login successful from XAMPP database:', data.user);
            onLogin();
            return;
          }
        }
      } catch (apiError) {
        console.log('API auth failed, trying hardcoded fallback...', apiError);
      }

      // Hardcoded credentials fallback for testing
      const validCredentials = [
        { id: "SAIL_ADMIN", password: "SAIL@2025" },
        { id: "ADMIN001", password: "admin123" },
        { id: "EMP001", password: "emp123" },
        { id: "ADMIN", password: "admin" },
        { id: "admin", password: "admin" },
        { id: "test", password: "test" }
      ];

      const isValidCredential = validCredentials.some(
        cred => adminId === cred.id && password === cred.password
      );

      if (isValidCredential) {
        // Store hardcoded user data
        localStorage.setItem('userData', JSON.stringify({
          employeeId: adminId,
          name: adminId === 'SAIL_ADMIN' ? 'SAIL Administrator' :
            adminId === 'ADMIN001' ? 'System Administrator' :
              adminId === 'EMP001' ? 'Employee User' :
                adminId === 'ADMIN' ? 'Admin User' :
                  adminId === 'admin' ? 'Admin User' :
                    'Test User',
          role: adminId.includes('ADMIN') || adminId === 'admin' || adminId === 'ADMIN' ? 'admin' : 'employee'
        }));
        console.log('✅ Login successful with hardcoded credentials');
        onLogin();
      } else {
        setError("Invalid credentials. Please try again.");
      }

    } catch (error) {
      console.error('Login error:', error);
      setError("Login failed. Please try again.");
    } finally {
      setIsLoading(false) // Hide loading state
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white p-4 relative">
      {/* Top Right Bookings Box */}
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6">
        <Button
          variant="outline"
          className="flex items-center gap-2 border-[1.5px] border-[#002060] text-[#002060] hover:bg-[#002060] hover:text-white"
          onClick={onViewBookings}
        >
          <ClipboardList className="h-4 w-4" />
          <span>Bookings</span>
        </Button>
      </div>

      <div className="w-full max-w-md">
        <div className="flex justify-center mb-6">
          <Image src="/sail-logo.png" alt="SAIL Logo" width={80} height={80} className="object-contain" />
        </div>

        <Card>
          <CardHeader className="bg-[#f0f4fa]">
            <CardTitle className="text-[#002060] text-center">Admin login</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="adminId">Admin ID</Label>
                <Input
                  id="adminId"
                  value={adminId}
                  onChange={(e) => setAdminId(e.target.value)}
                  placeholder="Enter your Admin ID"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                />
              </div>

              {error && <p className="text-red-500 text-sm">{error}</p>}

              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                {onBack && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={onBack}
                    className="w-full"
                  >
                    Back
                  </Button>
                )}
                <Button
                  type="submit"
                  className="w-full text-white bg-[#002060] hover:bg-[#003090]"
                  disabled={isLoading}
                >
                  {isLoading ? "Authenticating..." : "Login"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
