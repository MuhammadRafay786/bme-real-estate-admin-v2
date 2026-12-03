
import React, { useState } from "react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CustomerRequest, Status } from "@/models/types";
import { toast } from "sonner";
import { Edit, Trash2 } from "lucide-react";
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

interface CustomerRequestCardProps {
  request: CustomerRequest;
  onStatusChange: (id: string, status: Status) => void; // Changed to string
  onDelete: (id: string) => void; // Changed to string
  onEdit: (request: CustomerRequest) => void;
}

const statusColors = {
  ACTIVE: "bg-blue-500",
  COMPLETED: "bg-green-500",
  SOLD: "bg-purple-500",
  RENTED: "bg-amber-500",
  ARCHIVED: "bg-gray-500",
};

const typeColors = {
  RENT: "bg-bme-green text-white",
  PURCHASE: "bg-bme-gold text-bme-dark",
  SALE: "bg-blue-500 text-white",
};

const CustomerRequestCard: React.FC<CustomerRequestCardProps> = ({ 
  request, 
  onStatusChange,
  onDelete,
  onEdit 
}) => {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const handleStatusChange = (status: Status) => {
    onStatusChange(request.id, status); // Now using string ID
  };

  const handleDelete = () => {
    setShowDeleteDialog(true);
  };

  const confirmDelete = () => {
    onDelete(request.id); // Now using string ID
    setShowDeleteDialog(false);
    toast.success("Request deleted successfully");
  };

  return (
    <Card className="h-full">
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-semibold text-lg">{request.name}</h3>
          <Badge className={typeColors[request.type]}>{request.type}</Badge>
        </div>
        <div className="text-sm text-muted-foreground mb-2">
          <p>Mobile: {request.mobile}</p>
          <p>Rooms: {request.rooms}</p>
          {request.familyMembers && <p>Family Members: {request.familyMembers}</p>}
          {request.preferredLocation && <p>Location: {request.preferredLocation}</p>}
          <p>Created: {new Date(request.createdAt).toLocaleDateString()}</p>
          {request.details && <p className="mt-2">{request.details}</p>}
        </div>
        <div className="mt-3 flex items-center">
          <span className="font-medium mr-2">Status:</span>
          <Badge variant="outline" className={statusColors[request.status]}>{request.status}</Badge>
        </div>
        {request.budget > 0 && (
          <div className="mt-2">
            <span className="font-medium">Budget: </span>
            <span className="text-green-600 font-semibold">₨{request.budget.toLocaleString()}</span>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex flex-wrap gap-2 p-4 pt-0">
        <Button 
          size="sm" 
          variant="outline" 
          className="flex items-center gap-1"
          onClick={() => onEdit(request)}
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
          variant="outline" 
          size="sm" 
          className="ml-auto"
          onClick={() => handleStatusChange(request.status === "ACTIVE" ? "COMPLETED" : "ACTIVE")}
        >
          {request.status === "ACTIVE" ? "Mark Complete" : "Mark Active"}
        </Button>
      </CardFooter>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the customer request for {request.name}.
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

export default CustomerRequestCard;
