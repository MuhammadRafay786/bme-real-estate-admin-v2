
import React from 'react';
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface EditableFieldProps {
  value: any;
  onChange: (field: string, value: any) => void;
  field: string;
  type?: string;
  className?: string;
  multiline?: boolean;
  readOnly?: boolean;
}

const ReceiptEditableField: React.FC<EditableFieldProps> = ({
  value,
  onChange,
  field,
  type = "text",
  className = "",
  multiline = false,
  readOnly = false
}) => {
  // If it's readOnly or not editable, display as bold text
  if (readOnly) {
    return (
      <div className={`border p-2 rounded text-sm font-bold min-h-[32px] flex items-center ${className}`}>
        {type === "number" && !isNaN(Number(value)) ? Number(value).toLocaleString() : value}
      </div>
    );
  }

  // For editable fields, use proper input handling
  if (multiline) {
    return (
      <Textarea 
        value={value || ""} 
        onChange={e => onChange(field, e.target.value)} 
        className={`border p-2 rounded text-sm min-h-[40px] font-bold resize-none ${className}`} 
        placeholder={`Enter ${field}`}
      />
    );
  }

  return (
    <Input 
      type={type} 
      value={value || ""} 
      onChange={e => onChange(field, type === "number" ? Number(e.target.value) || 0 : e.target.value)} 
      className={`p-2 rounded text-sm border-gray-300 h-8 font-bold ${className}`} 
      placeholder={`Enter ${field}`}
    />
  );
};

export default ReceiptEditableField;
