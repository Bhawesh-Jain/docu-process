import { useState } from 'react';
import { useLocation } from 'wouter';
import StageHeader from '../components/StageHeader';
import DocumentUpload from '../components/DocumentUpload';
import JsonDisplay from '../components/JsonDisplay';
import { Button } from "@/components/ui/button";
import { ArrowRight } from 'lucide-react';

export default function Stage1Page() {
  const [, setLocation] = useLocation();
  const [extractedData, setExtractedData] = useState<any>(null);

  const stages = [
    { number: 1, title: "Extraction", description: "Upload & extract content" },
    { number: 2, title: "Analysis", description: "Process with LLM" },
    { number: 3, title: "Conversion", description: "Generate slides" }
  ];

  const handleFileProcessed = (result: any) => {
    setExtractedData(result);
  };

  const proceedToStage2 = () => {
    // In a real app, this would pass data to the next stage
    setLocation('/stage2');
  };

  return (
    <div className="min-h-screen bg-background">
      <StageHeader currentStage={1} stages={stages} />
      
      <div className="container mx-auto py-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold mb-4">Document Extraction</h2>
          <p className="text-muted-foreground">
            Upload your math document (PDF or image) and we'll extract all text, formulas, and images using OCR technology.
          </p>
        </div>

        <DocumentUpload onFileProcessed={handleFileProcessed} />

        {extractedData && (
          <div className="space-y-6">
            <JsonDisplay data={extractedData} title="Extracted Document Data" />
            
            <div className="text-center">
              <Button 
                onClick={proceedToStage2}
                size="lg"
                data-testid="button-proceed-stage2"
              >
                Proceed to Analysis
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}