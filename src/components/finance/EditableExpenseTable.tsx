
import React, { useState } from "react";
import { DailyExpense } from "@/models/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Pencil, Save, X, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface EditableExpenseTableProps {
  expenses: DailyExpense[];
  onUpdate: (id: string, updatedExpense: Partial<DailyExpense>) => void;
  onDelete: (id: string) => void;
}

const EditableExpenseTable: React.FC<EditableExpenseTableProps> = ({ 
  expenses, 
  onUpdate, 
  onDelete 
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<DailyExpense>>({});

  const startEdit = (expense: DailyExpense) => {
    setEditingId(expense.id);
    setEditForm({
      amount: expense.amount,
      description: expense.description,
      category: expense.category,
    });
  };

  const saveEdit = () => {
    if (editingId && editForm.amount && editForm.description) {
      onUpdate(editingId, editForm);
      setEditingId(null);
      setEditForm({});
      toast.success("Expense record updated successfully");
    } else {
      toast.error("Please fill all required fields");
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  const handleDelete = (id: string) => {
    onDelete(id);
    toast.success("Expense record deleted");
  };

  return (
    <div className="bg-white rounded-lg border shadow-sm">
      <div className="p-3 sm:p-4 border-b bg-red-50">
        <div className="flex items-center justify-between">
          <h3 className="text-base sm:text-lg font-semibold text-red-800">خرچ (Expenses)</h3>
          <div className="text-xs sm:text-sm text-red-600 font-medium">
            {expenses.length} records
          </div>
        </div>
      </div>
      
      {/* Mobile Card View */}
      <div className="block sm:hidden">
        {expenses.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            <div className="text-4xl mb-2">💸</div>
            <p className="text-sm">ابھی تک کوئی خرچ ریکارڈ نہیں ہے</p>
          </div>
        ) : (
          <div className="divide-y">
            {expenses.map((expense) => (
              <div key={expense.id} className="p-4 space-y-3">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="text-sm text-gray-500">{expense.date.toLocaleDateString()}</div>
                    {editingId === expense.id ? (
                      <Input
                        value={editForm.description || ''}
                        onChange={(e) => setEditForm({...editForm, description: e.target.value})}
                        className="mt-1 text-sm"
                        placeholder="تفصیل"
                      />
                    ) : (
                      <div className="font-medium text-gray-900 mt-1">{expense.description}</div>
                    )}
                  </div>
                  <div className="text-right ml-3">
                    {editingId === expense.id ? (
                      <Input
                        type="number"
                        value={editForm.amount || ''}
                        onChange={(e) => setEditForm({...editForm, amount: parseFloat(e.target.value)})}
                        className="w-24 text-right text-sm"
                      />
                    ) : (
                      <span className="font-bold text-red-600 text-lg">
                        ₨{expense.amount.toLocaleString()}
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    {editingId === expense.id ? (
                      <Input
                        value={editForm.category || ''}
                        onChange={(e) => setEditForm({...editForm, category: e.target.value})}
                        className="text-xs"
                        placeholder="کیٹیگری"
                      />
                    ) : (
                      <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">
                        {expense.category}
                      </span>
                    )}
                  </div>
                  
                  <div className="flex gap-1">
                    {editingId === expense.id ? (
                      <>
                        <Button size="sm" onClick={saveEdit} className="bg-green-600 hover:bg-green-700 h-8 w-8 p-0">
                          <Save className="h-3 w-3" />
                        </Button>
                        <Button size="sm" variant="outline" onClick={cancelEdit} className="h-8 w-8 p-0">
                          <X className="h-3 w-3" />
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button size="sm" variant="outline" onClick={() => startEdit(expense)} className="h-8 w-8 p-0">
                          <Pencil className="h-3 w-3" />
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleDelete(expense.id)} className="text-red-600 hover:text-red-700 h-8 w-8 p-0">
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Desktop Table View */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium">تاریخ</th>
              <th className="px-4 py-3 text-left text-sm font-medium">تفصیل</th>
              <th className="px-4 py-3 text-left text-sm font-medium">کیٹیگری</th>
              <th className="px-4 py-3 text-right text-sm font-medium">رقم</th>
              <th className="px-4 py-3 text-center text-sm font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {expenses.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                  <div className="text-4xl mb-2">💸</div>
                  <p>ابھی تک کوئی خرچ ریکارڈ نہیں ہے</p>
                </td>
              </tr>
            ) : (
              expenses.map((expense) => (
                <tr key={expense.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm">{expense.date.toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    {editingId === expense.id ? (
                      <Input
                        value={editForm.description || ''}
                        onChange={(e) => setEditForm({...editForm, description: e.target.value})}
                        className="w-full text-sm"
                      />
                    ) : (
                      <span className="text-sm">{expense.description}</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {editingId === expense.id ? (
                      <Input
                        value={editForm.category || ''}
                        onChange={(e) => setEditForm({...editForm, category: e.target.value})}
                        className="w-full text-sm"
                      />
                    ) : (
                      <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">
                        {expense.category}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {editingId === expense.id ? (
                      <Input
                        type="number"
                        value={editForm.amount || ''}
                        onChange={(e) => setEditForm({...editForm, amount: parseFloat(e.target.value)})}
                        className="w-full text-right text-sm"
                      />
                    ) : (
                      <span className="font-medium text-red-600">
                        ₨{expense.amount.toLocaleString()}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-center gap-1">
                      {editingId === expense.id ? (
                        <>
                          <Button size="sm" onClick={saveEdit} className="bg-green-600 hover:bg-green-700 h-8 w-8 p-0">
                            <Save className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="outline" onClick={cancelEdit} className="h-8 w-8 p-0">
                            <X className="h-4 w-4" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button size="sm" variant="outline" onClick={() => startEdit(expense)} className="h-8 w-8 p-0">
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleDelete(expense.id)} className="text-red-600 hover:text-red-700 h-8 w-8 p-0">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default EditableExpenseTable;
