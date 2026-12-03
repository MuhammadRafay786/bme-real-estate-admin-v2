
import React from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarIcon } from "lucide-react";
import { format } from "date-fns";

// Update the interface to make date optional
export interface AddIncomeFormData {
  date?: Date;
  amount: number;
  description: string;
  category: string;
}

interface AddIncomeDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  formData: AddIncomeFormData;
  onFormChange: (data: Partial<AddIncomeFormData>) => void;
  onSubmit: () => void;
}

const AddIncomeDialog: React.FC<AddIncomeDialogProps> = ({
  isOpen,
  onOpenChange,
  formData,
  onFormChange,
  onSubmit,
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Income</DialogTitle>
          <DialogDescription>
            Record a new income transaction
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="income-amount" className="text-right">
              Amount
            </Label>
            <Input
              id="income-amount"
              type="number"
              value={formData.amount || ""}
              onChange={(e) => onFormChange({amount: parseFloat(e.target.value)})}
              className="col-span-3"
              placeholder="Enter amount"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="income-date" className="text-right">
              Date
            </Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className="col-span-3 justify-start text-left font-normal"
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {formData.date ? format(formData.date, "PPP") : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={formData.date}
                  onSelect={(date) => onFormChange({date})}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="income-category" className="text-right">
              Category
            </Label>
            <Select 
              value={formData.category}
              onValueChange={(value) => onFormChange({category: value})}
            >
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ADVANCE">Advance</SelectItem>
                <SelectItem value="COMMISSION">Commission</SelectItem>
                <SelectItem value="OTHER">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="income-description" className="text-right">
              Description
            </Label>
            <Input
              id="income-description"
              value={formData.description || ""}
              onChange={(e) => onFormChange({description: e.target.value})}
              className="col-span-3"
              placeholder="Enter description"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={onSubmit} className="bg-green-600 hover:bg-green-700">Add Income</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AddIncomeDialog;
