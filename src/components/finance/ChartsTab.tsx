
import React from "react";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export interface DailyChartDataType {
  name: string;
  income: number;
  expense: number;
  balance: number;
}

export interface CategoryChartDataType {
  name: string;
  value: number;
}

interface ChartsTabProps {
  activeValue: string;
  dailyData: DailyChartDataType[];
  categoryData: CategoryChartDataType[];
}

const ChartsTab: React.FC<ChartsTabProps> = ({ activeValue, dailyData, categoryData }) => {
  if (activeValue === "daily") {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Daily Income & Expenses</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="income" 
                  stroke="#10b981" 
                  name="Income" 
                  activeDot={{ r: 8 }} 
                />
                <Line 
                  type="monotone" 
                  dataKey="expense" 
                  stroke="#ef4444" 
                  name="Expense" 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (activeValue === "category") {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Financial Summary by Category</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" fill="#10b981" name="Amount" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    );
  }

  return null;
};

export default ChartsTab;
