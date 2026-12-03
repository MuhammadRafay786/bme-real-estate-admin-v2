
import React from 'react';
import { cn } from '@/lib/utils';

interface ReceiptInputProps {
  field: string;
  value: any;
  onChange?: (field: string, value: any) => void;
  multiline?: boolean;
  type?: string;
  className?: string;
  readOnly?: boolean;
  customClass?: string;
  rows?: number;
  placeholder?: string;
}

const ReceiptInput: React.FC<ReceiptInputProps> = ({ 
  field, 
  value, 
  onChange, 
  className, 
  multiline = false,
  type = 'text',
  readOnly = false,
  customClass,
  rows = 3,
  placeholder,
  ...props
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (onChange) {
      onChange(field, e.target.value);
    }
  };

  const inputClassNames = cn(
    "w-full bg-transparent focus:outline-none focus:ring-1 focus:ring-gray-300 p-1",
    readOnly ? "cursor-default" : "cursor-text",
    customClass,
    className
  );

  if (multiline) {
    return (
      <textarea
        value={value || ''}
        onChange={handleChange}
        className={cn(inputClassNames, "resize-none")}
        rows={rows}
        readOnly={readOnly}
        placeholder={placeholder}
      />
    );
  }

  return (
    <input
      type={type}
      value={value || ''}
      onChange={handleChange}
      className={inputClassNames}
      readOnly={readOnly}
      placeholder={placeholder}
    />
  );
};

export default ReceiptInput;
