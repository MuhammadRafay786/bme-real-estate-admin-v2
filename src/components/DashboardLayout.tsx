
import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Home, Building, DollarSign, PlusCircle, LogOut, Receipt, Image, Menu, X } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface DashboardLayoutProps {
  children: React.ReactNode;
  title: string;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children, title }) => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex relative">
      {/* Enhanced Watermark Background - Using the repeating logo pattern */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute inset-0" style={{ 
          backgroundImage: `url('/lovable-uploads/31cfa9e9-911e-424a-ad30-21a82e0cf5b3.png')`, 
          backgroundRepeat: 'repeat', 
          backgroundSize: '200px',
          opacity: 0.05
        }}></div>
      </div>
      
      {/* Multiple Logo watermarks scattered throughout */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        {[...Array(8)].map((_, i) => (
          <div 
            key={i} 
            className="absolute hidden lg:block"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              transform: `rotate(${Math.random() * 45 - 22.5}deg)`,
              zIndex: 1
            }}
          >
            <img 
              src="/lovable-uploads/e606caf1-b057-4dda-86de-c1c3eb63b486.png" 
              alt="BME Logo" 
              className="h-24 opacity-[0.04]"
            />
          </div>
        ))}
      </div>
      
      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
          onClick={closeMobileMenu}
        />
      )}
      
      {/* Sidebar - Desktop */}
      <div className="bg-bme-green text-white w-64 fixed h-screen p-4 overflow-y-auto z-10 hidden lg:block">
        <div className="flex items-center justify-center mb-8 mt-4">
          <img 
            src="/lovable-uploads/61f4507f-3b20-4d0c-bb34-192def217594.png" 
            alt="BME Logo" 
            className="h-16"
          />
        </div>

        <nav className="space-y-2">
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              cn(
                "flex items-center px-4 py-3 rounded-md transition-colors",
                isActive
                  ? "bg-bme-gold text-bme-dark"
                  : "hover:bg-bme-green/80"
              )
            }
          >
            <Home className="mr-3 h-5 w-5" />
            Dashboard
          </NavLink>
          
          <NavLink
            to="/properties"
            className={({ isActive }) =>
              cn(
                "flex items-center px-4 py-3 rounded-md transition-colors",
                isActive
                  ? "bg-bme-gold text-bme-dark"
                  : "hover:bg-bme-green/80"
              )
            }
          >
            <Building className="mr-3 h-5 w-5" />
            Properties
          </NavLink>
          
          <NavLink
            to="/finance"
            className={({ isActive }) =>
              cn(
                "flex items-center px-4 py-3 rounded-md transition-colors",
                isActive
                  ? "bg-bme-gold text-bme-dark"
                  : "hover:bg-bme-green/80"
              )
            }
          >
            <DollarSign className="mr-3 h-5 w-5" />
            Finance
          </NavLink>
          
          <NavLink
            to="/add-request"
            className={({ isActive }) =>
              cn(
                "flex items-center px-4 py-3 rounded-md transition-colors",
                isActive
                  ? "bg-bme-gold text-bme-dark"
                  : "hover:bg-bme-green/80"
              )
            }
          >
            <PlusCircle className="mr-3 h-5 w-5" />
            Add Request
          </NavLink>
          
          <NavLink
            to="/receipts"
            className={({ isActive }) =>
              cn(
                "flex items-center px-4 py-3 rounded-md transition-colors",
                isActive
                  ? "bg-bme-gold text-bme-dark"
                  : "hover:bg-bme-green/80"
              )
            }
          >
            <Receipt className="mr-3 h-5 w-5" />
            Receipts
          </NavLink>
          
          <NavLink
            to="/make-flyers"
            className={({ isActive }) =>
              cn(
                "flex items-center px-4 py-3 rounded-md transition-colors",
                isActive
                  ? "bg-bme-gold text-bme-dark"
                  : "hover:bg-bme-green/80"
              )
            }
          >
            <Image className="mr-3 h-5 w-5" />
            Make Flyers
          </NavLink>
        </nav>

        <div className="absolute bottom-0 left-0 w-64 p-4 bg-bme-green">
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <p className="text-sm font-medium truncate">{user?.email}</p>
              <p className="text-xs opacity-70">Admin</p>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 rounded-full hover:bg-white/10"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Sidebar */}
      <div className={cn(
        "bg-bme-green text-white w-64 fixed h-screen p-4 overflow-y-auto z-30 transform transition-transform duration-300 lg:hidden",
        isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex items-center justify-between mb-8">
          <img 
            src="/lovable-uploads/61f4507f-3b20-4d0c-bb34-192def217594.png" 
            alt="BME Logo" 
            className="h-12"
          />
          <Button
            variant="ghost"
            size="sm"
            onClick={closeMobileMenu}
            className="text-white hover:bg-white/10 p-2"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <nav className="space-y-2">
          <NavLink
            to="/dashboard"
            onClick={closeMobileMenu}
            className={({ isActive }) =>
              cn(
                "flex items-center px-4 py-3 rounded-md transition-colors",
                isActive
                  ? "bg-bme-gold text-bme-dark"
                  : "hover:bg-bme-green/80"
              )
            }
          >
            <Home className="mr-3 h-5 w-5" />
            Dashboard
          </NavLink>
          
          <NavLink
            to="/properties"
            onClick={closeMobileMenu}
            className={({ isActive }) =>
              cn(
                "flex items-center px-4 py-3 rounded-md transition-colors",
                isActive
                  ? "bg-bme-gold text-bme-dark"
                  : "hover:bg-bme-green/80"
              )
            }
          >
            <Building className="mr-3 h-5 w-5" />
            Properties
          </NavLink>
          
          <NavLink
            to="/finance"
            onClick={closeMobileMenu}
            className={({ isActive }) =>
              cn(
                "flex items-center px-4 py-3 rounded-md transition-colors",
                isActive
                  ? "bg-bme-gold text-bme-dark"
                  : "hover:bg-bme-green/80"
              )
            }
          >
            <DollarSign className="mr-3 h-5 w-5" />
            Finance
          </NavLink>
          
          <NavLink
            to="/add-request"
            onClick={closeMobileMenu}
            className={({ isActive }) =>
              cn(
                "flex items-center px-4 py-3 rounded-md transition-colors",
                isActive
                  ? "bg-bme-gold text-bme-dark"
                  : "hover:bg-bme-green/80"
              )
            }
          >
            <PlusCircle className="mr-3 h-5 w-5" />
            Add Request
          </NavLink>
          
          <NavLink
            to="/receipts"
            onClick={closeMobileMenu}
            className={({ isActive }) =>
              cn(
                "flex items-center px-4 py-3 rounded-md transition-colors",
                isActive
                  ? "bg-bme-gold text-bme-dark"
                  : "hover:bg-bme-green/80"
              )
            }
          >
            <Receipt className="mr-3 h-5 w-5" />
            Receipts
          </NavLink>
          
          <NavLink
            to="/make-flyers"
            onClick={closeMobileMenu}
            className={({ isActive }) =>
              cn(
                "flex items-center px-4 py-3 rounded-md transition-colors",
                isActive
                  ? "bg-bme-gold text-bme-dark"
                  : "hover:bg-bme-green/80"
              )
            }
          >
            <Image className="mr-3 h-5 w-5" />
            Make Flyers
          </NavLink>
        </nav>

        <div className="absolute bottom-0 left-0 w-64 p-4 bg-bme-green">
          <div className="flex items-center justify-between">
            <div className="flex flex-col flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.email}</p>
              <p className="text-xs opacity-70">Admin</p>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 rounded-full hover:bg-white/10 ml-2"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main content with responsive margin */}
      <div className="flex-1 lg:ml-64 relative z-10">
        {/* Mobile Header */}
        <header className="bg-white border-b p-4 sticky top-0 z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleMobileMenu}
                className="mr-3 lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </Button>
              <h1 className="text-lg sm:text-xl lg:text-2xl font-bold truncate">{title}</h1>
            </div>
            {/* Mobile logout button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="lg:hidden"
            >
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </header>
        
        <main className="p-2 sm:p-4 lg:p-6">
          <div className="container mx-auto max-w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
