import { useLocation } from 'wouter';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, Brain, Presentation, ArrowRight, Upload, Zap, Download } from 'lucide-react';

export default function HomePage() {
  const [, setLocation] = useLocation();

  const features = [
    {
      icon: Upload,
      title: "Smart Document Upload",
      description: "Drag and drop PDF or image files with instant processing"
    },
    {
      icon: Zap,
      title: "Advanced OCR Extraction",
      description: "Extract text, LaTeX formulas, and images with high accuracy"
    },
    {
      icon: Brain,
      title: "LLM-Powered Analysis",
      description: "Enhance content with structured explanations and insights"
    },
    {
      icon: Presentation,
      title: "Professional Slides",
      description: "Generate HTML and PowerPoint presentations automatically"
    }
  ];

  const steps = [
    {
      number: 1,
      title: "Extraction",
      description: "Upload your math document and extract all content",
      icon: FileText,
      color: "bg-blue-500"
    },
    {
      number: 2,
      title: "Analysis", 
      description: "Enhance content using AI analysis",
      icon: Brain,
      color: "bg-green-500"
    },
    {
      number: 3,
      title: "Conversion",
      description: "Generate beautiful presentation slides",
      icon: Presentation,
      color: "bg-purple-500"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="bg-gradient-to-b from-primary/10 to-background border-b border-border">
        <div className="container mx-auto px-6 py-16 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6" data-testid="text-hero-title">
            Math Document Processing
            <span className="block text-primary">Pipeline</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Transform your math documents into structured content and beautiful presentations using AI-powered extraction and analysis.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              onClick={() => setLocation('/stage1')}
              data-testid="button-get-started"
            >
              Get Started
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              data-testid="button-learn-more"
            >
              Learn More
            </Button>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="container mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Powerful Features</h2>
          <p className="text-muted-foreground">Everything you need to process mathematical documents efficiently</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <Card key={index} className="hover-elevate">
              <CardHeader className="text-center">
                <feature.icon className="w-12 h-12 mx-auto mb-4 text-primary" />
                <CardTitle className="text-lg">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-center">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Process Steps */}
      <div className="bg-muted/30 py-16">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">How It Works</h2>
            <p className="text-muted-foreground">Simple three-step process to transform your documents</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {steps.map((step, index) => (
              <div key={index} className="text-center">
                <div className={`w-16 h-16 ${step.color} rounded-full flex items-center justify-center mx-auto mb-4`}>
                  <step.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-2" data-testid={`text-step-title-${index}`}>
                  {step.title}
                </h3>
                <p className="text-muted-foreground">{step.description}</p>
                {index < steps.length - 1 && (
                  <ArrowRight className="w-6 h-6 text-muted-foreground mx-auto mt-4 hidden md:block" />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Supported Formats */}
      <div className="container mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Supported Formats</h2>
          <p className="text-muted-foreground">Works with various document and output formats</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="w-5 h-5" />
                Input Formats
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline">PDF Documents</Badge>
                <Badge variant="outline">PNG Images</Badge>
                <Badge variant="outline">JPG Images</Badge>
                <Badge variant="outline">JPEG Images</Badge>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download className="w-5 h-5" />
                Output Formats
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline">HTML Slides</Badge>
                <Badge variant="outline">PowerPoint (.pptx)</Badge>
                <Badge variant="outline">JSON Data</Badge>
                <Badge variant="outline">LaTeX Formulas</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-primary/5 border-t border-border py-16">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
            Upload your first math document and see the power of AI-driven content extraction and analysis.
          </p>
          <Button 
            size="lg" 
            onClick={() => setLocation('/stage1')}
            data-testid="button-start-processing"
          >
            Start Processing Documents
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  );
}