
import React, { useState } from "react";
import { CustomerRequest } from "@/models/types";
import ReceiptEditableField from "./ReceiptEditableField";

interface ReceiptTemplateProps {
  request: CustomerRequest;
  receiptNumber: string;
  additionalData?: {
    totalAmount: number;
    address: string;
    area: string;
    details: string;
    userName: string;
    userNumber: string;
    fatherName?: string;
    nicNumber?: string;
    plotNo?: string;
    isRental?: boolean;
    monthlyInstallment?: number;
  };
  editable?: boolean;
  onFieldChange?: (field: string, value: any) => void;
}

const ReceiptTemplate: React.FC<ReceiptTemplateProps> = ({
  request,
  receiptNumber,
  additionalData = {
    totalAmount: 0,
    address: "",
    area: "",
    details: "",
    userName: "MUHAMMAD ADNAN",
    userNumber: "03002729083|03343543510",
    fatherName: "",
    nicNumber: "",
    plotNo: "",
    isRental: true,
    monthlyInstallment: 0
  },
  editable = false,
  onFieldChange = () => {}
}) => {
  const totalAmount = additionalData.totalAmount > 0 ? additionalData.totalAmount : request.budget * 2;
  const balanceAmount = totalAmount - (request.budget || 0);

  return (
    <div className="max-w-3xl mx-auto bg-white p-6 shadow rounded relative print:shadow-none">
      {/* Enhanced Watermark Background Pattern - Made Stronger for Print */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0" style={{
          backgroundImage: `url('/lovable-uploads/31cfa9e9-911e-424a-ad30-21a82e0cf5b3.png')`,
          backgroundRepeat: 'repeat',
          backgroundSize: '120px',
          opacity: 0.1
        }}></div>
      </div>
      
      {/* Header */}
      <div className="flex justify-between items-center border-b pb-4 relative z-10">
        <div className="flex items-center gap-3">
          <img src="/lovable-uploads/e606caf1-b057-4dda-86de-c1c3eb63b486.png" alt="BME Logo" className="h-16" />
          <div>
            <h2 className="text-xl font-bold text-bme-green">BISMILLAH BME REAL ESTATE & MARKETING</h2>
            <p className="text-sm text-gray-500">We deal in all kind of properties & developments</p>
          </div>
        </div>
        <div className="text-right">
          <div className="bg-bme-green text-white px-4 py-1 rounded">
            <h2 className="font-bold">RECEIPT</h2>
          </div>
        </div>
      </div>

      {/* Receipt info */}
      <div className="flex justify-between mt-4 z-10 relative">
        <div>
          <p className="font-bold"><span className="font-bold">Date:</span> {new Date().toLocaleDateString()}</p>
        </div>
        <div>
          <p className="font-bold"><span className="font-bold">Receipt No:</span> {receiptNumber}</p>
        </div>
      </div>

      {/* Client info - All text will be bold in print */}
      <div className="mt-4 space-y-2 z-10 relative print:font-bold">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-bold text-gray-600 print:text-black">Client's Name</label>
            <ReceiptEditableField 
              value={request.name} 
              onChange={onFieldChange} 
              field="name" 
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-600 print:text-black">Father's Name</label>
            <ReceiptEditableField 
              value={additionalData.fatherName || ""} 
              onChange={onFieldChange} 
              field="fatherName" 
            />
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-bold text-gray-600 print:text-black">Contact</label>
            <ReceiptEditableField 
              value={request.mobile} 
              onChange={onFieldChange} 
              field="mobile" 
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-600 print:text-black">NIC Number</label>
            <ReceiptEditableField 
              value={additionalData.nicNumber || ""} 
              onChange={onFieldChange} 
              field="nicNumber" 
            />
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-bold text-gray-600 print:text-black">Address</label>
          <ReceiptEditableField 
            value={additionalData.address || ""} 
            onChange={onFieldChange} 
            field="address" 
            multiline={true} 
            className="h-12" 
          />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-sm font-bold text-gray-600 print:text-black">Area</label>
            <ReceiptEditableField 
              value={additionalData.area || ""} 
              onChange={onFieldChange} 
              field="area" 
            />
          </div>
          <div>
            <div className="flex items-center mt-6">
              {editable ? (
                <>
                  <input 
                    type="checkbox" 
                    id="rental" 
                    checked={additionalData.isRental} 
                    onChange={e => onFieldChange("isRental", e.target.checked)}
                    className="w-4 h-4"
                  />
                  <span className="ml-2 text-sm font-bold">RENT</span>
                  
                  <input 
                    type="checkbox" 
                    className="ml-4 w-4 h-4" 
                    id="purchase" 
                    checked={!additionalData.isRental} 
                    onChange={e => onFieldChange("isRental", !e.target.checked)}
                  />
                  <span className="ml-2 text-sm font-bold">PURCHASE</span>
                </>
              ) : (
                <>
                  <input type="checkbox" checked={additionalData.isRental} readOnly className="w-4 h-4" />
                  <span className="ml-2 text-sm font-bold">RENT</span>
                  
                  <input type="checkbox" className="ml-4 w-4 h-4" checked={!additionalData.isRental} readOnly />
                  <span className="ml-2 text-sm font-bold">PURCHASE</span>
                </>
              )}
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-600 print:text-black">Plot No.</label>
            <ReceiptEditableField 
              value={additionalData.plotNo || ""} 
              onChange={onFieldChange} 
              field="plotNo" 
            />
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-1 gap-3">
          <div>
            <label className="block text-sm font-bold text-gray-600 print:text-black">Total Amount</label>
            <ReceiptEditableField 
              value={totalAmount} 
              onChange={onFieldChange} 
              field="totalAmount" 
              type="number" 
              className="font-bold" 
            />
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-bold text-gray-600 print:text-black">Details</label>
          <ReceiptEditableField 
            value={additionalData.details || ""} 
            onChange={onFieldChange} 
            field="details" 
            multiline={true} 
            className="h-12" 
          />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-bold text-gray-600 print:text-black">Received Amount</label>
            <ReceiptEditableField 
              value={request.budget || 0} 
              onChange={onFieldChange} 
              field="budget" 
              type="number" 
              className="font-bold" 
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-bold text-gray-600 print:text-black">Balance</label>
              <ReceiptEditableField 
                value={balanceAmount} 
                field="balance" 
                type="number" 
                readOnly={true} 
                onChange={onFieldChange} 
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-600 print:text-black">Monthly Rent</label>
              <ReceiptEditableField 
                value={additionalData.monthlyInstallment || 0} 
                onChange={onFieldChange} 
                field="monthlyInstallment" 
                type="number" 
              />
            </div>
          </div>
        </div>
        
        {request.familyMembers > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-bold text-gray-600 print:text-black">Family Members</label>
              <ReceiptEditableField 
                value={request.familyMembers} 
                onChange={onFieldChange} 
                field="familyMembers" 
                type="number" 
              />
            </div>
          </div>
        )}
      </div>

      {/* Note with clearer separation - Bold for print */}
      <div className="mt-4 border-t pt-3 text-xs italic print:font-bold print:not-italic">
        <p><strong className="font-bold">NOTE:</strong> I have bought this built up/plot from BME Real Estate & Marketing through the concerned agency. I have thoroughly checked all records and terms & conditions and I am fully satisfied with them. In case of any objection, I shall not approach any court or governmental authority. I am fully responsible for any legal proceedings.</p>
      </div>

      {/* Signatures - Bold for print */}
      <div className="mt-4 grid grid-cols-3 gap-4 z-10 relative print:font-bold">
        <div className="border-t pt-2 text-center py-[31px]">
          <p className="text-xs font-bold py-[30px]">Client's Signature & Thumb</p>
        </div>
        <div className="border-t pt-2 text-center">
          <p className="text-xs font-bold py-[30px]">Witness Signature</p>
        </div>
        <div className="border-t pt-2 text-center">
          <p className="text-xs font-bold py-[30px]">Signature Agent</p>
        </div>
      </div>
      
      {/* Footer with fixed information - Bold for print */}
      <div className="mt-4 text-center z-10 relative print:font-bold">
        <p className="text-xs text-gray-500 font-bold print:text-black">BISMILLAH BME REAL ESTATE & MARKETING</p>
        <p className="text-xs text-gray-500 font-bold print:text-black">
          STREET # 20, ALLAHBAKSH GOTH, AHSANABAD, SECTOR 10, KARACHI
        </p>
        <div className="flex justify-center gap-2 mt-1">
          <p className="text-xs font-bold">Site office: RAMZAN LATARI GOTH</p>
          <p className="text-xs font-bold">Scheme 42 Hawkes Bay Town Karachi West</p>
        </div>
        <div className="mt-2 pt-1 border-t">
          <p className="text-xs font-bold">MUHAMMAD ADNAN | 03002729083 | 03343543510</p>
        </div>
      </div>

      {/* Print-specific styles */}
      <style>{`
        @media print {
          .print\\:font-bold {
            font-weight: bold !important;
          }
          .print\\:text-black {
            color: black !important;
          }
          .print\\:shadow-none {
            box-shadow: none !important;
          }
          .print\\:not-italic {
            font-style: normal !important;
          }
        }
      `}</style>
    </div>
  );
};

export default ReceiptTemplate;
