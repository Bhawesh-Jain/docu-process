import { Badge } from "@/components/ui/badge";
import { CheckCircle, Circle, ArrowRight } from "lucide-react";

interface StageHeaderProps {
  currentStage: number;
  stages: Array<{
    number: number;
    title: string;
    description: string;
  }>;
}

export default function StageHeader({ currentStage, stages }: StageHeaderProps) {
  return (
    <div className="bg-card border-b border-card-border p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-semibold mb-6">Math Document Processing Pipeline</h1>
        
        <div className="flex items-center gap-4">
          {stages.map((stage, index) => (
            <div key={stage.number} className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <div className={`flex items-center gap-2 px-3 py-2 rounded-md ${
                  stage.number === currentStage 
                    ? 'bg-primary text-primary-foreground' 
                    : stage.number < currentStage
                    ? 'bg-muted text-muted-foreground'
                    : 'bg-card border border-border text-card-foreground'
                }`}>
                  {stage.number < currentStage ? (
                    <CheckCircle className="w-4 h-4" />
                  ) : (
                    <Circle className="w-4 h-4" />
                  )}
                  <span className="font-medium">Stage {stage.number}</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-medium text-sm">{stage.title}</span>
                  <span className="text-xs text-muted-foreground">{stage.description}</span>
                </div>
              </div>
              
              {index < stages.length - 1 && (
                <ArrowRight className="w-4 h-4 text-muted-foreground mx-2" />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}