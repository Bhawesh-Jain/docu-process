import { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark, oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Copy, Download, Eye, EyeOff, ChevronDown, ChevronRight } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

interface JsonDisplayProps {
  data: any;
  title?: string;
  isDarkMode?: boolean;
}

export default function JsonDisplay({ data, title = "Extracted Data", isDarkMode = false }: JsonDisplayProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [showPreview, setShowPreview] = useState(false);
  const { toast } = useToast();

  const jsonString = JSON.stringify(data, null, 2);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(jsonString);
    toast({
      title: "Copied to clipboard",
      description: "JSON data has been copied to your clipboard",
    });
  };

  const downloadJson = () => {
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'extracted-data.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getTopicCount = () => data?.topics?.length || 0;
  const getFormulaCount = () => {
    return data?.topics?.reduce((count: number, topic: any) => {
      return count + (topic.sections?.reduce((sectionCount: number, section: any) => {
        return sectionCount + (section.formulas?.length || 0);
      }, 0) || 0);
    }, 0) || 0;
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              data-testid="button-toggle-json"
            >
              {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </Button>
            <CardTitle className="text-lg">{title}</CardTitle>
          </div>
          
          <div className="flex items-center gap-2">
            <Badge variant="outline" data-testid="text-topic-count">
              {getTopicCount()} topics
            </Badge>
            <Badge variant="outline" data-testid="text-formula-count">
              {getFormulaCount()} formulas
            </Badge>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowPreview(!showPreview)}
              data-testid="button-toggle-preview"
            >
              {showPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              {showPreview ? 'Hide Preview' : 'Preview'}
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={copyToClipboard}
              data-testid="button-copy-json"
            >
              <Copy className="w-4 h-4" />
              Copy
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={downloadJson}
              data-testid="button-download-json"
            >
              <Download className="w-4 h-4" />
              Download
            </Button>
          </div>
        </div>
      </CardHeader>
      
      {isExpanded && (
        <CardContent className="p-0">
          {showPreview ? (
            <div className="p-6 border-t border-card-border">
              <h3 className="font-semibold text-lg mb-4" data-testid="text-document-title">
                {data?.document_title || 'Untitled Document'}
              </h3>
              
              {data?.topics?.map((topic: any, topicIndex: number) => (
                <div key={topicIndex} className="mb-6">
                  <h4 className="font-medium text-base mb-3 text-primary" data-testid={`text-topic-title-${topicIndex}`}>
                    {topic.title}
                  </h4>
                  
                  {topic.sections?.map((section: any, sectionIndex: number) => (
                    <div key={sectionIndex} className="ml-4 mb-4 p-4 bg-muted/30 rounded-md">
                      <h5 className="font-medium text-sm mb-2" data-testid={`text-section-title-${topicIndex}-${sectionIndex}`}>
                        {section.title}
                      </h5>
                      <p className="text-sm text-muted-foreground mb-2">{section.content}</p>
                      
                      {section.formulas?.length > 0 && (
                        <div className="mb-2">
                          <span className="text-xs font-medium text-muted-foreground">Formulas:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {section.formulas.map((formula: string, formulaIndex: number) => (
                              <Badge key={formulaIndex} variant="secondary" className="font-mono text-xs">
                                {formula}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ) : (
            <div className="border-t border-card-border">
              <SyntaxHighlighter
                language="json"
                style={isDarkMode ? oneDark : oneLight}
                customStyle={{
                  margin: 0,
                  borderRadius: 0,
                  fontSize: '14px',
                  fontFamily: 'JetBrains Mono, monospace'
                }}
                showLineNumbers
              >
                {jsonString}
              </SyntaxHighlighter>
            </div>
          )}
        </CardContent>
      )}
    </Card>
  );
}