
import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Download, Printer, Save } from "lucide-react";
import { toast } from "sonner";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import { CustomerRequest } from "@/models/types";
import ReceiptTemplate from "@/components/ReceiptTemplate";
import { bmeApi } from "@/lib/backend";

const Receipt = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [request, setRequest] = useState<CustomerRequest | null>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const receiptRef = useRef<HTMLDivElement>(null);
  
  // Create state for editable receipt
  const [editableRequest, setEditableRequest] = useState<CustomerRequest | null>(null);
  const [receiptData, setReceiptData] = useState({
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
  });
  
  // Custom receipt number generation
  const getReceiptNumber = () => {
    const date = new Date();
    const year = date.getFullYear();
    const randomId = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `BME-${year}-${randomId}`;
  };
  
  // Generate a receipt number
  const [receiptNumber, setReceiptNumber] = useState(getReceiptNumber());
  
  // Load request from BME API
  useEffect(() => {
    async function fetchRequest() {
      if (!id) {
        // Create a new empty request object if no ID is provided (new receipt)
        const emptyRequest: CustomerRequest = {
          id: "",
          name: "",
          mobile: "",
          type: "RENT",
          rooms: 0,
          budget: 0,
          details: "",
          source: "OFFICE",
          status: "ACTIVE", 
          createdAt: new Date(),
          updatedAt: new Date(),
          familyMembers: 1
        };
        setRequest(emptyRequest);
        setEditableRequest({...emptyRequest});
        return;
      }

      setIsLoading(true);
      
      try {
        const { data, error } = await bmeApi
          .from('customer_requests')
          .select('*')
          .eq('id', id)
          .single();
        
        if (error) throw error;
        
        if (data) {
          const formattedRequest: CustomerRequest = {
            id: data.id,
            name: data.name,
            mobile: data.mobile,
            type: data.type as any,
            rooms: data.rooms,
            budget: data.budget,
            familyMembers: data.family_members,
            preferredLocation: data.preferred_location,
            source: data.source as any,
            status: data.status as any,
            details: data.details,
            createdAt: new Date(data.created_at),
            updatedAt: new Date(data.updated_at)
          };
          
          setRequest(formattedRequest);
          setEditableRequest({...formattedRequest});
          setReceiptData({
            ...receiptData,
            totalAmount: formattedRequest.budget ? formattedRequest.budget * 2 : 0,
            details: formattedRequest.details || "",
            isRental: formattedRequest.type === "RENT",
            monthlyInstallment: 0
          });
        } else {
          toast.error("Receipt not found");
          navigate("/receipts");
        }
      } catch (error: any) {
        toast.error(`Error loading request: ${error.message}`);
        navigate("/receipts");
      } finally {
        setIsLoading(false);
      }
    }
    
    fetchRequest();
  }, [id, navigate]);

  // Handle field changes
  const handleFieldChange = (field: string, value: any) => {
    if (!editableRequest) return;

    if (field === "name" || field === "mobile" || field === "budget" || field === "familyMembers") {
      setEditableRequest({
        ...editableRequest,
        [field]: value
      });
    } else {
      setReceiptData({
        ...receiptData,
        [field]: value
      });
    }
  };

  // Handle print
  const handlePrint = () => {
    prepareForPrintOrDownload();
    window.print();
    resetAfterPrintOrDownload();
  };
  
  // Handle save
  const handleSave = async () => {
    if (!editableRequest) return;
    
    setIsLoading(true);
    
    try {
      // Insert into receipts table
      const { data, error } = await bmeApi
        .from('receipts')
        .insert({
          receipt_number: receiptNumber,
          client_name: editableRequest.name,
          client_contact: editableRequest.mobile,
          father_name: receiptData.fatherName,
          nic_number: receiptData.nicNumber,
          address: receiptData.address,
          area: receiptData.area,
          plot_no: receiptData.plotNo,
          total_amount: receiptData.totalAmount,
          received_amount: editableRequest.budget || 0,
          balance: receiptData.totalAmount - (editableRequest.budget || 0),
          details: receiptData.details,
          is_rental: receiptData.isRental,
          monthly_rent: receiptData.monthlyInstallment,
          request_id: editableRequest.id || null
        })
        .select();
      
      if (error) throw error;
      
      toast.success("Receipt saved successfully!");
    } catch (error: any) {
      toast.error(`Failed to save receipt: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Prepare DOM for printing or downloading
  const prepareForPrintOrDownload = () => {
    if (!receiptRef.current) return;
    
    // Find all input and textarea elements
    const inputElements = receiptRef.current.querySelectorAll('input, textarea');
    
    // Store original styles and replace them with static content look
    inputElements.forEach((input: HTMLInputElement | HTMLTextAreaElement) => {
      // Save original appearance
      input.dataset.originalBorder = input.style.border;
      input.dataset.originalBackground = input.style.background;
      input.dataset.originalBoxShadow = input.style.boxShadow;
      
      // Make inputs look like static text
      input.style.border = 'none';
      input.style.background = 'transparent';
      input.style.boxShadow = 'none';
    });
  };
  
  // Reset DOM after printing or downloading
  const resetAfterPrintOrDownload = () => {
    if (!receiptRef.current) return;
    
    // Find all input and textarea elements
    const inputElements = receiptRef.current.querySelectorAll('input, textarea');
    
    // Restore original styles
    inputElements.forEach((input: HTMLInputElement | HTMLTextAreaElement) => {
      // Restore original appearance
      input.style.border = input.dataset.originalBorder || '';
      input.style.background = input.dataset.originalBackground || '';
      input.style.boxShadow = input.dataset.originalBoxShadow || '';
    });
  };
  
  // Improved PDF generation function for A4 single page
  const handleDownload = async () => {
    if (!receiptRef.current) {
      toast.error("Receipt template not found");
      return;
    }
    
    try {
      setIsGeneratingPdf(true);
      toast.info("Generating PDF, please wait...");
      
      prepareForPrintOrDownload();
      
      // Create a temporary clone for PDF generation with enhanced watermarks
      const tempDiv = document.createElement('div');
      tempDiv.style.position = 'absolute';
      tempDiv.style.left = '-9999px';
      // Set to A4 dimensions with some margins (in pixels at 96 DPI)
      tempDiv.style.width = '794px'; // A4 width at 96 DPI
      tempDiv.style.height = '1123px'; // A4 height at 96 DPI
      tempDiv.style.backgroundColor = 'white';
      document.body.appendChild(tempDiv);
      
      // Clone the receipt content
      const receiptContent = receiptRef.current.cloneNode(true) as HTMLElement;
      
      // Adjust scale to ensure it fits in one page
      receiptContent.style.transform = 'scale(0.9)';
      receiptContent.style.transformOrigin = 'top center';
      receiptContent.style.width = '100%';
      receiptContent.style.height = 'auto';
      
      // Add more visible watermarks for the PDF version
      const watermarkDiv = document.createElement('div');
      watermarkDiv.style.position = 'absolute';
      watermarkDiv.style.inset = '0';
      watermarkDiv.style.display = 'flex';
      watermarkDiv.style.alignItems = 'center';
      watermarkDiv.style.justifyContent = 'center';
      watermarkDiv.style.opacity = '0.15'; // Increased opacity for better visibility
      watermarkDiv.style.pointerEvents = 'none';
      watermarkDiv.style.zIndex = '1';
      
      // Create BME logo pattern background
      const bgPattern = document.createElement('div');
      bgPattern.style.position = 'absolute';
      bgPattern.style.inset = '0';
      bgPattern.style.backgroundImage = "url('/lovable-uploads/e606caf1-b057-4dda-86de-c1c3eb63b486.png')";
      bgPattern.style.backgroundSize = '150px';
      bgPattern.style.backgroundRepeat = 'repeat';
      bgPattern.style.opacity = '0.12'; // Increased opacity for better visibility
      
      // Add the watermarks
      watermarkDiv.appendChild(bgPattern);
      tempDiv.appendChild(watermarkDiv);
      tempDiv.appendChild(receiptContent);
      
      // Convert all input fields to static text in the PDF
      const inputFields = tempDiv.querySelectorAll('input, textarea');
      inputFields.forEach((input: HTMLInputElement | HTMLTextAreaElement) => {
        const value = input.value;
        const parentElement = input.parentElement;
        if (parentElement) {
          // Create a span to replace the input
          const span = document.createElement('span');
          span.textContent = value;
          span.style.fontSize = window.getComputedStyle(input).fontSize;
          span.style.fontFamily = window.getComputedStyle(input).fontFamily;
          span.style.fontWeight = 'bold'; // Make text bold for better visibility
          span.style.color = window.getComputedStyle(input).color;
          span.style.padding = window.getComputedStyle(input).padding;
          span.style.display = 'inline-block';
          
          // Replace the input with the span
          parentElement.replaceChild(span, input);
        }
      });
      
      // Generate canvas with higher quality
      const canvas = await html2canvas(tempDiv, {
        scale: 3, // Higher scale for better quality (increased from 2)
        useCORS: true,
        allowTaint: true,
        backgroundColor: "#ffffff",
        windowWidth: tempDiv.scrollWidth,
        windowHeight: tempDiv.scrollHeight,
        onclone: (document) => {
          // Make sure checkbox states are correctly represented
          const checkboxes = document.querySelectorAll('input[type="checkbox"]');
          checkboxes.forEach((checkbox: any) => {
            if (checkbox.checked) {
              checkbox.setAttribute('checked', 'checked');
            } else {
              checkbox.removeAttribute('checked');
            }
          });
        }
      });
      
      // Remove the temporary div
      document.body.removeChild(tempDiv);
      
      // Create PDF - set to A4 size
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      // Get dimensions
      const imgWidth = 210; // A4 width in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      // Add the image to PDF, scaling to fit A4
      pdf.addImage(
        canvas.toDataURL('image/jpeg', 1.0),
        'JPEG',
        0,
        0,
        imgWidth,
        imgHeight <= 297 ? imgHeight : 297 // Ensure it doesn't exceed A4 height
      );
      
      // Save the PDF
      pdf.save(`receipt_${receiptNumber}.pdf`);
      
      resetAfterPrintOrDownload();
      setIsGeneratingPdf(false);
      toast.success("Receipt downloaded successfully!");
    } catch (error) {
      console.error("Error generating PDF:", error);
      resetAfterPrintOrDownload();
      setIsGeneratingPdf(false);
      toast.error("Failed to generate PDF. Please try again.");
    }
  };

  return (
    <DashboardLayout title="Receipt">
      <div className="max-w-4xl mx-auto">
        <Card className="mb-6 p-4 no-print">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div>
              <h2 className="text-2xl font-bold">Receipt: {receiptNumber}</h2>
              <p className="text-gray-500">Customer: {editableRequest?.name || "New Receipt"}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handlePrint} disabled={isGeneratingPdf || isLoading}>
                <Printer className="mr-2 h-4 w-4" /> Print
              </Button>
              <Button onClick={handleDownload} disabled={isGeneratingPdf || isLoading}>
                <Download className="mr-2 h-4 w-4" /> 
                {isGeneratingPdf ? "Generating..." : "Download PDF"}
              </Button>
              <Button onClick={handleSave} className="bg-bme-green text-white" disabled={isGeneratingPdf || isLoading}>
                <Save className="mr-2 h-4 w-4" /> {isLoading ? "Saving..." : "Save Receipt"}
              </Button>
            </div>
          </div>
        </Card>
        
        <div className="bg-white shadow-lg p-6" id="receipt-template" ref={receiptRef}>
          {editableRequest && (
            <ReceiptTemplate 
              request={editableRequest} 
              receiptNumber={receiptNumber}
              additionalData={{
                totalAmount: receiptData.totalAmount,
                address: receiptData.address,
                area: receiptData.area,
                details: receiptData.details,
                userName: receiptData.userName,
                userNumber: receiptData.userNumber,
                fatherName: receiptData.fatherName,
                nicNumber: receiptData.nicNumber,
                plotNo: receiptData.plotNo,
                isRental: receiptData.isRental,
                monthlyInstallment: receiptData.monthlyInstallment,
              }}
              editable={true}
              onFieldChange={handleFieldChange}
            />
          )}
        </div>
        
        <div className="mt-6 text-center no-print">
          <Button variant="outline" onClick={() => navigate("/receipts")}>
            Back to Receipts
          </Button>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Receipt;
