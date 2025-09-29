import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Presentation, Download, Eye, FileText, Loader2 } from 'lucide-react';

interface SlideConverterProps {
  analysisData?: any;
}

export default function SlideConverter({ analysisData }: SlideConverterProps) {
  const [generating, setGenerating] = useState(false);
  const [slides, setSlides] = useState<any[]>([]);
  const [selectedFormat, setSelectedFormat] = useState('html');
  const [previewSlide, setPreviewSlide] = useState(0);

  const generateSlides = async () => {
    setGenerating(true);
    
    // Simulate slide generation
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    //todo: remove mock functionality - replace with actual slide generation
    const mockSlides = [
      {
        id: 1,
        type: 'title',
        title: 'Trigonometric Functions',
        subtitle: 'A Comprehensive Study Guide',
        content: 'Chapter 5: Basic Trigonometric Functions'
      },
      {
        id: 2,
        type: 'content',
        title: 'Learning Objectives',
        content: [
          'Understand the basic trigonometric ratios',
          'Apply trigonometric functions to solve real-world problems',
          'Visualize trigonometric relationships on the unit circle'
        ]
      },
      {
        id: 3,
        type: 'formula',
        title: 'Sine and Cosine Functions',
        content: 'The sine and cosine functions form the foundation of trigonometry.',
        formulas: ['\\sin(\\theta) = \\frac{opposite}{hypotenuse}', '\\cos(\\theta) = \\frac{adjacent}{hypotenuse}'],
        image: 'right_triangle_diagram'
      },
      {
        id: 4,
        type: 'example',
        title: 'Example: 30-60-90 Triangle',
        question: 'Find sin(30°) and cos(30°)',
        solution: 'sin(30°) = 1/2, cos(30°) = √3/2',
        explanation: 'In a 30-60-90 triangle, the sides are in ratio 1:√3:2'
      }
    ];

    setSlides(mockSlides);
    setGenerating(false);
  };

  const exportSlides = (format: string) => {
    console.log(`Exporting slides as ${format}`);
    // Mock export functionality
    const blob = new Blob(['Mock slide content'], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `slides.${format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const SlidePreview = ({ slide, index }: { slide: any; index: number }) => (
    <div 
      className={`border rounded-lg p-4 cursor-pointer transition-colors ${
        index === previewSlide ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
      }`}
      onClick={() => setPreviewSlide(index)}
      data-testid={`slide-preview-${index}`}
    >
      <div className="aspect-video bg-card rounded border border-card-border p-4 mb-3">
        <div className="h-full flex flex-col justify-center">
          {slide.type === 'title' && (
            <div className="text-center">
              <h2 className="text-lg font-bold mb-2">{slide.title}</h2>
              <p className="text-sm text-muted-foreground">{slide.subtitle}</p>
            </div>
          )}
          
          {slide.type === 'content' && (
            <div>
              <h3 className="font-semibold mb-3">{slide.title}</h3>
              <ul className="text-sm space-y-1">
                {slide.content.map((item: string, i: number) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="w-1 h-1 bg-primary rounded-full mt-2 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
          
          {slide.type === 'formula' && (
            <div>
              <h3 className="font-semibold mb-2">{slide.title}</h3>
              <p className="text-sm mb-3">{slide.content}</p>
              <div className="space-y-1">
                {slide.formulas.map((formula: string, i: number) => (
                  <div key={i} className="font-mono text-xs bg-muted/50 p-2 rounded">
                    {formula}
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {slide.type === 'example' && (
            <div>
              <h3 className="font-semibold mb-2">{slide.title}</h3>
              <div className="text-sm space-y-2">
                <p><strong>Q:</strong> {slide.question}</p>
                <p><strong>A:</strong> {slide.solution}</p>
                <p className="text-muted-foreground">{slide.explanation}</p>
              </div>
            </div>
          )}
        </div>
      </div>
      
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">Slide {index + 1}</span>
        <Badge variant="outline" className="text-xs">
          {slide.type}
        </Badge>
      </div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Presentation className="w-5 h-5" />
            Slide Generation
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Output Format</label>
              <Select value={selectedFormat} onValueChange={setSelectedFormat}>
                <SelectTrigger data-testid="select-format">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="html">HTML Slides (React/MathJax)</SelectItem>
                  <SelectItem value="ppt">PowerPoint (.pptx)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex items-end">
              <Button
                onClick={generateSlides}
                disabled={generating}
                className="w-full"
                data-testid="button-generate-slides"
              >
                {generating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Presentation className="w-4 h-4 mr-2" />
                    Generate Slides
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {slides.length > 0 && (
        <>
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Generated Slides</CardTitle>
                <div className="flex gap-2">
                  <Badge variant="outline">
                    {slides.length} slides
                  </Badge>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => exportSlides(selectedFormat)}
                    data-testid="button-export-slides"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export {selectedFormat.toUpperCase()}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {slides.map((slide, index) => (
                  <SlidePreview key={slide.id} slide={slide} index={index} />
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="w-5 h-5" />
                Slide Preview - Slide {previewSlide + 1}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="aspect-video bg-card border border-card-border rounded-lg p-8">
                <div className="h-full flex flex-col justify-center">
                  {slides[previewSlide] && (
                    <div className="max-w-4xl mx-auto" data-testid="slide-preview-large">
                      {slides[previewSlide].type === 'title' && (
                        <div className="text-center">
                          <h1 className="text-4xl font-bold mb-4">{slides[previewSlide].title}</h1>
                          <h2 className="text-xl text-muted-foreground mb-6">{slides[previewSlide].subtitle}</h2>
                          <p className="text-lg">{slides[previewSlide].content}</p>
                        </div>
                      )}
                      
                      {slides[previewSlide].type === 'content' && (
                        <div>
                          <h2 className="text-3xl font-bold mb-6">{slides[previewSlide].title}</h2>
                          <ul className="text-lg space-y-3">
                            {slides[previewSlide].content.map((item: string, i: number) => (
                              <li key={i} className="flex items-start gap-3">
                                <span className="w-2 h-2 bg-primary rounded-full mt-3 flex-shrink-0" />
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      
                      {slides[previewSlide].type === 'formula' && (
                        <div>
                          <h2 className="text-3xl font-bold mb-4">{slides[previewSlide].title}</h2>
                          <p className="text-lg mb-6">{slides[previewSlide].content}</p>
                          <div className="space-y-4">
                            {slides[previewSlide].formulas.map((formula: string, i: number) => (
                              <div key={i} className="font-mono text-lg bg-muted/30 p-4 rounded-lg border">
                                {formula}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {slides[previewSlide].type === 'example' && (
                        <div>
                          <h2 className="text-3xl font-bold mb-6">{slides[previewSlide].title}</h2>
                          <div className="space-y-4 text-lg">
                            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                              <strong>Question:</strong> {slides[previewSlide].question}
                            </div>
                            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                              <strong>Solution:</strong> {slides[previewSlide].solution}
                            </div>
                            <p className="text-muted-foreground italic">{slides[previewSlide].explanation}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}