import { useState, useEffect, useCallback } from "react";
import { addDays, startOfDay, endOfDay, format } from "date-fns";
import { FinanceRecord, DailyExpense } from "@/models/types";
import { DailyChartDataType, CategoryChartDataType } from "@/components/finance/ChartsTab";
import { bmeApi } from "@/lib/backend";

const toFinanceRecord=(row:any):FinanceRecord=>({...row,date:new Date(row.date),type:row.type});
const toDailyExpense=(row:any):DailyExpense=>({...row,date:new Date(row.date),paymentMethod:row.payment_method||"Cash"});
export const useFinanceData=()=>{
  const [records,setRecords]=useState<FinanceRecord[]>([]);
  const [expenses,setExpenses]=useState<DailyExpense[]>([]);
  const [selectedDate,setSelectedDate]=useState<Date>(new Date());
  const [dailyData,setDailyData]=useState<DailyChartDataType[]>([]);
  const [categoryData,setCategoryData]=useState<CategoryChartDataType[]>([]);
  const [loading,setLoading]=useState(true);
  const refresh=useCallback(async()=>{
    setLoading(true);
    const [incomeResult,expenseResult]=await Promise.all([
      bmeApi.from("finance_records").select("*").order("date",{ascending:false}),
      bmeApi.from("daily_expenses").select("*").order("date",{ascending:false})
    ]);
    if(incomeResult.error)console.error("Finance records load failed",incomeResult.error);
    if(expenseResult.error)console.error("Daily expenses load failed",expenseResult.error);
    setRecords((incomeResult.data||[]).map(toFinanceRecord));
    setExpenses((expenseResult.data||[]).map(toDailyExpense));
    setLoading(false);
  },[]);
  useEffect(()=>{void refresh();},[refresh]);
  const filteredRecords=records.filter(r=>r.date>=startOfDay(selectedDate)&&r.date<=endOfDay(selectedDate));
  const filteredExpenses=expenses.filter(e=>e.date>=startOfDay(selectedDate)&&e.date<=endOfDay(selectedDate));
  const totalIncome=filteredRecords.filter(r=>r.type==="income").reduce((s,r)=>s+r.amount,0);
  const totalExpense=filteredRecords.filter(r=>r.type==="expense").reduce((s,r)=>s+r.amount,0)+filteredExpenses.reduce((s,e)=>s+e.amount,0);
  const netBalance=totalIncome-totalExpense;
  useEffect(()=>{
    const daily:DailyChartDataType[]=[];
    for(let i=-6;i<=0;i++){
      const day=addDays(new Date(),i),from=startOfDay(day),to=endOfDay(day);
      const income=records.filter(r=>r.date>=from&&r.date<=to&&r.type==="income").reduce((s,r)=>s+r.amount,0);
      const recordExpense=records.filter(r=>r.date>=from&&r.date<=to&&r.type==="expense").reduce((s,r)=>s+r.amount,0);
      const dailyExpense=expenses.filter(e=>e.date>=from&&e.date<=to).reduce((s,e)=>s+e.amount,0);
      daily.push({name:format(day,"EEE"),income,expense:recordExpense+dailyExpense,balance:income-recordExpense-dailyExpense});
    }
    setDailyData(daily);
    const grouped:Record<string,number>={};
    records.forEach(r=>{const key=`${r.type==="income"?"Income":"Expense"}: ${r.category}`;grouped[key]=(grouped[key]||0)+r.amount;});
    expenses.forEach(e=>{const key=`Expense: ${e.category}`;grouped[key]=(grouped[key]||0)+e.amount;});
    setCategoryData(Object.entries(grouped).map(([name,value])=>({name,value})));
  },[records,expenses]);
  const addRecord=async(record:FinanceRecord)=>{
    const {data,error}=await bmeApi.from("finance_records").insert({amount:record.amount,description:record.description,category:record.category,date:record.date.toISOString(),type:record.type}).select().single();
    if(error)throw new Error(error.message);if(data)setRecords(prev=>[toFinanceRecord(data),...prev]);
  };
  const addExpense=async(expense:DailyExpense)=>{
    const {data,error}=await bmeApi.from("daily_expenses").insert({amount:expense.amount,description:expense.description,category:expense.category,date:expense.date.toISOString(),payment_method:expense.paymentMethod}).select().single();
    if(error)throw new Error(error.message);if(data)setExpenses(prev=>[toDailyExpense(data),...prev]);
  };
  const updateRecord=async(id:string,patch:Partial<FinanceRecord>)=>{
    const values:any={...patch};if(values.date instanceof Date)values.date=values.date.toISOString();
    const {error}=await bmeApi.from("finance_records").update(values).eq("id",id);if(error)throw new Error(error.message);
    setRecords(prev=>prev.map(r=>r.id===id?{...r,...patch}:r));
  };
  const deleteRecord=async(id:string)=>{const {error}=await bmeApi.from("finance_records").delete().eq("id",id);if(error)throw new Error(error.message);setRecords(prev=>prev.filter(r=>r.id!==id));};
  const updateExpense=async(id:string,patch:Partial<DailyExpense>)=>{
    const values:any={...patch};if(values.date instanceof Date)values.date=values.date.toISOString();if("paymentMethod"in values){values.payment_method=values.paymentMethod;delete values.paymentMethod;}
    const {error}=await bmeApi.from("daily_expenses").update(values).eq("id",id);if(error)throw new Error(error.message);
    setExpenses(prev=>prev.map(e=>e.id===id?{...e,...patch}:e));
  };
  const deleteExpense=async(id:string)=>{const {error}=await bmeApi.from("daily_expenses").delete().eq("id",id);if(error)throw new Error(error.message);setExpenses(prev=>prev.filter(e=>e.id!==id));};
  return {records,setRecords,expenses,setExpenses,selectedDate,setSelectedDate,totalIncome,totalExpense,netBalance,filteredRecords,filteredExpenses,dailyData,categoryData,updateRecord,deleteRecord,updateExpense,deleteExpense,addRecord,addExpense,loading,refresh};
};
