import { useState } from 'react';
import { useLocation } from 'wouter';
import StageHeader from '../components/StageHeader';
import AnalysisInput from '../components/AnalysisInput';
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight } from 'lucide-react';

export default function Stage2Page() {
  const [, setLocation] = useLocation();
  const [analysisComplete, setAnalysisComplete] = useState(false);

  const stages = [
    { number: 1, title: "Extraction", description: "Upload & extract content" },
    { number: 2, title: "Analysis", description: "Process with LLM" },
    { number: 3, title: "Conversion", description: "Generate slides" }
  ];

  const handleAnalysisComplete = (result: any) => {
    setAnalysisComplete(true);
    console.log('Analysis completed:', result);
  };

  const proceedToStage3 = () => {
    setLocation('/stage3');
  };

  const backToStage1 = () => {
    setLocation('/');
  };

  return (
    <div className="min-h-screen bg-background">
      <StageHeader currentStage={2} stages={stages} />
      
      <div className="container mx-auto py-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold mb-4">Document Analysis</h2>
          <p className="text-muted-foreground">
            Paste the JSON from Stage 1 and let our LLM analyze and enhance the content with better structure and explanations.
          </p>
        </div>

        <AnalysisInput onAnalysisComplete={handleAnalysisComplete} />

        <div className="flex justify-between max-w-4xl mx-auto">
          <Button 
            variant="outline" 
            onClick={backToStage1}
            data-testid="button-back-stage1"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Extraction
          </Button>

          {analysisComplete && (
            <Button 
              onClick={proceedToStage3}
              data-testid="button-proceed-stage3"
            >
              Proceed to Conversion
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}