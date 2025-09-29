import Tesseract from 'tesseract.js';
import * as pdfjsLib from 'pdfjs-dist';

// PDF.js worker configuration with fallbacks
const configurePDFWorker = () => {
  // Try multiple approaches to set the worker source
  const workerOptions = [
    // Approach 1: Use local build from pdfjs-dist
    () => {
      try {
        // This works if you have pdfjs-dist properly installed
        const pdfWorkerPath = require('pdfjs-dist/build/pdf.worker.entry');
        pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerPath;
        return true;
      } catch (error) {
        return false;
      }
    },
    
    // Approach 2: Use CDN with https
    () => {
      try {
        pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.js`;
        return true;
      } catch (error) {
        return false;
      }
    },
    
    // Approach 3: Use unpkg CDN as fallback
    () => {
      try {
        pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.js`;
        return true;
      } catch (error) {
        return false;
      }
    }
  ];

  // Try each approach until one works
  for (const approach of workerOptions) {
    if (approach()) {
      console.log('PDF.js worker configured successfully');
      return;
    }
  }

  // Final fallback: Use relative path (requires worker file in public directory)
  console.warn('Using relative path for PDF.js worker - ensure pdf.worker.js is in your public directory');
  pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.js';
};

// Configure PDF worker
configurePDFWorker();

export interface OCRProgress {
  status: string;
  progress: number;
  page?: number;
  totalPages?: number;
}

export interface ExtractedFormula {
  text: string;
  confidence: number;
  bbox: { x: number; y: number; width: number; height: number };
}

export interface OCRResult {
  text: string;
  confidence: number;
  formulas: ExtractedFormula[];
  blocks: {
    text: string;
    confidence: number;
    bbox: { x: number; y: number; width: number; height: number };
  }[];
  page?: number;
}

export interface StructuredDocument {
  document_title: string;
  topics: Array<{
    title: string;
    sections: Array<{
      title: string;
      content: string;
      formulas: string[];
      examples: any[];
      images: any[];
    }>;
  }>;
}

/**
 * Enhanced OCR Service with better PDF.js error handling
 */
export class OCRService {
  private worker: Tesseract.Worker | null = null;
  private isInitialized: boolean = false;
  private pdfjsInitialized: boolean = false;

  /**
   * Initialize PDF.js with proper error handling
   */
  private async initializePDFJS(): Promise<void> {
    if (this.pdfjsInitialized) {
      return;
    }

    try {
      // Test if PDF.js worker is working
      await pdfjsLib.getDocument({ data: new Uint8Array([0x25, 0x50, 0x44, 0x46]) }).promise;
    } catch (error) {
      // Expected to fail with empty PDF, but this tests worker initialization
      console.log('PDF.js worker test completed');
    }

    this.pdfjsInitialized = true;
  }

  /**
   * Initialize the Tesseract worker
   */
  async initialize(onProgress?: (progress: OCRProgress) => void): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    try {
      // Initialize PDF.js first
      await this.initializePDFJS();

      // Initialize Tesseract
      this.worker = await Tesseract.createWorker('eng', 1, {
        logger: (m: any) => {
          if (onProgress) {
            onProgress({
              status: m.status,
              progress: m.progress || 0,
            });
          }
        },
      });

      // Configure for better formula recognition
      await this.worker.setParameters({
        tessedit_pageseg_mode: Tesseract.PSM.SINGLE_BLOCK as any,
        tessedit_char_whitelist: '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ+-=()[]{}<>^_/*\\|&%$#@!~`,.;:?\'" ',
        preserve_interword_spaces: '1',
      });

      this.isInitialized = true;
    } catch (error) {
      throw new Error(`Failed to initialize OCR worker: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Preprocess image for better OCR results
   */
  private async preprocessImage(file: File | HTMLImageElement | string): Promise<string> {
    return new Promise((resolve, reject) => {
      // If it's already a data URL, return it
      if (typeof file === 'string' && file.startsWith('data:')) {
        resolve(file);
        return;
      }

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        reject(new Error('Failed to get canvas context'));
        return;
      }

      const processImage = (img: HTMLImageElement) => {
        // Set canvas size to image size
        canvas.width = img.width;
        canvas.height = img.height;

        // Draw original image
        ctx.drawImage(img, 0, 0);

        // Get image data for processing
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        // Apply image enhancements
        this.enhanceImage(data, canvas.width, canvas.height);

        ctx.putImageData(imageData, 0, 0);

        // Convert to data URL with higher quality
        resolve(canvas.toDataURL('image/jpeg', 0.9));
      };

      if (file instanceof HTMLImageElement) {
        processImage(file);
      } else if (typeof file === 'string') {
        const img = new Image();
        img.onload = () => processImage(img);
        img.onerror = () => reject(new Error('Failed to load image from URL'));
        img.src = file;
      } else {
        // File object
        const reader = new FileReader();
        reader.onload = (e) => {
          const img = new Image();
          img.onload = () => processImage(img);
          img.onerror = () => reject(new Error('Failed to load image'));
          img.src = e.target?.result as string;
        };
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(file);
      }
    });
  }

  /**
   * Apply image enhancement algorithms for better OCR
   */
  private enhanceImage(data: Uint8ClampedArray, width: number, height: number): void {
    // Convert to grayscale and enhance contrast
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      
      // Convert to grayscale using luminance formula
      const gray = 0.299 * r + 0.587 * g + 0.114 * b;
      
      // Enhance contrast
      const contrast = 1.8;
      const adjusted = ((gray - 128) * contrast) + 128;
      const final = Math.max(0, Math.min(255, adjusted));
      
      data[i] = final;     // Red
      data[i + 1] = final; // Green
      data[i + 2] = final; // Blue
      // Alpha channel remains unchanged
    }

    // Simple noise reduction (median filter could be added for better results)
    this.applyNoiseReduction(data, width, height);
  }

  /**
   * Apply basic noise reduction
   */
  private applyNoiseReduction(data: Uint8ClampedArray, width: number, height: number): void {
    // Simple noise reduction - in production, consider more advanced algorithms
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const idx = (y * width + x) * 4;
        const current = data[idx];
        
        // Check if this might be noise (very different from neighbors)
        const neighbors = [
          data[((y-1)*width + x)*4],     // top
          data[((y+1)*width + x)*4],     // bottom
          data[(y*width + (x-1))*4],     // left
          data[(y*width + (x+1))*4],     // right
        ];
        
        const avg = neighbors.reduce((sum, val) => sum + val, 0) / neighbors.length;
        
        // If pixel is significantly different from neighbors, smooth it
        if (Math.abs(current - avg) > 50) {
          data[idx] = data[idx + 1] = data[idx + 2] = avg;
        }
      }
    }
  }

  /**
   * Convert PDF page to image with error handling
   */
  private async pdfPageToImage(pdfPage: any, scale: number = 2): Promise<string> {
    try {
      const viewport = pdfPage.getViewport({ scale });
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      
      if (!context) {
        throw new Error('Failed to get canvas context for PDF rendering');
      }

      canvas.width = viewport.width;
      canvas.height = viewport.height;

      const renderContext = {
        canvasContext: context,
        viewport: viewport,
      };

      await pdfPage.render(renderContext).promise;
      return canvas.toDataURL('image/jpeg', 0.9);
    } catch (error) {
      throw new Error(`Failed to render PDF page: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Extract text from a PDF file with enhanced error handling
   */
  private async extractFromPDF(
    file: File, 
    onProgress?: (progress: OCRProgress) => void
  ): Promise<OCRResult[]> {
    // Check if PDF.js is available
    if (typeof pdfjsLib === 'undefined') {
      throw new Error('PDF.js library is not available. Please check your build configuration.');
    }

    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const totalPages = pdf.numPages;
      
      if (totalPages === 0) {
        throw new Error('PDF file appears to be empty or corrupted');
      }

      const results: OCRResult[] = [];

      for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
        onProgress?.({
          status: `Processing PDF page ${pageNum} of ${totalPages}`,
          progress: (pageNum - 1) / totalPages,
          page: pageNum,
          totalPages,
        });

        try {
          const page = await pdf.getPage(pageNum);
          const imageDataUrl = await this.pdfPageToImage(page, 2.0);
          const pageResult = await this.processImageData(imageDataUrl, onProgress);
          
          results.push({
            ...pageResult,
            page: pageNum,
          });

          onProgress?.({
            status: `Completed page ${pageNum} of ${totalPages}`,
            progress: pageNum / totalPages,
            page: pageNum,
            totalPages,
          });
        } catch (pageError) {
          console.error(`Error processing PDF page ${pageNum}:`, pageError);
          // Continue with next page instead of failing completely
          results.push({
            text: `[Error processing page ${pageNum}]`,
            confidence: 0,
            formulas: [],
            blocks: [],
            page: pageNum,
          });
        }
      }

      return results;
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('Invalid PDF')) {
          throw new Error('The selected file is not a valid PDF document');
        } else if (error.message.includes('password')) {
          throw new Error('PDF is password protected. Please provide an unencrypted PDF.');
        }
      }
      throw new Error(`PDF processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Process image data (internal method)
   */
  private async processImageData(
    imageData: string | File,
    onProgress?: (progress: OCRProgress) => void
  ): Promise<OCRResult> {
    if (!this.worker) {
      await this.initialize(onProgress);
    }

    if (!this.worker) {
      throw new Error('Failed to initialize OCR worker');
    }

    try {
      // For data URLs, use directly; for files, preprocess
      let imageToProcess: string;
      if (typeof imageData === 'string' && imageData.startsWith('data:')) {
        imageToProcess = imageData;
      } else {
        onProgress?.({ status: 'preprocessing image', progress: 0.1 });
        imageToProcess = await this.preprocessImage(imageData);
      }

      // Perform OCR
      onProgress?.({ status: 'recognizing text', progress: 0.3 });
      const result = await this.worker.recognize(imageToProcess);

      // Extract structured data
      const blocks = (result.data.blocks ?? []).map(block => ({
        text: block.text || '',
        confidence: block.confidence || 0,
        bbox: {
          x: block.bbox?.x0 ?? 0,
          y: block.bbox?.y0 ?? 0,
          width: (block.bbox?.x1 ?? 0) - (block.bbox?.x0 ?? 0),
          height: (block.bbox?.y1 ?? 0) - (block.bbox?.y0 ?? 0),
        },
      }));

      // Detect formulas
      onProgress?.({ status: 'detecting formulas', progress: 0.9 });
      const formulas = this.detectFormulas(result.data.text, blocks);

      return {
        text: result.data.text,
        confidence: result.data.confidence,
        formulas,
        blocks,
      };
    } catch (error) {
      throw new Error(`OCR processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Detect mathematical formulas in text using pattern matching
   */
  private detectFormulas(text: string, blocks: any[]): ExtractedFormula[] {
    const formulas: ExtractedFormula[] = [];
    
    // Enhanced math patterns
    const mathPatterns = [
      /[a-zA-Z]\s*=\s*[^a-z\s]+/gi,                    // Variable assignments: x = 5, y = a + b
      /\\[a-z]+\{[^}]*\}/gi,                           // LaTeX commands: \frac{a}{b}, \sqrt{x}
      /\b\d+\s*[+\-*/÷×^]\s*\d+/g,                     // Basic arithmetic: 5 + 3, 2^3
      /sin\(|cos\(|tan\(|log\(|ln\(|exp\(/gi,          // Math functions
      /[a-zA-Z]_?\d+/g,                                // Subscripts: x_1, a2
      /[a-zA-Z]\^?\d+/g,                               // Superscripts: x^2, y^3
      /√\s*\d+|\bsqrt\s*\([^)]*\)/gi,                  // Square roots
      /∫|∑|∏|∂|∆|∇|∞|±|≠|≈|≡|≤|≥/g,                   // Math symbols
      /[a-zA-Zα-ω]\s*[\+\-\*\/]\s*[a-zA-Zα-ω\d]/g,     // Algebraic expressions
      /\b\d*\.?\d+\s*[\/÷]\s*\d*\.?\d+/g,              // Fractions: 1/2, 3.14/2
      /[\(\[].*?[\)\]]/g,                              // Parenthetical expressions
    ];

    blocks.forEach((block, index) => {
      const blockText = block.text;
      
      mathPatterns.forEach(pattern => {
        const matches = blockText.match(pattern);
        if (matches) {
          matches.forEach((match: string) => {
            // Filter out false positives
            if (this.isValidFormula(match)) {
              formulas.push({
                text: match.trim(),
                confidence: Math.max(block.confidence || 0.7, 0.3),
                bbox: block.bbox,
              });
            }
          });
        }
      });
    });

    return formulas;
  }

  /**
   * Validate if a detected pattern is actually a mathematical formula
   */
  private isValidFormula(text: string): boolean {
    const falsePositives = [
      /^[.,;:!?']$/,
      /^\d+$/,
      /^[a-zA-Z]$/,
      /^(the|and|or|but|for|nor|so|yet|a|an|in|on|at|to|from|by)$/i,
    ];

    // Remove common false positives
    return !falsePositives.some(pattern => pattern.test(text.trim())) && 
           text.trim().length > 1;
  }

  /**
   * Perform OCR on an image file
   */
  async processImage(
    file: File,
    onProgress?: (progress: OCRProgress) => void
  ): Promise<OCRResult> {
    return this.processImageData(file, onProgress);
  }

  /**
   * Process a document (PDF or image) with fallback options
   */
  async processDocument(
    file: File,
    onProgress?: (progress: OCRProgress) => void
  ): Promise<OCRResult[]> {
    const fileType = file.type;

    if (fileType === 'application/pdf') {
      try {
        return await this.extractFromPDF(file, onProgress);
      } catch (pdfError) {
        // If PDF processing fails, provide helpful error message
        if (pdfError instanceof Error) {
          if (pdfError.message.includes('PDF.js')) {
            throw new Error(
              'PDF processing is currently unavailable. ' +
              'This may be due to network restrictions or missing dependencies. ' +
              'Please try converting your PDF to images (PNG/JPEG) and processing those instead.'
            );
          }
        }
        throw pdfError;
      }
    } else if (fileType.startsWith('image/')) {
      const result = await this.processImage(file, onProgress);
      return [result];
    } else {
      throw new Error(`Unsupported file type: ${fileType}. Supported types: PDF and images (JPEG, PNG, etc.)`);
    }
  }

  /**
   * Parse OCR results into structured document format
   */
  parseToStructuredDocument(ocrResults: OCRResult[]): StructuredDocument {
    if (ocrResults.length === 0) {
      return {
        document_title: 'Untitled Document',
        topics: [],
      };
    }

    // Combine all OCR results
    const fullText = ocrResults.map(r => r.text).join('\n\n');
    const allFormulas = ocrResults.flatMap(r => r.formulas);
    const allBlocks = ocrResults.flatMap(r => r.blocks);

    // Improved section detection
    const lines = fullText.split('\n').filter(line => line.trim());
    const sections: Array<{title: string; content: string[]; formulas: string[]}> = [];
    let currentSection: {title: string; content: string[]; formulas: string[]} | null = null;

    lines.forEach((line, index) => {
      const trimmedLine = line.trim();
      const wordCount = trimmedLine.split(/\s+/).length;
      const isLikelyHeader = this.isLikelyHeader(trimmedLine, wordCount, index === 0);
      
      if (isLikelyHeader) {
        if (currentSection) {
          sections.push(currentSection);
        }
        currentSection = {
          title: trimmedLine,
          content: [],
          formulas: [],
        };
      } else if (currentSection && trimmedLine.length > 0) {
        currentSection.content.push(trimmedLine);
      }
    });

    if (currentSection) {
      sections.push(currentSection);
    }

    // If no sections were detected, create one main section
    if (sections.length === 0 && lines.length > 0) {
      sections.push({
        title: 'Main Content',
        content: lines,
        formulas: [],
      });
    }

    // Distribute formulas to sections based on content analysis
    this.distributeFormulasToSections(sections, allFormulas, allBlocks);

    // Create structured document
    return {
      document_title: sections[0]?.title || 'Untitled Document',
      topics: [
        {
          title: 'Main Content',
          sections: sections.map(section => ({
            title: section.title,
            content: section.content.join(' '),
            formulas: section.formulas,
            examples: this.extractExamples(section.content),
            images: this.extractImages(section.content),
          })),
        },
      ],
    };
  }

  /**
   * Determine if a line is likely a section header
   */
  private isLikelyHeader(line: string, wordCount: number, isFirstLine: boolean): boolean {
    if (line.length === 0) return false;

    // First line is often the title
    if (isFirstLine && wordCount <= 10) return true;

    // Header patterns
    const headerPatterns = [
      /^[IVX]+\./,                                      // Roman numerals: I., II., etc.
      /^\d+\./,                                         // Numbered: 1., 2., etc.
      /^[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*$/,               // Title case with multiple words
      /^[A-Z\s]{2,}$/,                                  // All caps (likely header)
      /^(abstract|introduction|methodology|results|conclusion|references)$/i, // Common sections
    ];

    return (wordCount <= 8 && line.length < 100) || 
           headerPatterns.some(pattern => pattern.test(line));
  }

  /**
   * Distribute formulas to appropriate sections
   */
  private distributeFormulasToSections(
    sections: Array<{title: string; content: string[]; formulas: string[]}>,
    formulas: ExtractedFormula[],
    blocks: any[]
  ): void {
    formulas.forEach(formula => {
      // Simple distribution based on content proximity
      // In a real implementation, you might use more sophisticated NLP
      if (sections.length > 0) {
        // Add to first section for now - could be enhanced with spatial analysis
        sections[0].formulas.push(formula.text);
      }
    });
  }

  /**
   * Extract examples from section content
   */
  private extractExamples(content: string[]): any[] {
    const examples: any[] = [];
    const examplePatterns = [
      /example\s*\d*/i,
      /e\.g\./i,
      /for example/i,
      /consider.*case/i,
    ];

    content.forEach(text => {
      if (examplePatterns.some(pattern => pattern.test(text))) {
        examples.push({
          type: 'text',
          content: text,
        });
      }
    });

    return examples;
  }

  /**
   * Extract image references from section content
   */
  private extractImages(content: string[]): any[] {
    const images: any[] = [];
    const imagePatterns = [
      /figure\s*\d+/i,
      /fig\.\s*\d+/i,
      /image\s*\d+/i,
      /graph\s*\d+/i,
    ];

    content.forEach(text => {
      if (imagePatterns.some(pattern => pattern.test(text))) {
        images.push({
          type: 'reference',
          content: text,
        });
      }
    });

    return images;
  }

  /**
   * Get service status
   */
  getStatus(): { isInitialized: boolean } {
    return {
      isInitialized: this.isInitialized,
    };
  }

  /**
   * Clean up resources
   */
  async terminate(): Promise<void> {
    if (this.worker) {
      await this.worker.terminate();
      this.worker = null;
      this.isInitialized = false;
    }
  }
}

// Alternative PDF-less implementation for environments without PDF.js
export class SimpleOCRService {
  private worker: Tesseract.Worker | null = null;
  private isInitialized: boolean = false;

  async initialize(onProgress?: (progress: OCRProgress) => void): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    this.worker = await Tesseract.createWorker('eng', 1, {
      logger: (m: any) => {
        if (onProgress) {
          onProgress({
            status: m.status,
            progress: m.progress || 0,
          });
        }
      },
    });

    await this.worker.setParameters({
      tessedit_char_whitelist: '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ+-=()[]{}<>^_/*\\|&%$#@!~`,.;:?\'" ',
      preserve_interword_spaces: '1',
    });

    this.isInitialized = true;
  }

  async processImage(file: File, onProgress?: (progress: OCRProgress) => void): Promise<OCRResult> {
    if (!this.worker) {
      await this.initialize(onProgress);
    }

    const result = await this.worker!.recognize(file);
    
    const blocks = (result.data.blocks ?? []).map(block => ({
      text: block.text || '',
      confidence: block.confidence || 0,
      bbox: {
        x: block.bbox?.x0 ?? 0,
        y: block.bbox?.y0 ?? 0,
        width: (block.bbox?.x1 ?? 0) - (block.bbox?.x0 ?? 0),
        height: (block.bbox?.y1 ?? 0) - (block.bbox?.y0 ?? 0),
      },
    }));

    const formulas = this.detectFormulas(result.data.text, blocks);

    return {
      text: result.data.text,
      confidence: result.data.confidence,
      formulas,
      blocks,
    };
  }

  private detectFormulas(text: string, blocks: any[]): ExtractedFormula[] {
    // Simplified formula detection for SimpleOCRService
    const formulas: ExtractedFormula[] = [];
    const mathPatterns = [
      /[a-zA-Z]\s*=\s*[^a-z\s]+/gi,
      /\\[a-z]+\{[^}]*\}/gi,
      /\b\d+\s*[+\-*/÷×^]\s*\d+/g,
    ];

    blocks.forEach((block) => {
      mathPatterns.forEach(pattern => {
        const matches = block.text.match(pattern);
        if (matches) {
          matches.forEach((match: string) => {
            formulas.push({
              text: match.trim(),
              confidence: block.confidence || 0.7,
              bbox: block.bbox,
            });
          });
        }
      });
    });

    return formulas;
  }

  async terminate(): Promise<void> {
    if (this.worker) {
      await this.worker.terminate();
      this.worker = null;
    }
  }
}

// Singleton instances
let ocrServiceInstance: OCRService | null = null;
let simpleOCRServiceInstance: SimpleOCRService | null = null;

/**
 * Get the appropriate OCR service instance based on PDF.js availability
 */
export function getOCRService(): OCRService | SimpleOCRService {
  // Check if PDF.js is available
  if (typeof pdfjsLib !== 'undefined' && pdfjsLib.GlobalWorkerOptions.workerSrc) {
    if (!ocrServiceInstance) {
      ocrServiceInstance = new OCRService();
    }
    return ocrServiceInstance;
  } else {
    console.warn('PDF.js not available, using SimpleOCRService (images only)');
    if (!simpleOCRServiceInstance) {
      simpleOCRServiceInstance = new SimpleOCRService();
    }
    return simpleOCRServiceInstance;
  }
}

/**
 * Helper function to process a document with progress tracking
 */
export async function processDocumentWithOCR(
  file: File,
  onProgress?: (status: string, progress: number, page?: number, totalPages?: number) => void
): Promise<any> {
  const ocrService = getOCRService();

  try {
    // Initialize
    onProgress?.('Initializing OCR engine...', 0.1);
    await ocrService.initialize((progress) => {
      onProgress?.(progress.status, Math.min(0.2, progress.progress * 0.2), progress.page, progress.totalPages);
    });

    // Process document
    onProgress?.('Processing document...', 0.2);
    
    let results: OCRResult[];
    if (file.type === 'application/pdf' && ocrService instanceof SimpleOCRService) {
      throw new Error(
        'PDF processing requires PDF.js which is not available in the current environment. ' +
        'Please convert your PDF to images (PNG/JPEG) and try again.'
      );
    } else {
      results = await (ocrService as OCRService).processDocument(file, (progress) => {
        onProgress?.(progress.status, 0.2 + (progress.progress * 0.6), progress.page, progress.totalPages);
      });
    }

    // Parse to structured format
    onProgress?.('Parsing results...', 0.9);
    const structuredDoc = (ocrService as OCRService).parseToStructuredDocument(results);

    onProgress?.('Complete!', 1.0);
    return structuredDoc;
  } catch (error) {
    throw new Error(`Document processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Utility function to check if file type is supported
 */
export function isFileTypeSupported(file: File): boolean {
  const supportedTypes = [
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/bmp',
    'image/tiff',
    'image/webp',
  ];
  
  return supportedTypes.includes(file.type);
}

/**
 * Utility function to get file type description
 */
export function getFileTypeDescription(file: File): string {
  const typeMap: { [key: string]: string } = {
    'application/pdf': 'PDF Document',
    'image/jpeg': 'JPEG Image',
    'image/png': 'PNG Image',
    'image/gif': 'GIF Image',
    'image/bmp': 'BMP Image',
    'image/tiff': 'TIFF Image',
    'image/webp': 'WebP Image',
  };
  
  return typeMap[file.type] || 'Unknown File Type';
}

/**
 * Use this if PDF.js is completely problematic
 */
export function getImageOCRService(): SimpleOCRService {
  if (!simpleOCRServiceInstance) {
    simpleOCRServiceInstance = new SimpleOCRService();
  }
  return simpleOCRServiceInstance;
}