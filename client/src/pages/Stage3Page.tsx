import { useLocation } from 'wouter';
import StageHeader from '../components/StageHeader';
import SlideConverter from '../components/SlideConverter';
import { Button } from "@/components/ui/button";
import { ArrowLeft, RotateCcw } from 'lucide-react';

export default function Stage3Page() {
  const [, setLocation] = useLocation();

  const stages = [
    { number: 1, title: "Extraction", description: "Upload & extract content" },
    { number: 2, title: "Analysis", description: "Process with LLM" },
    { number: 3, title: "Conversion", description: "Generate slides" }
  ];

  const backToStage2 = () => {
    setLocation('/stage2');
  };

  const startOver = () => {
    setLocation('/');
  };

  return (
    <div className="min-h-screen bg-background">
      <StageHeader currentStage={3} stages={stages} />
      
      <div className="container mx-auto py-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold mb-4">Slide Generation</h2>
          <p className="text-muted-foreground">
            Convert your analyzed document into beautiful presentation slides with proper formula rendering and structured content.
          </p>
        </div>

        <SlideConverter />

        <div className="flex justify-between max-w-6xl mx-auto">
          <Button 
            variant="outline" 
            onClick={backToStage2}
            data-testid="button-back-stage2"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Analysis
          </Button>

          <Button 
            variant="outline" 
            onClick={startOver}
            data-testid="button-start-over"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Start Over
          </Button>
        </div>
      </div>
    </div>
  );
}