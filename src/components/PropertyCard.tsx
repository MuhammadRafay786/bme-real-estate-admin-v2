
import React, { useState } from "react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Property } from "@/models/types";
import { Building, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface PropertyCardProps {
  property: Property;
  onToggleAvailability: (id: string) => void; // Changed to string
  onDelete: (id: string) => void; // Changed to string
  onEdit: (property: Property) => void;
}

const typeColors = {
  RENT: "bg-bme-green text-white",
  PURCHASE: "bg-bme-gold text-bme-dark",
  SALE: "bg-blue-500 text-white",
};

const PropertyCard: React.FC<PropertyCardProps> = ({ 
  property, 
  onToggleAvailability,
  onDelete,
  onEdit
}) => {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  // Helper function to determine if property is available
  const isAvailable = property.isAvailable !== undefined ? property.isAvailable : property.status === "AVAILABLE";
  
  // Helper function to get price/rate
  const displayPrice = property.price || property.rate || 0;

  const handleToggleAvailability = () => {
    onToggleAvailability(property.id); // Now using string ID
    toast.success(`Property marked as ${isAvailable ? 'unavailable' : 'available'}`);
  };

  const handleDelete = () => {
    setShowDeleteDialog(true);
  };

  const confirmDelete = () => {
    onDelete(property.id); // Now using string ID
    setShowDeleteDialog(false);
    toast.success("Property deleted successfully");
  };

  return (
    <Card className="h-full">
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-2">
          <div className="flex items-center gap-2">
            <Building className="h-5 w-5 text-bme-green" />
            <h3 className="font-semibold text-lg">{property.rooms}-Room</h3>
          </div>
          <Badge className={typeColors[property.type]}>{property.type}</Badge>
        </div>
        
        <div className="mt-2">
          <p className="text-xl font-semibold">₨{displayPrice.toLocaleString()}</p>
          {property.location && <p className="text-sm text-muted-foreground mt-1">{property.location}</p>}
          {property.details && <p className="text-sm mt-2">{property.details}</p>}
        </div>

        {property.ownerName && (
          <div className="mt-2 text-sm">
            <p><span className="font-medium">Owner:</span> {property.ownerName}</p>
          </div>
        )}

        {property.ownerContact && (
          <div className="mt-1 text-sm">
            <p><span className="font-medium">Contact:</span> {property.ownerContact}</p>
          </div>
        )}
        
        <div className="mt-3">
          <Badge variant={isAvailable ? "outline" : "secondary"}>
            {isAvailable ? "Available" : "Not Available"}
          </Badge>
        </div>
      </CardContent>
      
      <CardFooter className="p-4 pt-0 flex flex-wrap gap-2">
        <Button 
          size="sm" 
          variant="outline" 
          className="flex items-center gap-1"
          onClick={() => onEdit(property)}
        >
          <Edit className="h-4 w-4" /> Edit
        </Button>
        <Button 
          size="sm" 
          variant="outline" 
          className="flex items-center gap-1 text-red-500 hover:text-red-700"
          onClick={handleDelete}
        >
          <Trash2 className="h-4 w-4" /> Delete
        </Button>
        <Button 
          onClick={handleToggleAvailability} 
          variant={isAvailable ? "outline" : "default"} 
          className="ml-auto"
          size="sm"
        >
          {isAvailable ? "Mark Unavailable" : "Mark Available"}
        </Button>
      </CardFooter>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this property listing.
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-500 hover:bg-red-600">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
};

export default PropertyCard;
