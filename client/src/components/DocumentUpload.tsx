import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import {
  Upload,
  FileText,
  Image,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

interface DocumentUploadProps {
  onFileProcessed: (result: any) => void;
}

export default function DocumentUpload({
  onFileProcessed,
}: DocumentUploadProps) {
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      setUploadedFile(file);
      processFile(file);
    }
  }, []);

  const processFile = async (file: File) => {
    setProcessing(true);
    setProgress(0);

    // Simulate processing with progress
    const intervals = [20, 40, 60, 80, 100];
    for (const target of intervals) {
      await new Promise((resolve) => setTimeout(resolve, 500));
      setProgress(target);
    }

    // //todo: remove mock functionality - replace with actual OCR processing
    const mockResult = {
      document_title: "Trigonometric Functions - Chapter 5",
      topics: [
        {
          title: "Basic Trigonometric Functions",
          sections: [
            {
              title: "Sine and Cosine",
              content:
                "The sine and cosine functions are fundamental trigonometric functions...",
              formulas: [
                "\\sin(x) = \\frac{opposite}{hypotenuse}",
                "\\cos(x) = \\frac{adjacent}{hypotenuse}",
              ],
              examples: [
                { question: "Find sin(30°)", solution: "sin(30°) = 1/2" },
              ],
              images: ["data:image/base64,mock_graph_image"],
            },
          ],
        },
      ],
    };

    setProcessing(false);
    onFileProcessed(mockResult);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "image/*": [".png", ".jpg", ".jpeg"],
    },
    maxFiles: 1,
  });

  const getFileIcon = (file: File) => {
    return file.type.includes("pdf") ? FileText : Image;
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
          ${
            isDragActive
              ? "border-primary bg-primary/5"
              : "border-border hover:border-primary/50 hover:bg-muted/20"
          }`}
        data-testid="dropzone-upload"
      >
        <input {...getInputProps()} />

        <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />

        <h3 className="text-lg font-medium mb-2">
          {isDragActive ? "Drop your document here" : "Upload Document"}
        </h3>

        <p className="text-muted-foreground mb-4">
          Drag and drop a PDF or image file, or click to browse
        </p>

        <div className="flex justify-center gap-2 mb-4">
          <Badge variant="secondary">PDF</Badge>
          <Badge variant="secondary">PNG</Badge>
          <Badge variant="secondary">JPG</Badge>
        </div>

        <Button variant="outline" data-testid="button-browse">
          Browse Files
        </Button>
      </div>

      {uploadedFile && (
        <div className="mt-6 p-4 bg-card rounded-lg border border-card-border">
          <div className="flex items-center gap-3 mb-3">
            {/* {getFileIcon(uploadedFile)({ className: "w-5 h-5 text-primary" })} */}
            <span className="font-medium">{uploadedFile.name}</span>
            <Badge variant="outline">
              {(uploadedFile.size / 1024 / 1024).toFixed(1)} MB
            </Badge>
          </div>

          {processing ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  Processing document...
                </span>
                <span className="text-sm font-medium">{progress}%</span>
              </div>
              <Progress value={progress} className="w-full" />
            </div>
          ) : (
            <div className="flex items-center gap-2 text-green-600">
              <CheckCircle className="w-4 h-4" />
              <span className="text-sm font-medium">Processing complete</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
