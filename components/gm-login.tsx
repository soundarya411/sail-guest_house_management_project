"use client"

import { useState } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ShieldCheck } from "lucide-react"

interface GMLoginProps {
  onLogin: () => void;
  onBack?: () => void;
}

export function GMLogin({ onLogin, onBack }: GMLoginProps) {
  const [gmId, setGmId] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!gmId || !password) {
      setError("Please enter both GM ID and Password")
      return
    }

    try {
      setError("")
      setIsLoading(true)

      // Simple hardcoded check for GM
      if (gmId === "GM001" && password === "gm@123") {
        localStorage.setItem('userData', JSON.stringify({
          employeeId: gmId,
          name: "General Manager",
          role: "gm"
        }));
        onLogin();
      } else {
        setError("Invalid General Manager credentials.")
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white p-4">
      <div className="w-full max-w-md">
        <div className="flex justify-center mb-6">
          <Image src="/sail-logo.png" alt="SAIL Logo" width={80} height={80} className="object-contain" />
        </div>

        <Card className="border-2 border-[#002060]/20 shadow-xl">
          <CardHeader className="bg-[#f0f4fa]">
            <CardTitle className="text-[#002060] text-center flex items-center justify-center gap-2">
              <ShieldCheck className="h-6 w-6" />
              General Manager Login
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="gmId">GM ID</Label>
                <Input
                  id="gmId"
                  value={gmId}
                  onChange={(e) => setGmId(e.target.value)}
                  placeholder="Enter GM ID (e.g., GM001)"
                  className="border-[#002060]/20"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="border-[#002060]/20"
                />
              </div>

              {error && <p className="text-red-500 text-sm">{error}</p>}

              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                {onBack && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={onBack}
                    className="w-full border-[#002060] text-[#002060] hover:bg-gray-50"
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
