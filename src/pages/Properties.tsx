
import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import PropertyCard from "@/components/PropertyCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Property, RequestType } from "@/models/types";
import { toast } from "sonner";
import { bmeApi } from "@/lib/backend";

const Properties = () => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTypeFilter, setActiveTypeFilter] = useState<RequestType | "ALL">("ALL");
  const [availabilityFilter, setAvailabilityFilter] = useState<boolean | "ALL">("ALL");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // New property form state
  const [newProperty, setNewProperty] = useState<Partial<Property>>({
    type: "RENT",
    rooms: 2,
    price: 15000,
    status: "AVAILABLE",
    isAvailable: true,
    ownerName: "",
    ownerContact: "",
  });

  // Fetch properties from BME API
  const fetchProperties = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await bmeApi
        .from('properties')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      // Transform database data to match our Property type
      const transformedProperties: Property[] = (data || []).map((prop: any) => ({
        id: prop.id,
        title: prop.title,
        type: prop.type as RequestType,
        rooms: prop.rooms,
        price: prop.price,
        location: prop.location || "",
        details: prop.details || "",
        status: prop.status as Property["status"],
        isAvailable: prop.is_available ?? true,
        ownerName: prop.owner_name || undefined,
        ownerContact: prop.owner_contact || undefined,
        createdAt: new Date(prop.created_at),
        updatedAt: new Date(prop.updated_at)
      }));
      
      setProperties(transformedProperties);
    } catch (error: any) {
      toast.error(`Failed to load properties: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  const handleToggleAvailability = async (id: string) => {
    const property = properties.find(p => p.id === id);
    if (!property) return;
    
    const newAvailability = !property.isAvailable;
    const newStatus = newAvailability ? "AVAILABLE" : "RENTED";
    
    try {
      const { error } = await bmeApi
        .from('properties')
        .update({ 
          is_available: newAvailability,
          status: newStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', id);
      
      if (error) throw error;
      
      setProperties(properties.map(prop => 
        prop.id === id ? { 
          ...prop, 
          isAvailable: newAvailability,
          status: newStatus
        } : prop
      ));
      
      toast.success(`Property marked as ${newAvailability ? 'available' : 'unavailable'}`);
    } catch (error: any) {
      toast.error(`Failed to update property: ${error.message}`);
    }
  };

  const handleAddProperty = async () => {
    if (!newProperty.type || !newProperty.rooms || !newProperty.price) {
      toast.error("Please fill out all required fields");
      return;
    }

    try {
      const { data, error } = await bmeApi
        .from('properties')
        .insert({
          title: `${newProperty.rooms}-Room ${newProperty.type === "RENT" ? "for Rent" : "for Sale"}`,
          type: newProperty.type,
          rooms: newProperty.rooms,
          price: newProperty.price,
          location: newProperty.location || "",
          details: newProperty.details || "",
          status: newProperty.status || "AVAILABLE",
          is_available: newProperty.isAvailable !== false,
          owner_name: newProperty.ownerName || null,
          owner_contact: newProperty.ownerContact || null
        })
        .select()
        .single();
      
      if (error) throw error;
      
      // Add the new property to the local state
      const newProp: Property = {
        id: data.id,
        title: data.title,
        type: data.type as RequestType,
        rooms: data.rooms,
        price: data.price,
        location: data.location || "",
        details: data.details || "",
        status: data.status as Property["status"],
        isAvailable: data.is_available ?? true,
        ownerName: data.owner_name || undefined,
        ownerContact: data.owner_contact || undefined,
        createdAt: new Date(data.created_at),
        updatedAt: new Date(data.updated_at)
      };
      
      setProperties([newProp, ...properties]);
      toast.success("Property added successfully");
      setIsAddDialogOpen(false);
      
      // Reset the form
      setNewProperty({
        type: "RENT",
        rooms: 2,
        price: 15000,
        status: "AVAILABLE",
        isAvailable: true,
        ownerName: "",
        ownerContact: "",
      });
    } catch (error: any) {
      toast.error(`Failed to add property: ${error.message}`);
    }
  };

  const handleEdit = (property: Property) => {
    setSelectedProperty(property);
    setNewProperty({
      type: property.type,
      rooms: property.rooms,
      price: property.price,
      details: property.details,
      location: property.location,
      status: property.status,
      isAvailable: property.isAvailable,
      ownerName: property.ownerName,
      ownerContact: property.ownerContact
    });
    setIsEditDialogOpen(true);
  };

  const handleUpdateProperty = async () => {
    if (!selectedProperty) return;
    
    try {
      const { error } = await bmeApi
        .from('properties')
        .update({
          type: newProperty.type,
          rooms: newProperty.rooms,
          price: newProperty.price,
          location: newProperty.location || "",
          details: newProperty.details || "",
          status: newProperty.status,
          is_available: newProperty.isAvailable,
          owner_name: newProperty.ownerName || null,
          owner_contact: newProperty.ownerContact || null,
          updated_at: new Date().toISOString()
        })
        .eq('id', selectedProperty.id);
      
      if (error) throw error;
      
      const updatedProperties = properties.map(prop => 
        prop.id === selectedProperty.id
          ? { 
              ...prop, 
              type: newProperty.type as RequestType,
              rooms: newProperty.rooms as number,
              price: newProperty.price as number,
              details: newProperty.details || "",
              location: newProperty.location || "",
              status: newProperty.status as Property["status"],
              isAvailable: newProperty.isAvailable as boolean,
              ownerName: newProperty.ownerName || undefined,
              ownerContact: newProperty.ownerContact || undefined,
              updatedAt: new Date()
            }
          : prop
      );
      
      setProperties(updatedProperties);
      toast.success("Property updated successfully");
      setIsEditDialogOpen(false);
      setSelectedProperty(null);
    } catch (error: any) {
      toast.error(`Failed to update property: ${error.message}`);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await bmeApi
        .from('properties')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      
      setProperties(properties.filter(prop => prop.id !== id));
      toast.success("Property deleted successfully");
    } catch (error: any) {
      toast.error(`Failed to delete property: ${error.message}`);
    }
  };

  const filteredProperties = properties.filter(prop => {
    const matchesSearch = 
      prop.location?.toLowerCase().includes(searchTerm.toLowerCase()) || 
      prop.details?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prop.ownerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prop.ownerContact?.includes(searchTerm);
      
    const matchesType = activeTypeFilter === "ALL" || prop.type === activeTypeFilter;
    const matchesAvailability = availabilityFilter === "ALL" || prop.isAvailable === availabilityFilter;
    
    return matchesSearch && matchesType && matchesAvailability;
  });

  const propertyForm = (
    <div className="grid gap-4 py-4">
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="type" className="text-right">
          Type
        </Label>
        <Select 
          value={newProperty.type}
          onValueChange={(value) => setNewProperty({...newProperty, type: value as RequestType})}
        >
          <SelectTrigger className="col-span-3">
            <SelectValue placeholder="Select type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="RENT">For Rent</SelectItem>
            <SelectItem value="SALE">For Sale</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="rooms" className="text-right">
          Rooms
        </Label>
        <Select 
          value={newProperty.rooms?.toString()}
          onValueChange={(value) => setNewProperty({...newProperty, rooms: parseInt(value)})}
        >
          <SelectTrigger className="col-span-3">
            <SelectValue placeholder="Select rooms" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1">1</SelectItem>
            <SelectItem value="2">2</SelectItem>
            <SelectItem value="3">3</SelectItem>
            <SelectItem value="4">4</SelectItem>
            <SelectItem value="5">5+</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="price" className="text-right">
          Price
        </Label>
        <Input
          id="price"
          type="number"
          value={newProperty.price}
          onChange={(e) => setNewProperty({...newProperty, price: parseFloat(e.target.value)})}
          className="col-span-3"
        />
      </div>
      
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="location" className="text-right">
          Location
        </Label>
        <Input
          id="location"
          value={newProperty.location || ""}
          onChange={(e) => setNewProperty({...newProperty, location: e.target.value})}
          className="col-span-3"
        />
      </div>
      
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="ownerName" className="text-right">
          Owner Name (Optional)
        </Label>
        <Input
          id="ownerName"
          value={newProperty.ownerName || ""}
          onChange={(e) => setNewProperty({...newProperty, ownerName: e.target.value})}
          className="col-span-3"
          placeholder="Optional"
        />
      </div>
      
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="ownerContact" className="text-right">
          Owner Contact
        </Label>
        <Input
          id="ownerContact"
          value={newProperty.ownerContact || ""}
          onChange={(e) => setNewProperty({...newProperty, ownerContact: e.target.value})}
          className="col-span-3"
          placeholder="Phone number"
        />
      </div>
      
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="details" className="text-right">
          Details
        </Label>
        <Input
          id="details"
          value={newProperty.details || ""}
          onChange={(e) => setNewProperty({...newProperty, details: e.target.value})}
          className="col-span-3"
        />
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <DashboardLayout title="Properties">
        <div className="text-center py-12">
          <p className="text-gray-500">Loading properties...</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Properties">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6">
        <h2 className="text-2xl font-bold mb-2 sm:mb-0">Available Properties</h2>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-bme-green hover:bg-bme-green/90">+ Add Property</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Property</DialogTitle>
              <DialogDescription>
                Add a new property to your listings
              </DialogDescription>
            </DialogHeader>
            
            {propertyForm}
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleAddProperty}>Add Property</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="mb-6">
        <Input
          placeholder="Search by location, details, or owner..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-md"
        />
      </div>

      <div className="mb-6">
        <Tabs defaultValue="ALL">
          <div className="mb-4">
            <h3 className="text-sm font-medium mb-2 text-gray-500">Filter by Type</h3>
            <TabsList className="grid grid-cols-3 max-w-md">
              <TabsTrigger 
                value="ALL"
                onClick={() => setActiveTypeFilter("ALL")}
              >
                All
              </TabsTrigger>
              <TabsTrigger 
                value="RENT" 
                onClick={() => setActiveTypeFilter("RENT")}
              >
                For Rent
              </TabsTrigger>
              <TabsTrigger 
                value="SALE" 
                onClick={() => setActiveTypeFilter("SALE")}
              >
                For Sale
              </TabsTrigger>
            </TabsList>
          </div>
          
          <div>
            <h3 className="text-sm font-medium mb-2 text-gray-500">Filter by Availability</h3>
            <TabsList className="grid grid-cols-3 max-w-md">
              <TabsTrigger 
                value="ALL_AVAIL" 
                onClick={() => setAvailabilityFilter("ALL")}
              >
                All
              </TabsTrigger>
              <TabsTrigger 
                value="AVAILABLE" 
                onClick={() => setAvailabilityFilter(true)}
              >
                Available
              </TabsTrigger>
              <TabsTrigger 
                value="UNAVAILABLE" 
                onClick={() => setAvailabilityFilter(false)}
              >
                Not Available
              </TabsTrigger>
            </TabsList>
          </div>
        </Tabs>
      </div>

      {filteredProperties.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <p className="text-gray-500">No properties found matching your filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProperties.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              onToggleAvailability={handleToggleAvailability}
              onDelete={handleDelete}
              onEdit={handleEdit}
            />
          ))}
        </div>
      )}

      {/* Edit Property Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Property</DialogTitle>
            <DialogDescription>
              Update property details
            </DialogDescription>
          </DialogHeader>
          
          {propertyForm}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleUpdateProperty}>Update Property</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default Properties;
