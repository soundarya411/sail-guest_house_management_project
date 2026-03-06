import Image from "next/image"
import { Button } from "@/components/ui/button"
import { MapPin, Phone, Clock } from "lucide-react"

interface HeroPageProps {
  onProceed: () => void;
}

export function HeroPage({ onProceed }: HeroPageProps) {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="flex items-center justify-between px-8 py-4 bg-white border-b">
        <div className="flex items-center gap-3">
          <Image src="/sail-logo.png" alt="SAIL Logo" width={40} height={40} className="object-contain" />
          <span className="font-bold text-[#002060] text-xl">Guest House Management</span>
        </div>
        <nav className="hidden md:flex gap-6 text-sm font-medium text-gray-600">
          <a href="#" className="hover:text-[#002060]">Home</a>
          <a href="#" className="hover:text-[#002060]">Login</a>
          <a href="#" className="hover:text-[#002060]">Admin</a>
          <a href="#" className="hover:text-[#002060]">About</a>
        </nav>
      </header>

      <main className="container mx-auto px-4 py-12 max-w-6xl">
        {/* Welcome Section */}
        <div className="flex flex-col-reverse md:flex-row items-center justify-between mb-24 gap-12 text-center md:text-left">
          <div className="md:w-1/2">
            <h1 className="text-4xl md:text-5xl font-bold text-[#002060] leading-tight mb-6">
              Welcome to SAIL Guest<br />House Management
            </h1>
            <p className="text-gray-600 mb-8 max-w-md text-sm md:text-base mx-auto md:mx-0">
              A comprehensive solution for managing guest house accommodations for Steel Authority of India Limited employees. Book rooms, select meals, and manage your stay with ease.
            </p>
            <div className="flex gap-4 justify-center md:justify-start">
              <Button onClick={onProceed} className="bg-[#002060] hover:bg-[#003090] text-white">
                Employee Login <span className="ml-2">→</span>
              </Button>
              <Button variant="outline" className="border-[#002060] text-[#002060] px-6">
                Admin Login <span className="ml-2">→</span>
              </Button>
            </div>
          </div>
          <div className="md:w-1/2 flex justify-center">
            <div className="relative w-64 h-64 md:w-80 md:h-80">
              <Image src="/sail-logo.png" alt="SAIL Logo" fill className="object-contain" />
            </div>
          </div>
        </div>

        {/* Our Guest Houses Section */}
        <section className="mb-24">
          <h2 className="text-2xl font-bold text-[#002060] text-center mb-8">Our Guest Houses</h2>
          <div className="grid md:grid-cols-2 gap-8">

            {/* Steel House */}
            <div className="border border-gray-200 rounded-lg overflow-hidden flex flex-col h-full bg-white shadow-sm">
              <div className="bg-[#f4f7fb] p-4 font-bold text-[#002060] border-b border-gray-200">
                Steel House
              </div>
              <div className="p-6 flex flex-col flex-grow">
                <div className="bg-gray-200 h-64 w-full mb-6 rounded flex items-center justify-center text-gray-400">
                  {/* Image Placeholder matches the screenshot */}
                </div>
                <p className="text-sm text-gray-600 mb-6">
                  Premium accommodations designed for executives and management personnel. Featuring luxurious suites, conference facilities, and premium dining options.
                </p>
                <div className="space-y-3 mt-auto text-xs text-gray-700 font-medium">
                  <div className="flex items-center gap-3">
                    <MapPin size={14} className="text-gray-500" /> SAIL Township, Block A, Salem
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone size={14} className="text-gray-500" /> +91 427-2346700
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock size={14} className="text-gray-500" /> Check-in: 12:00 PM, Check-out: 11:00 AM
                  </div>
                </div>
              </div>
            </div>

            {/* Mohan Guest House */}
            <div className="border border-gray-200 rounded-lg overflow-hidden flex flex-col h-full bg-white shadow-sm">
              <div className="bg-[#f4f7fb] p-4 font-bold text-[#002060] border-b border-gray-200">
                Mohan Guest House
              </div>
              <div className="p-6 flex flex-col flex-grow">
                <div className="bg-gray-200 h-64 w-full mb-6 rounded flex items-center justify-center text-gray-400">
                  {/* Image Placeholder matches the screenshot */}
                </div>
                <p className="text-sm text-gray-600 mb-6">
                  Comfortable accommodations for all SAIL employees. Offering well-appointed rooms, dining facilities, and all essential amenities for a pleasant stay.
                </p>
                <div className="space-y-3 mt-auto text-xs text-gray-700 font-medium">
                  <div className="flex items-center gap-3">
                    <MapPin size={14} className="text-gray-500" /> Mohan Nagar, SAIL Colony, Salem
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone size={14} className="text-gray-500" /> +91 427-2346800
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock size={14} className="text-gray-500" /> Check-in: 12:00 PM, Check-out: 11:00 AM
                  </div>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* How It Works Section */}
        <section>
          <h2 className="text-2xl font-bold text-[#002060] text-center mb-8">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-6">

            <div className="border border-gray-200 rounded-lg p-6 text-center shadow-sm">
              <div className="w-10 h-10 rounded-full bg-[#002060] text-white flex items-center justify-center mx-auto mb-4 font-bold">1</div>
              <h3 className="font-bold text-gray-900 mb-2">Login</h3>
              <p className="text-xs text-gray-500">Sign in with your employee ID to access the guest house booking system.</p>
            </div>

            <div className="border border-gray-200 rounded-lg p-6 text-center shadow-sm">
              <div className="w-10 h-10 rounded-full bg-[#002060] text-white flex items-center justify-center mx-auto mb-4 font-bold">2</div>
              <h3 className="font-bold text-gray-900 mb-2">Book a Room</h3>
              <p className="text-xs text-gray-500">Select your preferred guest house, room type, and dates for your stay.</p>
            </div>

            <div className="border border-gray-200 rounded-lg p-6 text-center shadow-sm">
              <div className="w-10 h-10 rounded-full bg-[#002060] text-white flex items-center justify-center mx-auto mb-4 font-bold">3</div>
              <h3 className="font-bold text-gray-900 mb-2">Confirm & Pay</h3>
              <p className="text-xs text-gray-500">Review your booking details, select meal options, and complete the payment.</p>
            </div>

          </div>
        </section>

      </main>
    </div>
  )
}
