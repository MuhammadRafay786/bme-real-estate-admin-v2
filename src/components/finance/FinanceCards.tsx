
import React from "react";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";

interface FinanceCardsProps {
  totalIncome: number;
  totalExpense: number;
  netBalance: number;
}

const FinanceCards: React.FC<FinanceCardsProps> = ({ totalIncome, totalExpense, netBalance }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6 mb-6">
      <Card className="border-l-4 border-l-green-500">
        <CardHeader className="pb-2">
          <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center justify-between">
            <span>کل آمدن</span>
            <span className="text-green-600">↗️</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="text-lg sm:text-xl lg:text-2xl font-bold text-green-600">
            ₨{totalIncome.toLocaleString()}
          </div>
          <p className="text-xs text-gray-500 mt-1">Total Income</p>
        </CardContent>
      </Card>
      
      <Card className="border-l-4 border-l-red-500">
        <CardHeader className="pb-2">
          <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center justify-between">
            <span>کل خرچ</span>
            <span className="text-red-600">↘️</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="text-lg sm:text-xl lg:text-2xl font-bold text-red-600">
            ₨{totalExpense.toLocaleString()}
          </div>
          <p className="text-xs text-gray-500 mt-1">Total Expense</p>
        </CardContent>
      </Card>
      
      <Card className={`border-l-4 ${netBalance >= 0 ? 'border-l-blue-500' : 'border-l-orange-500'} sm:col-span-2 lg:col-span-1`}>
        <CardHeader className="pb-2">
          <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center justify-between">
            <span>خالص بیلنس</span>
            <span className={netBalance >= 0 ? 'text-blue-600' : 'text-orange-600'}>
              {netBalance >= 0 ? '💰' : '⚠️'}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className={`text-lg sm:text-xl lg:text-2xl font-bold ${netBalance >= 0 ? 'text-blue-600' : 'text-orange-600'}`}>
            ₨{netBalance.toLocaleString()}
          </div>
          <p className="text-xs text-gray-500 mt-1">Net Balance</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default FinanceCards;
