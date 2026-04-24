"use client"

import Image from "next/image"
import { Card, CardContent } from "@/components/ui/card"
import { UserCheck, ShieldCheck } from "lucide-react"

interface RoleSelectionProps {
  onAdminSelect: () => void;
  onGMSelect: () => void;
}

export function RoleSelection({ onAdminSelect, onGMSelect }: RoleSelectionProps) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white p-4">
      <div className="w-full max-w-4xl">
        <div className="flex flex-col items-center mb-12">
          <Image src="/sail-logo.png" alt="SAIL Logo" width={100} height={100} className="object-contain mb-6" />
          <h1 className="text-3xl md:text-4xl font-bold text-[#002060] text-center">SAIL Guest House Management</h1>
          <p className="text-gray-500 mt-4 text-center text-lg">Please select your role to continue</p>
        </div>

        <div className="flex justify-center">
          {/* Admin Role */}
          <Card 
            className="group cursor-pointer hover:border-[#002060] hover:shadow-lg transition-all border-2 border-transparent bg-[#f8fafc] w-full max-w-sm"
            onClick={onAdminSelect}
          >
            <CardContent className="p-8 flex flex-col items-center text-center">
              <div className="w-20 h-20 rounded-full bg-[#e0e7ff] flex items-center justify-center mb-6 text-[#002060] group-hover:bg-[#002060] group-hover:text-white transition-colors">
                <ShieldCheck size={40} />
              </div>
              <h2 className="text-2xl font-bold text-[#002060] mb-3">Admin</h2>
              <p className="text-gray-600">Access full dashboard, manage bookings, revenue reports, and create new bookings.</p>
            </CardContent>
          </Card>
        </div>
      </div>
      
      <div className="mt-16 text-center text-sm text-gray-400">
        &copy; {new Date().getFullYear()} Steel Authority of India Limited. All rights reserved.
      </div>
    </div>
  )
}
