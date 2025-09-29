import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Brain, Copy, ArrowRight } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";

interface AnalysisInputProps {
  onAnalysisComplete: (result: any) => void;
}

export default function AnalysisInput({ onAnalysisComplete }: AnalysisInputProps) {
  const [jsonInput, setJsonInput] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<any>(null);
  const { toast } = useToast();

  const pasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setJsonInput(text);
      toast({
        title: "Pasted from clipboard",
        description: "JSON data has been pasted from your clipboard",
      });
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to read from clipboard",
        variant: "destructive",
      });
    }
  };

  const analyzeWithLLM = async () => {
    if (!jsonInput.trim()) return;

    setAnalyzing(true);
    
    // Simulate LLM analysis
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    //todo: remove mock functionality - replace with actual OpenAI API call
    const mockAnalysis = {
      enhanced_document: {
        document_title: "Trigonometric Functions - Comprehensive Study Guide",
        summary: "This document covers fundamental trigonometric functions including sine, cosine, and tangent, with practical examples and visual representations.",
        learning_objectives: [
          "Understand the basic trigonometric ratios",
          "Apply trigonometric functions to solve real-world problems",
          "Visualize trigonometric relationships on the unit circle"
        ],
        topics: [
          {
            title: "Basic Trigonometric Functions",
            description: "Introduction to the fundamental trigonometric ratios and their applications",
            sections: [
              {
                title: "Sine and Cosine Functions",
                content: "The sine and cosine functions form the foundation of trigonometry. These functions relate angles to the ratios of sides in right triangles and have extensive applications in physics, engineering, and mathematics.",
                key_concepts: ["Right triangle ratios", "Unit circle interpretation", "Periodic behavior"],
                formulas: ["\\sin(\\theta) = \\frac{opposite}{hypotenuse}", "\\cos(\\theta) = \\frac{adjacent}{hypotenuse}"],
                examples: [
                  {
                    question: "Find sin(30°) and cos(30°)",
                    solution: "Using a 30-60-90 triangle: sin(30°) = 1/2, cos(30°) = √3/2",
                    explanation: "In a 30-60-90 triangle, the sides are in ratio 1:√3:2"
                  }
                ],
                images: ["unit_circle_diagram", "right_triangle_30_60_90"]
              }
            ]
          }
        ]
      }
    };

    setAnalysis(mockAnalysis);
    setAnalyzing(false);
    onAnalysisComplete(mockAnalysis);
  };

  const proceedToConversion = () => {
    if (analysis) {
      console.log('Proceeding to slide conversion with:', analysis);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-5 h-5" />
            LLM Analysis
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">
              Paste JSON from Stage 1 (Extraction)
            </label>
            <div className="space-y-2">
              <Textarea
                placeholder="Paste your extracted JSON data here..."
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
                className="min-h-[200px] font-mono text-sm"
                data-testid="textarea-json-input"
              />
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={pasteFromClipboard}
                  data-testid="button-paste-clipboard"
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Paste from Clipboard
                </Button>
                <Badge variant="secondary" className="text-xs">
                  {jsonInput.length} characters
                </Badge>
              </div>
            </div>
          </div>

          <Button
            onClick={analyzeWithLLM}
            disabled={!jsonInput.trim() || analyzing}
            className="w-full"
            data-testid="button-analyze-llm"
          >
            {analyzing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Analyzing with LLM...
              </>
            ) : (
              <>
                <Brain className="w-4 h-4 mr-2" />
                Analyze with LLM
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {analysis && (
        <Card>
          <CardHeader>
            <CardTitle>Analysis Results</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-muted/30 rounded-md">
              <h3 className="font-semibold mb-2" data-testid="text-enhanced-title">
                {analysis.enhanced_document.document_title}
              </h3>
              <p className="text-sm text-muted-foreground mb-3">
                {analysis.enhanced_document.summary}
              </p>
              
              <div className="mb-3">
                <span className="text-sm font-medium">Learning Objectives:</span>
                <ul className="text-sm text-muted-foreground mt-1 ml-4">
                  {analysis.enhanced_document.learning_objectives.map((objective: string, index: number) => (
                    <li key={index} className="list-disc" data-testid={`text-objective-${index}`}>
                      {objective}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-2">
                <Badge variant="outline">
                  {analysis.enhanced_document.topics.length} topics enhanced
                </Badge>
                <Badge variant="outline">
                  Ready for conversion
                </Badge>
              </div>
            </div>

            <Button
              onClick={proceedToConversion}
              className="w-full"
              data-testid="button-proceed-conversion"
            >
              Proceed to Slide Conversion
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}