import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import DashboardLayout from "@/components/DashboardLayout";
import { FinanceRecord, DailyExpense } from "@/models/types";
import { useFinanceData } from "@/hooks/useFinanceData";

// Component imports
import FinanceHeader from "@/components/finance/FinanceHeader";
import DateFilter from "@/components/finance/DateFilter";
import FinanceCards from "@/components/finance/FinanceCards";
import EditableIncomeTable from "@/components/finance/EditableIncomeTable";
import EditableExpenseTable from "@/components/finance/EditableExpenseTable";
import AddIncomeDialog, { AddIncomeFormData } from "@/components/finance/AddIncomeDialog";
import AddExpenseDialog, { AddExpenseFormData } from "@/components/finance/AddExpenseDialog";

const Finance = () => {
  const {
    records,
    expenses,
    selectedDate,
    setSelectedDate,
    totalIncome,
    totalExpense,
    netBalance,
    filteredRecords,
    filteredExpenses,
    updateRecord,
    deleteRecord,
    updateExpense,
    deleteExpense,
    addRecord,
    addExpense,
  } = useFinanceData();

  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [isAddIncomeOpen, setIsAddIncomeOpen] = useState(false);

  const [newExpense, setNewExpense] = useState<AddExpenseFormData>({
    date: selectedDate,
    amount: 0,
    description: "",
    category: "OTHER"
  });

  const [newIncome, setNewIncome] = useState<AddIncomeFormData>({
    date: selectedDate,
    amount: 0,
    description: "",
    category: "OTHER"
  });
  
  useEffect(() => {
    setNewExpense(prev => ({ ...prev, date: selectedDate }));
    setNewIncome(prev => ({ ...prev, date: selectedDate }));
  }, [selectedDate]);

  const handleAddExpense = async () => {
    if (!newExpense.amount || !newExpense.description) {
      toast.error("Please fill out all required fields");
      return;
    }

    const expenseToAdd: DailyExpense = {
      id: `expense-${Date.now()}-${Math.random()}`,
      date: newExpense.date || new Date(),
      amount: Number(newExpense.amount),
      description: newExpense.description || "",
      category: newExpense.category as "OFFICE" | "MARKETING" | "TRANSPORT" | "OTHER",
      paymentMethod: "CASH",
    };
    
    try { await addExpense(expenseToAdd); setIsAddExpenseOpen(false); toast.success("Expense added successfully"); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Could not save expense"); return; }
    
    setNewExpense({
      date: selectedDate,
      amount: 0,
      description: "",
      category: "OTHER"
    });
  };

  const handleAddIncome = async () => {
    if (!newIncome.amount || !newIncome.description) {
      toast.error("Please fill out all required fields");
      return;
    }

    const incomeToAdd: FinanceRecord = {
      id: `income-${Date.now()}-${Math.random()}`,
      date: newIncome.date || new Date(),
      amount: Number(newIncome.amount),
      description: newIncome.description || "",
      type: "income",
      category: newIncome.category as "ADVANCE" | "COMMISSION" | "MARKETING" | "OTHER" | "OFFICE" | "TRANSPORT",
    };
    
    try { await addRecord(incomeToAdd); setIsAddIncomeOpen(false); toast.success("Income added successfully"); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Could not save income"); return; }
    
    setNewIncome({
      date: selectedDate,
      amount: 0,
      description: "",
      category: "OTHER"
    });
  };

  return (
    <DashboardLayout title="آسان کھاتہ (Easy Khata)">
      <div className="space-y-4 sm:space-y-6 max-w-7xl mx-auto px-2 sm:px-4">
        <FinanceHeader 
          onAddIncome={() => setIsAddIncomeOpen(true)} 
          onAddExpense={() => setIsAddExpenseOpen(true)} 
        />
        
        <DateFilter 
          selectedDate={selectedDate} 
          onSelectDate={setSelectedDate} 
        />

        <FinanceCards 
          totalIncome={totalIncome} 
          totalExpense={totalExpense} 
          netBalance={netBalance} 
        />
        
        <div className="grid gap-4 sm:gap-6">
          <EditableIncomeTable 
            records={filteredRecords} 
            onUpdate={updateRecord}
            onDelete={deleteRecord}
          />
          
          <EditableExpenseTable 
            expenses={filteredExpenses} 
            onUpdate={updateExpense}
            onDelete={deleteExpense}
          />
        </div>
      </div>
      
      <AddIncomeDialog
        isOpen={isAddIncomeOpen}
        onOpenChange={setIsAddIncomeOpen}
        formData={newIncome}
        onFormChange={(data: Partial<AddIncomeFormData>) => setNewIncome({...newIncome, ...data})}
        onSubmit={handleAddIncome}
      />

      <AddExpenseDialog
        isOpen={isAddExpenseOpen}
        onOpenChange={setIsAddExpenseOpen}
        formData={newExpense}
        onFormChange={(data: Partial<AddExpenseFormData>) => setNewExpense({...newExpense, ...data})}
        onSubmit={handleAddExpense}
      />
    </DashboardLayout>
  );
};

export default Finance;
