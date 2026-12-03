
import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarIcon, X } from "lucide-react";
import { format } from "date-fns";

interface DateFilterProps {
  selectedDate: Date | undefined;
  onSelectDate: (date: Date | undefined) => void;
}

const DateFilter: React.FC<DateFilterProps> = ({ selectedDate, onSelectDate }) => {
  return (
    <Card className="mb-4">
      <CardContent className="p-3 sm:p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex-1">
            <h3 className="text-sm sm:text-base font-medium text-gray-800">تاریخ کے ذریعے فلٹر کریں</h3>
            <p className="text-xs sm:text-sm text-gray-500">Filter by Date</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <Popover>
              <PopoverTrigger asChild>
                <Button 
                  variant={"outline"} 
                  className="w-full sm:w-auto flex items-center justify-center gap-2 text-xs sm:text-sm"
                  size="sm"
                >
                  <CalendarIcon className="h-4 w-4" />
                  {selectedDate ? format(selectedDate, "dd/MM/yyyy") : "تاریخ منتخب کریں"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="end">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={onSelectDate}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            {selectedDate && (
              <Button 
                variant="outline" 
                onClick={() => onSelectDate(undefined)}
                className="w-full sm:w-auto text-xs sm:text-sm"
                size="sm"
              >
                <X className="h-4 w-4 mr-1" />
                Clear
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default DateFilter;
