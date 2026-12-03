
export type RequestType = "RENT" | "PURCHASE" | "SALE";
export type Source = "WALK_IN" | "REFERRAL" | "WEBSITE" | "PHONE" | "OFFICE";
export type Status = "ACTIVE" | "COMPLETED" | "SOLD" | "RENTED" | "ARCHIVED";

export interface CustomerRequest {
  id: string; // UUID from database
  name: string;
  mobile: string;
  email?: string;
  type: RequestType;
  bedrooms?: number;
  rooms: number;
  budget: number;
  location?: string;
  area?: string;
  details?: string;
  source: Source;
  status: Status;
  createdAt: Date;
  updatedAt: Date;
  familyMembers: number;
  preferredLocation?: string;
  purpose?: string;
  notes?: string;
  availableProperties?: string[];
}

export interface Property {
  id: string; // UUID from database
  title: string;
  type: RequestType;
  rooms: number;
  price: number; // Changed from rate to price to match database
  location?: string;
  area?: string;
  status: "AVAILABLE" | "RENTED" | "SOLD";
  details?: string;
  images?: string[];
  createdAt: Date;
  updatedAt: Date;
  // Local storage compatibility fields
  rate?: number; // For backward compatibility
  isAvailable?: boolean; // For backward compatibility
  ownerName?: string; // For backward compatibility
  ownerContact?: string; // For backward compatibility
}

export interface Receipt {
  id: string;
  receiptNumber: string;
  clientName: string;
  clientContact: string;
  fatherName?: string;
  nicNumber?: string;
  address?: string;
  area?: string;
  plotNo?: string;
  totalAmount: number;
  receivedAmount: number;
  balance: number;
  details?: string;
  isRental: boolean;
  monthlyRent: number;
  requestId?: string;
  userId?: string;
  createdAt: Date;
}

// Finance types
export interface FinanceRecord {
  id: string;
  amount: number;
  description: string;
  category: string;
  date: Date;
  type: 'income' | 'expense'; // Changed to lowercase
}

export interface DailyExpense {
  id: string;
  amount: number;
  description: string;
  category: string;
  date: Date;
  paymentMethod: string;
}

export interface AddIncomeFormData {
  amount: number;
  description: string;
  category: string;
  date?: Date;
}

export interface AddExpenseFormData {
  amount: number;
  description: string;
  category: string;
  paymentMethod: string;
  date?: Date;
}
