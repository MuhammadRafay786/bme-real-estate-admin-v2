
import React, { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Building, PlusCircle, DollarSign } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard");
    }
  }, [isAuthenticated, navigate]);

  return (
    <div className="min-h-screen flex flex-col">
      <nav className="bg-bme-green text-white p-3 sm:p-4">
        <div className="container mx-auto flex flex-col sm:flex-row justify-between items-center gap-3">
          <div className="flex items-center">
            <div className="mr-2 bg-white rounded-full p-1">
              <div className="bg-bme-green text-white rounded-full h-6 w-6 sm:h-8 sm:w-8 flex items-center justify-center">
                <span className="font-bold text-xs sm:text-sm">BME</span>
              </div>
            </div>
            <div className="text-center sm:text-left">
              <h1 className="text-lg sm:text-xl font-bold">BISMILLAH BME</h1>
              <p className="text-xs">REAL ESTATE & MARKETING</p>
            </div>
          </div>
          <Button 
            onClick={() => navigate("/login")}
            className="bg-bme-gold text-bme-dark hover:bg-bme-gold/90 w-full sm:w-auto"
            size="sm"
          >
            Admin Login
          </Button>
        </div>
      </nav>
      
      <main className="flex-1 bg-gradient-to-b from-gray-50 to-gray-100">
        <div className="container mx-auto py-8 sm:py-12 lg:py-16 px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-bme-green mb-4">
              Property Management System
            </h2>
            <p className="text-sm sm:text-base lg:text-lg text-gray-600 mb-6 sm:mb-8">
              A complete solution for real estate agencies to manage properties, 
              customer requests, and financial records.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                onClick={() => navigate("/login")}
                className="bg-bme-green hover:bg-bme-green/90 text-white py-4 sm:py-6 px-6 sm:px-8 text-base sm:text-lg w-full sm:w-auto"
              >
                Admin Portal
              </Button>
            </div>
          </div>

          <div className="mt-8 sm:mt-12 lg:mt-16 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
            <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-bme-green/10 rounded-full flex items-center justify-center mb-4">
                <Building className="h-5 w-5 sm:h-6 sm:w-6 text-bme-green" />
              </div>
              <h3 className="text-lg sm:text-xl font-semibold mb-2">Property Management</h3>
              <p className="text-sm sm:text-base text-gray-600">
                Manage all your properties in one place. Track availability, details and automate matching with customer requests.
              </p>
            </div>

            <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-bme-gold/10 rounded-full flex items-center justify-center mb-4">
                <PlusCircle className="h-5 w-5 sm:h-6 sm:w-6 text-bme-gold" />
              </div>
              <h3 className="text-lg sm:text-xl font-semibold mb-2">Customer Requests</h3>
              <p className="text-sm sm:text-base text-gray-600">
                Easily manage customer inquiries, track status, and generate professional receipts and agreements.
              </p>
            </div>

            <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                <DollarSign className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600" />
              </div>
              <h3 className="text-lg sm:text-xl font-semibold mb-2">Financial Tracking</h3>
              <p className="text-sm sm:text-base text-gray-600">
                Keep track of all financial transactions, advances paid, and generate summaries for any time period.
              </p>
            </div>
          </div>
        </div>
      </main>
      
      <footer className="bg-bme-dark text-white p-4 sm:p-6">
        <div className="container mx-auto">
          <div className="flex flex-col md:flex-row justify-between gap-4">
            <div>
              <p className="font-medium text-sm sm:text-base">BISMILLAH BME REAL ESTATE & MARKETING</p>
              <p className="text-xs sm:text-sm mt-2">
                STREET # 20, ALLAHBAKSH GOTH, AHSANABAD, <br />
                SECTOR 10, KARACHI
              </p>
            </div>
            <div className="mt-4 md:mt-0">
              <p className="font-medium text-sm sm:text-base">Contact</p>
              <p className="text-xs sm:text-sm mt-2">Phone: 0300-2729083</p>
              <p className="text-xs sm:text-sm">WhatsApp: 0334-3543510</p>
            </div>
          </div>
          <div className="mt-6 pt-4 border-t border-white/20 text-center text-xs sm:text-sm">
            <p>© 2024 BME Real Estate & Marketing. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
