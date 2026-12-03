
import React from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface FinanceHeaderProps {
  onAddIncome: () => void;
  onAddExpense: () => void;
}

const FinanceHeader: React.FC<FinanceHeaderProps> = ({ onAddIncome, onAddExpense }) => {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 p-4 bg-white rounded-lg border shadow-sm">
      <div className="w-full sm:w-auto">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-1">مالی ریکارڈ</h2>
        <p className="text-sm text-gray-600">Easy Khata App</p>
      </div>
      <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
        <Button 
          className="bg-green-600 hover:bg-green-700 w-full sm:w-auto flex items-center justify-center" 
          onClick={onAddIncome}
          size="sm"
        >
          <Plus className="mr-1 h-4 w-4" /> آمدن شامل کریں
        </Button>
        <Button 
          className="bg-red-600 hover:bg-red-700 w-full sm:w-auto flex items-center justify-center" 
          onClick={onAddExpense}
          size="sm"
        >
          <Plus className="mr-1 h-4 w-4" /> خرچ شامل کریں
        </Button>
      </div>
    </div>
  );
};

export default FinanceHeader;
