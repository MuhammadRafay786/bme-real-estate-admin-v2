import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { FlyerTemplate } from "@/components/flyer/FlyerTemplate";
import { toPng } from "html-to-image";
import { useAuth } from "@/contexts/AuthContext";
import { jsPDF } from "jspdf";
import { Sparkles, Upload } from "lucide-react";
import { bmeApi } from "@/lib/backend";

interface FlyerData {
  headline: string;
  description: string;
  design_theme: string;
  cta: string;
}

const themeOptions = [
  { value: "bme-theme", label: "BME Corporate" },
  { value: "blue-green", label: "Cool Blue & Green" },
  { value: "brown-gold", label: "Warm Brown & Gold" },
  { value: "purple-gray", label: "Purple & Gray" },
  { value: "red-gold", label: "Red & Gold" },
  { value: "modern-dark", label: "Modern Dark" },
  { value: "luxury-theme", label: "Luxury Gold" },
];

const MakeFlyers = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [formData, setFormData] = useState({
    propertyTitle: "",
    price: "",
    location: "",
    features: "",
    propertyType: "RENT" as "RENT" | "PURCHASE",
    theme: "bme-theme",
  });
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [flyerData, setFlyerData] = useState<FlyerData | null>(null);
  const [heroImage, setHeroImage] = useState<string>("/placeholder.svg");
  const [galleryImages, setGalleryImages] = useState<string[]>(["/placeholder.svg", "/placeholder.svg", "/placeholder.svg"]);
  
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };
  
  const handleSelectChange = (name: string, value: string) => {
    setFormData({
      ...formData,
      [name]: value,
    });
  };
  
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, type: string) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const imageData = reader.result as string;
        if (type === "hero") {
          setHeroImage(imageData);
        } else {
          // Find the first placeholder and replace it
          const index = galleryImages.findIndex(img => img === "/placeholder.svg");
          if (index !== -1) {
            const newGalleryImages = [...galleryImages];
            newGalleryImages[index] = imageData;
            setGalleryImages(newGalleryImages);
          } else {
            // Replace the first image if no placeholders
            const newGalleryImages = [...galleryImages];
            newGalleryImages[0] = imageData;
            setGalleryImages(newGalleryImages);
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const clearGalleryImage = (index: number) => {
    const newGalleryImages = [...galleryImages];
    newGalleryImages[index] = "/placeholder.svg";
    setGalleryImages(newGalleryImages);
  };

  const clearHeroImage = () => {
    setHeroImage("/placeholder.svg");
  };

  // Fixed function to generate AI images using BME API edge function
  const generateAIImage = async (imageType: 'hero' | 'gallery', galleryIndex?: number) => {
    if (!formData.propertyTitle || !formData.location) {
      toast.error("Please fill property title and location first");
      return;
    }

    setIsGeneratingImage(true);
    
    try {
      const prompt = `
        Professional real estate photography of a ${formData.propertyTitle.toLowerCase()} 
        in ${formData.location}, Pakistan. Modern ${formData.propertyType === "RENT" ? "rental" : "sale"} property. 
        ${formData.features ? `Features: ${formData.features}.` : ""} 
        High quality, well-lit, architectural photography, clean composition, 
        no text overlay, realistic lighting, premium property photography style.
      `;

      console.log('Calling generate-flyer-image edge function with prompt:', prompt);

      // Use BME API edge function instead of /api/ endpoint
      const { data, error } = await bmeApi.functions.invoke('generate-flyer-image', {
        body: { 
          prompt,
          width: imageType === 'hero' ? 1024 : 512,
          height: imageType === 'hero' ? 768 : 512
        }
      });

      if (error) {
        console.error('BME API function error:', error);
        throw new Error(error.message || "Failed to generate image");
      }
      
      if (data.success && data.image) {
        if (imageType === 'hero') {
          setHeroImage(data.image);
          toast.success("Hero image generated successfully!");
        } else if (galleryIndex !== undefined) {
          const newGalleryImages = [...galleryImages];
          newGalleryImages[galleryIndex] = data.image;
          setGalleryImages(newGalleryImages);
          toast.success("Gallery image generated successfully!");
        }
      } else {
        throw new Error(data.error || "Failed to generate image");
      }
    } catch (error) {
      console.error("Error generating AI image:", error);
      toast.error("Failed to generate image. Please try again.");
    } finally {
      setIsGeneratingImage(false);
    }
  };

  // Fixed function to call Gemini API through BME API Edge Function
  const generateWithGemini = async (propertyData: any): Promise<FlyerData> => {
    try {
      const prompt = `
        Create marketing content for a real estate property flyer with the following details:
        
        Property: ${propertyData.propertyTitle}
        Price: ${propertyData.price}
        Location: ${propertyData.location}
        Features: ${propertyData.features || "Modern amenities, great location"}
        Type: ${propertyData.propertyType === "RENT" ? "Rental property" : "Property for sale"}
        
        Please generate:
        1. An attention-grabbing headline (maximum 10 words)
        2. A compelling property description that highlights its unique features (about 50-75 words)
        3. A suggested theme/color scheme from the following options: bme-theme, blue-green, brown-gold, purple-gray, red-gold, modern-dark, luxury-theme
        4. A call-to-action phrase (5-7 words)
        
        Format the response as a JSON object with keys: headline, description, design_theme, cta
      `;

      console.log('Calling generate-with-gemini edge function');

      // Use BME API edge function instead of /api/ endpoint
      const { data, error } = await bmeApi.functions.invoke('generate-with-gemini', {
        body: { prompt }
      });

      if (error) {
        console.error('BME API function error:', error);
        throw new Error(error.message || "Failed to generate flyer content");
      }

      // Check if the response contains the expected properties
      if (!data.generatedContent) {
        throw new Error("Invalid response from AI service");
      }

      try {
        // Parse the generated content as JSON
        const parsedContent = JSON.parse(data.generatedContent);
        
        // Validate the parsed content
        if (!parsedContent.headline || !parsedContent.description || 
            !parsedContent.design_theme || !parsedContent.cta) {
          throw new Error("Incomplete response from AI service");
        }
        
        // Ensure the theme is valid, or default to bme-theme
        const validThemes = themeOptions.map(t => t.value);
        if (!validThemes.includes(parsedContent.design_theme)) {
          parsedContent.design_theme = "bme-theme";
        }
        
        return parsedContent;
      } catch (parseError) {
        console.error("Error parsing AI response:", parseError);
        // Fall back to mock data if JSON parsing fails
        return fallbackGenerateFlyer(propertyData);
      }
    } catch (error) {
      console.error("Error calling Gemini API:", error);
      // Fall back to mock implementation if API call fails
      return fallbackGenerateFlyer(propertyData);
    }
  };

  // Fallback generator (original mock function) in case API fails
  const fallbackGenerateFlyer = async (data: any): Promise<FlyerData> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const isRental = data.propertyType === "RENT";
    
    // More detailed and attractive mock descriptions based on property type
    const descriptions = {
      RENT: [
        `Experience luxury living in this stunning ${data.propertyTitle.toLowerCase()} located in the heart of ${data.location}. Featuring ${data.features || "modern amenities"}, this property offers the perfect blend of comfort and style for your dream lifestyle.`,
        `Make this beautiful ${data.propertyTitle.toLowerCase()} your next home. Situated in the prestigious area of ${data.location}, it offers ${data.features || "all modern conveniences"} for an exceptional living experience.`,
        `Looking for premium comfort? This ${data.propertyTitle.toLowerCase()} in ${data.location} is your answer. With ${data.features || "fantastic features"}, you'll enjoy the perfect balance of luxury and convenience.`
      ],
      PURCHASE: [
        `Invest in your future with this exceptional ${data.propertyTitle.toLowerCase()} in the prime location of ${data.location}. This property showcases ${data.features || "premium design and quality construction"} that will appreciate in value over time.`,
        `Own this magnificent ${data.propertyTitle.toLowerCase()} in the highly sought-after ${data.location}. With ${data.features || "exceptional features and elegant design"}, this property is a testament to luxury living.`,
        `This stunning ${data.propertyTitle.toLowerCase()} in ${data.location} offers the perfect opportunity to own your dream home. Featuring ${data.features || "high-end finishes and thoughtful design"} throughout.`
      ]
    };
    
    // Randomly select a description from the appropriate list
    const descriptionList = descriptions[data.propertyType];
    const randomDescription = descriptionList[Math.floor(Math.random() * descriptionList.length)];
    
    // Headline variations based on property type
    const headlinePrefix = isRental ? "Luxury Rental:" : "Exclusive Property:";
    
    // More attractive CTA buttons
    const ctaOptions = isRental 
      ? ["Schedule Viewing Today", "Rent Now", "Book Your Visit"] 
      : ["Own This Beauty", "Schedule a Showing", "Invest Today"];
      
    const randomCta = ctaOptions[Math.floor(Math.random() * ctaOptions.length)];
    
    // Use the selected theme or default to bme-theme
    const theme = data.theme || "bme-theme";
    
    return {
      headline: `${headlinePrefix} ${data.propertyTitle} in ${data.location}`,
      description: randomDescription,
      design_theme: theme,
      cta: randomCta
    };
  };

  const generateFlyer = async () => {
    if (!formData.propertyTitle || !formData.price || !formData.location) {
      toast.error("Please fill in all required fields");
      return;
    }
    
    setIsGenerating(true);
    
    try {
      // Use Gemini API to generate flyer content (or fallback to mock)
      const generatedFlyerData = await generateWithGemini(formData);
      setFlyerData(generatedFlyerData);
      toast.success("Flyer generated successfully!");
    } catch (error) {
      console.error("Error generating flyer:", error);
      toast.error("Failed to generate flyer. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };
  
  const downloadFlyer = async () => {
    const flyerElement = document.getElementById('flyer-template');
    if (!flyerElement) {
      toast.error("Flyer template not found");
      return;
    }
    
    try {
      toast.info("Generating PNG, please wait...");
      
      const dataUrl = await toPng(flyerElement, {
        quality: 0.95,
        pixelRatio: 2,
        cacheBust: true,
      });
      
      // Create download link
      const link = document.createElement('a');
      link.download = `${formData.propertyTitle.replace(/\s+/g, '-').toLowerCase()}-flyer.png`;
      link.href = dataUrl;
      link.click();
      
      toast.success("Flyer downloaded successfully!");
    } catch (error) {
      console.error("Error downloading flyer:", error);
      toast.error("Failed to download flyer. Please try again.");
    }
  };
  
  // New function to download flyer as PDF
  const downloadFlyerAsPDF = async () => {
    const flyerElement = document.getElementById('flyer-template');
    if (!flyerElement) {
      toast.error("Flyer template not found");
      return;
    }
    
    try {
      toast.info("Generating PDF, please wait...");
      
      const dataUrl = await toPng(flyerElement, {
        quality: 0.95,
        pixelRatio: 3, // Higher quality for PDF
        cacheBust: true,
      });
      
      // Create PDF with A4 dimensions
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      // Add image to PDF, fitting within A4 page
      const imgWidth = 210; // A4 width in mm
      const imgHeight = 297; // A4 height in mm
      
      pdf.addImage(dataUrl, 'PNG', 0, 0, imgWidth, imgHeight);
      
      // Save the PDF
      pdf.save(`${formData.propertyTitle.replace(/\s+/g, '-').toLowerCase()}-flyer.pdf`);
      
      toast.success("Flyer downloaded as PDF successfully!");
    } catch (error) {
      console.error("Error downloading flyer as PDF:", error);
      toast.error("Failed to download flyer as PDF. Please try again.");
    }
  };

  return (
    <DashboardLayout title="Make Flyers">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Form Card */}
          <Card>
            <CardContent className="p-6">
              <div className="bg-bme-green text-white p-4 rounded-t-lg -mt-6 -mx-6 mb-6">
                <h2 className="text-xl font-bold">Create Property Flyer</h2>
                <p className="text-sm opacity-80">Generate professional marketing materials</p>
              </div>
              
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="propertyTitle">Property Title *</Label>
                  <Input
                    id="propertyTitle"
                    name="propertyTitle"
                    value={formData.propertyTitle}
                    onChange={handleInputChange}
                    placeholder="e.g., Modern 3-Bedroom Apartment"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="price">Price *</Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 sm:text-sm">₨</span>
                    </div>
                    <Input
                      id="price"
                      name="price"
                      value={formData.price}
                      onChange={handleInputChange}
                      placeholder="e.g., 15,000 (monthly) or 5,000,000 (total)"
                      className="pl-8"
                      required
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="location">Location *</Label>
                  <Input
                    id="location"
                    name="location"
                    value={formData.location}
                    onChange={handleInputChange}
                    placeholder="e.g., Sector 10, Karachi"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="features">Key Features (comma-separated)</Label>
                  <Textarea
                    id="features"
                    name="features"
                    value={formData.features}
                    onChange={handleInputChange}
                    placeholder="e.g., Spacious rooms, Modern kitchen, 24/7 security, Garden view"
                    rows={3}
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="propertyType">Property Type</Label>
                    <Select 
                      value={formData.propertyType} 
                      onValueChange={(value) => handleSelectChange("propertyType", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="RENT">FOR RENT</SelectItem>
                        <SelectItem value="PURCHASE">FOR SALE</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="theme">Design Theme</Label>
                    <Select 
                      value={formData.theme} 
                      onValueChange={(value) => handleSelectChange("theme", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select theme" />
                      </SelectTrigger>
                      <SelectContent>
                        {themeOptions.map(theme => (
                          <SelectItem key={theme.value} value={theme.value}>
                            {theme.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                {/* Enhanced Hero Image Section with AI Generation */}
                <div className="space-y-2">
                  <Label>Hero Image</Label>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <div className="flex-grow">
                        <Input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleImageUpload(e, "hero")}
                        />
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => generateAIImage('hero')}
                        disabled={isGeneratingImage}
                        className="flex items-center space-x-1"
                      >
                        <Sparkles className="h-4 w-4" />
                        <span>AI Generate</span>
                      </Button>
                      {heroImage !== "/placeholder.svg" && (
                        <Button variant="outline" size="sm" onClick={clearHeroImage}>
                          Clear
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
                
                {/* Enhanced Gallery Images Section with AI Generation */}
                <div className="space-y-2">
                  <Label>Gallery Images</Label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    {galleryImages.map((image, index) => (
                      <div key={index} className="space-y-1">
                        <div className="flex flex-col space-y-1">
                          <Input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageUpload(e, `gallery-${index}`)}
                            className="text-xs"
                          />
                          <div className="flex space-x-1">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => generateAIImage('gallery', index)}
                              disabled={isGeneratingImage}
                              className="flex items-center space-x-1 text-xs px-2 py-1"
                            >
                              <Sparkles className="h-3 w-3" />
                              <span>AI</span>
                            </Button>
                            {image !== "/placeholder.svg" && (
                              <Button variant="outline" size="sm" onClick={() => clearGalleryImage(index)} className="text-xs px-2 py-1">
                                Clear
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="pt-4">
                  <Button 
                    onClick={generateFlyer} 
                    className="w-full bg-bme-green hover:bg-bme-green/90"
                    disabled={isGenerating}
                  >
                    {isGenerating ? "Generating Flyer..." : "Generate Flyer"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Preview Card */}
          <Card className="min-h-[600px]">
            <CardContent className="p-6 h-full">
              <div className="bg-bme-gold text-bme-dark p-4 rounded-t-lg -mt-6 -mx-6 mb-6">
                <h2 className="text-xl font-bold">Flyer Preview</h2>
                <p className="text-sm opacity-80">Preview and download your flyer</p>
              </div>
              
              <div className="flex flex-col h-[calc(100%-6rem)] justify-between">
                <div className="flex-grow flex items-center justify-center overflow-auto">
                  {flyerData ? (
                    <div id="flyer-template" className="w-full h-full max-h-[500px] overflow-auto">
                      <FlyerTemplate 
                        headline={flyerData.headline}
                        description={flyerData.description}
                        price={formData.price}
                        location={formData.location}
                        features={formData.features.split(',').map(item => item.trim())}
                        theme={flyerData.design_theme}
                        cta={flyerData.cta}
                        propertyType={formData.propertyType}
                        heroImage={heroImage}
                        galleryImages={galleryImages}
                      />
                    </div>
                  ) : (
                    <div className="text-center p-8 text-gray-500">
                      <p>Your generated flyer will appear here.</p>
                      <p className="text-sm mt-2">Fill in the details and click "Generate Flyer" to create.</p>
                    </div>
                  )}
                </div>
                
                {flyerData && (
                  <div className="mt-4 space-y-3">
                    <Button 
                      onClick={downloadFlyer} 
                      className="w-full"
                      variant="outline"
                    >
                      Download Flyer as PNG
                    </Button>
                    <Button 
                      onClick={downloadFlyerAsPDF} 
                      className="w-full bg-bme-green hover:bg-bme-green/90 text-white"
                    >
                      Download Flyer as PDF
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default MakeFlyers;
