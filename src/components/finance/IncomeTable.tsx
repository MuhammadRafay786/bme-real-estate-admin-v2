
import React from "react";
import { FinanceRecord } from "@/models/types";

interface IncomeTableProps {
  records: FinanceRecord[];
}

const IncomeTable: React.FC<IncomeTableProps> = ({ records }) => {
  const incomeRecords = records.filter(r => r.type === "income");

  return (
    <div className="mt-8">
      <h3 className="text-xl font-semibold mb-4">Income Transactions</h3>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-100">
              <th className="px-4 py-2 text-left">Date</th>
              <th className="px-4 py-2 text-left">Description</th>
              <th className="px-4 py-2 text-left">Category</th>
              <th className="px-4 py-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {incomeRecords.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-4 text-center text-gray-500">
                  No income transactions recorded. Click "Add Income" to add one.
                </td>
              </tr>
            ) : (
              incomeRecords.map((record) => (
                <tr key={record.id} className="border-b">
                  <td className="px-4 py-2">{record.date.toLocaleDateString()}</td>
                  <td className="px-4 py-2">{record.description}</td>
                  <td className="px-4 py-2">{record.category}</td>
                  <td className="px-4 py-2 text-right font-medium text-green-600">
                    ₨{record.amount.toLocaleString()}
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

export default IncomeTable;
