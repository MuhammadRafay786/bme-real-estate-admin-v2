
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CustomerRequest } from "@/models/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { bmeApi } from "@/lib/backend";
import { toast } from "sonner";

const Receipts = () => {
  const navigate = useNavigate();
  const [requests, setRequests] = useState<CustomerRequest[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRequestId, setSelectedRequestId] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  
  // Load requests from BME API
  useEffect(() => {
    async function fetchRequests() {
      setIsLoading(true);
      
      try {
        const { data, error } = await bmeApi
          .from('customer_requests')
          .select('*')
          .order('created_at', { ascending: false });
        
        if (error) throw error;
        
        // Format the data to match our CustomerRequest type
        const formattedRequests: CustomerRequest[] = data.map(item => ({
          id: item.id,
          name: item.name,
          mobile: item.mobile,
          type: item.type as any,
          rooms: item.rooms,
          budget: item.budget,
          familyMembers: item.family_members,
          preferredLocation: item.preferred_location,
          source: item.source as any,
          status: item.status as any,
          details: item.details,
          createdAt: new Date(item.created_at),
          updatedAt: new Date(item.updated_at)
        }));
        
        setRequests(formattedRequests);
      } catch (error: any) {
        toast.error(`Error loading requests: ${error.message}`);
      } finally {
        setIsLoading(false);
      }
    }
    
    fetchRequests();
  }, []);

  // Filter requests based on search term
  const filteredRequests = requests.filter(req => 
    req.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    req.mobile.includes(searchTerm)
  );

  const handleGenerateReceipt = () => {
    navigate(`/receipt/${selectedRequestId}`);
  };

  return (
    <DashboardLayout title="Receipt Management">
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardContent className="p-6">
            <div className="bg-bme-green text-white p-4 rounded-t-lg -mt-6 -mx-6 mb-6">
              <h2 className="text-xl font-bold">Generate Receipt</h2>
              <p className="text-sm opacity-80">Create receipts for customers</p>
            </div>

            <div className="space-y-6 mt-4">              
              <div className="flex justify-center">
                <Button 
                  onClick={() => navigate("/receipt")}
                  className="bg-bme-gold text-bme-dark hover:bg-bme-gold/90 px-8 py-3 text-lg"
                >
                  Create New Receipt
                </Button>
              </div>

              <div className="text-center mt-4">
                <p className="text-sm text-gray-600">- OR -</p>
                <p className="text-base font-medium mt-2">Select an existing customer</p>
              </div>
              
              <div className="space-y-2">
                <Input
                  placeholder="Search by name or mobile..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <Select
                  value={selectedRequestId}
                  onValueChange={setSelectedRequestId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a customer" />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredRequests.map((request) => (
                      <SelectItem key={request.id} value={request.id}>
                        {request.name} - {request.rooms} Room 
                        {request.type === "RENT" ? " FOR RENT" : " FOR SALE"}
                        {request.budget > 0 ? ` (Budget: ₨${request.budget.toLocaleString()})` : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              {filteredRequests.length === 0 && searchTerm && !isLoading && (
                <div className="text-center py-6 bg-gray-50 rounded">
                  <p className="text-gray-500">No customers found matching your search</p>
                </div>
              )}
              
              {isLoading && (
                <div className="text-center py-6">
                  <p className="text-gray-500">Loading customers...</p>
                </div>
              )}

              <div className="flex justify-end space-x-4 pt-4">
                <Button type="button" variant="outline" onClick={() => navigate("/dashboard")}>
                  Back to Dashboard
                </Button>
                {selectedRequestId && (
                  <Button 
                    onClick={handleGenerateReceipt} 
                    className="bg-bme-green text-white hover:bg-bme-green/90"
                  >
                    Generate Receipt for Selected Customer
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Receipts;
