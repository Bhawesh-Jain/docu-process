import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import {
  Upload,
  FileText,
  Image as ImageIcon,
  CheckCircle,
  AlertCircle,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { processDocumentWithOCR } from "../services/OCRService";
import { usePipeline } from "../context/PipelineContext";

export default function DocumentUpload() {
  const { setExtractedData, setUploadedFile, setIsProcessing, setError } = usePipeline();
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressStatus, setProgressStatus] = useState("");
  const [uploadedFile, setLocalUploadedFile] = useState<File | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const resetUpload = () => {
    setLocalUploadedFile(null);
    setProcessing(false);
    setProgress(0);
    setProgressStatus("");
    setLocalError(null);
    setError(null);
  };

  const onDrop = useCallback((acceptedFiles: File[], rejectedFiles: any[]) => {
    // Handle rejected files
    if (rejectedFiles.length > 0) {
      const rejection = rejectedFiles[0];
      if (rejection.errors[0]?.code === 'file-too-large') {
        setLocalError('File is too large. Maximum size is 10MB.');
      } else if (rejection.errors[0]?.code === 'file-invalid-type') {
        setLocalError('Invalid file type. Please upload a PDF or image file.');
      } else {
        setLocalError('Failed to upload file. Please try again.');
      }
      return;
    }

    const file = acceptedFiles[0];
    if (file) {
      resetUpload();
      setLocalUploadedFile(file);
      setUploadedFile(file);
      processFile(file);
    }
  }, [setUploadedFile]);

  const processFile = async (file: File) => {
    setProcessing(true);
    setIsProcessing(true);
    setProgress(0);
    setLocalError(null);

    try {
      // Process with OCR
      const result = await processDocumentWithOCR(
        file,
        (status: string, progressValue: number) => {
          setProgressStatus(status);
          setProgress(Math.round(progressValue * 100));
        }
      );

      // Store in global state
      setExtractedData(result);
      setProgressStatus("Complete!");
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      setLocalError(errorMessage);
      setError(errorMessage);
    } finally {
      setProcessing(false);
      setIsProcessing(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "image/*": [".png", ".jpg", ".jpeg"],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
    disabled: processing,
  });

  const getFileIcon = (file: File) => {
    const Icon = file.type.includes("pdf") ? FileText : ImageIcon;
    return <Icon className="w-5 h-5 text-primary" />;
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      {localError && (
        <Alert variant="destructive" className="mb-4">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between">
            <span>{localError}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocalError(null)}
              className="h-auto p-1"
            >
              <X className="h-4 w-4" />
            </Button>
          </AlertDescription>
        </Alert>
      )}

      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
          ${processing ? 'pointer-events-none opacity-50' : ''}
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

        <Button variant="outline" disabled={processing} data-testid="button-browse">
          Browse Files
        </Button>
        
        <p className="text-xs text-muted-foreground mt-3">
          Maximum file size: 10MB
        </p>
      </div>

      {uploadedFile && (
        <div className="mt-6 p-4 bg-card rounded-lg border border-card-border">
          <div className="flex items-center gap-3 mb-3">
            {getFileIcon(uploadedFile)}
            <span className="font-medium flex-1">{uploadedFile.name}</span>
            <Badge variant="outline">
              {(uploadedFile.size / 1024 / 1024).toFixed(1)} MB
            </Badge>
            {!processing && (
              <Button
                variant="ghost"
                size="sm"
                onClick={resetUpload}
                className="h-auto p-1"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>

          {processing ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  {progressStatus || "Processing document..."}
                </span>
                <span className="text-sm font-medium">{progress}%</span>
              </div>
              <Progress value={progress} className="w-full" />
              <p className="text-xs text-muted-foreground">
                This may take a minute depending on document size...
              </p>
            </div>
          ) : localError ? (
            <div className="flex items-center gap-2 text-red-600">
              <AlertCircle className="w-4 h-4" />
              <span className="text-sm font-medium">Processing failed</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-green-600">
              <CheckCircle className="w-4 h-4" />
              <span className="text-sm font-medium">Processing complete</span>
            </div>
          )}
        </div>
      )}

      <div className="mt-6 p-4 bg-muted/30 rounded-lg">
        <h4 className="font-medium text-sm mb-2">📝 Tips for best results:</h4>
        <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
          <li>Use high-resolution images (at least 300 DPI)</li>
          <li>Ensure text is clear and well-lit</li>
          <li>Avoid skewed or rotated documents</li>
          <li>Mathematical formulas should be clearly written</li>
        </ul>
      </div>
    </div>
  );
}