import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { NotebookPen, X } from "lucide-react";

const donationSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phoneNumber: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian phone number"),
  address: z.string().min(1, "Please select an address"),
  amount: z.number().min(1, "Amount must be greater than 0"),
});

type DonationFormData = z.infer<typeof donationSchema>;

const addressOptions = [
  { value: "mumbai-bandra", label: "Mumbai - Bandra" },
  { value: "mumbai-andheri", label: "Mumbai - Andheri" },
  { value: "delhi-cp", label: "Delhi - Connaught Place" },
  { value: "delhi-karolbagh", label: "Delhi - Karol Bagh" },
  { value: "bangalore-koramangala", label: "Bangalore - Koramangala" },
  { value: "bangalore-whitefield", label: "Bangalore - Whitefield" },
  { value: "pune-camp", label: "Pune - Camp" },
  { value: "pune-kothrud", label: "Pune - Kothrud" },
  { value: "chennai-anna-nagar", label: "Chennai - Anna Nagar" },
  { value: "chennai-t-nagar", label: "Chennai - T. Nagar" },
];

interface DonationFormProps {
  onSuccess: () => void;
}

export default function DonationForm({ onSuccess }: DonationFormProps) {
  const { toast } = useToast();
  const currentDate = new Date().toISOString().split('T')[0];

  // Fetch next bill number
  const { data: billData } = useQuery({
    queryKey: ['/api/bill-number/next'],
  });

  const form = useForm<DonationFormData>({
    resolver: zodResolver(donationSchema),
    defaultValues: {
      name: "",
      phoneNumber: "",
      address: "",
      amount: 0,
    },
  });

  const createDonation = useMutation({
    mutationFn: async (data: DonationFormData) => {
      const response = await apiRequest("POST", "/api/contributions", data);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Donation recorded successfully!",
        description: `Thank you ${data.contributor.name}! ${data.whatsAppSent ? 'WhatsApp message sent.' : 'WhatsApp message could not be sent.'}`,
      });
      form.reset();
      queryClient.invalidateQueries({ queryKey: ['/api/contributors'] });
      queryClient.invalidateQueries({ queryKey: ['/api/contributions/recent'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stats/today'] });
      queryClient.invalidateQueries({ queryKey: ['/api/bill-number/next'] });
      onSuccess();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to record donation",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: DonationFormData) => {
    createDonation.mutate(data);
  };

  const handleClear = () => {
    form.reset();
  };

  return (
    <Card className="shadow-sm border border-border">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">Record New Donation</CardTitle>
        <p className="text-muted-foreground">Enter contributor details and donation amount</p>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Name Field */}
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-medium">
                Contributor Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="name"
                placeholder="Enter full name"
                {...form.register("name")}
                data-testid="input-name"
                className="w-full"
              />
              {form.formState.errors.name && (
                <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>
              )}
            </div>

            {/* Phone Number Field */}
            <div className="space-y-2">
              <Label htmlFor="phoneNumber" className="text-sm font-medium">
                Phone Number <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-muted-foreground text-sm">🇮🇳 +91</span>
                </div>
                <Input
                  id="phoneNumber"
                  placeholder="Enter 10-digit number"
                  {...form.register("phoneNumber")}
                  data-testid="input-phone"
                  className="pl-16"
                />
              </div>
              <p className="text-xs text-muted-foreground">Enter 10-digit Indian mobile number</p>
              {form.formState.errors.phoneNumber && (
                <p className="text-sm text-destructive">{form.formState.errors.phoneNumber.message}</p>
              )}
            </div>

            {/* Address Dropdown */}
            <div className="space-y-2">
              <Label htmlFor="address" className="text-sm font-medium">
                Address <span className="text-red-500">*</span>
              </Label>
              <Select onValueChange={(value) => form.setValue("address", value)} data-testid="select-address">
                <SelectTrigger>
                  <SelectValue placeholder="Select address" />
                </SelectTrigger>
                <SelectContent>
                  {addressOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.address && (
                <p className="text-sm text-destructive">{form.formState.errors.address.message}</p>
              )}
            </div>

            {/* Donation Amount */}
            <div className="space-y-2">
              <Label htmlFor="amount" className="text-sm font-medium">
                Donation Amount <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-muted-foreground text-sm">₹</span>
                </div>
                <Input
                  id="amount"
                  type="number"
                  placeholder="0.00"
                  min="1"
                  step="0.01"
                  {...form.register("amount", { valueAsNumber: true })}
                  data-testid="input-amount"
                  className="pl-8"
                />
              </div>
              {form.formState.errors.amount && (
                <p className="text-sm text-destructive">{form.formState.errors.amount.message}</p>
              )}
            </div>

            {/* Auto-generated Date (Non-editable) */}
            <div className="space-y-2">
              <Label htmlFor="date" className="text-sm font-medium">
                Date
              </Label>
              <Input
                id="date"
                type="date"
                value={currentDate}
                readOnly
                data-testid="display-date"
                className="bg-muted cursor-not-allowed"
              />
            </div>

            {/* Auto-generated Bill Number (Non-editable) */}
            <div className="space-y-2">
              <Label htmlFor="billNumber" className="text-sm font-medium">
                Bill Number
              </Label>
              <Input
                id="billNumber"
                type="text"
                value={(billData as any)?.billNumber || "Loading..."}
                readOnly
                data-testid="display-bill-number"
                className="bg-muted cursor-not-allowed"
              />
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end space-x-4 pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleClear}
              data-testid="button-clear"
            >
              <X className="mr-2 h-4 w-4" />
              Clear Form
            </Button>
            <Button 
              type="submit" 
              disabled={createDonation.isPending}
              data-testid="button-submit"
            >
              <NotebookPen className="mr-2 h-4 w-4" />
              {createDonation.isPending ? "Recording..." : "Record Donation"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
