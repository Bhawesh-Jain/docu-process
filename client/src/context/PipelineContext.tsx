import { createContext, useContext, useState, ReactNode } from 'react';

// Types for our pipeline data
export interface ExtractedSection {
  title: string;
  content: string;
  formulas?: string[];
  examples?: {
    question: string;
    solution: string;
    explanation?: string;
  }[];
  images?: string[];
}

export interface ExtractedTopic {
  title: string;
  sections: ExtractedSection[];
}

export interface ExtractedData {
  document_title: string;
  topics: ExtractedTopic[];
}

export interface EnhancedSection {
  title: string;
  content: string;
  key_concepts?: string[];
  formulas?: string[];
  examples?: {
    question: string;
    solution: string;
    explanation: string;
  }[];
  images?: string[];
}

export interface EnhancedTopic {
  title: string;
  description: string;
  sections: EnhancedSection[];
}

export interface AnalysisData {
  enhanced_document: {
    document_title: string;
    summary: string;
    learning_objectives: string[];
    topics: EnhancedTopic[];
  };
}

export interface Slide {
  id: number;
  type: 'title' | 'content' | 'formula' | 'example';
  title: string;
  subtitle?: string;
  content?: string | string[];
  formulas?: string[];
  question?: string;
  solution?: string;
  explanation?: string;
  image?: string;
}

export interface PipelineState {
  // Stage 1
  extractedData: ExtractedData | null;
  uploadedFile: File | null;
  
  // Stage 2
  analysisData: AnalysisData | null;
  
  // Stage 3
  slides: Slide[];
  selectedFormat: 'html' | 'ppt';
  
  // UI State
  currentStage: number;
  isProcessing: boolean;
  error: string | null;
}

interface PipelineContextType {
  state: PipelineState;
  
  // Stage 1 actions
  setExtractedData: (data: ExtractedData) => void;
  setUploadedFile: (file: File) => void;
  
  // Stage 2 actions
  setAnalysisData: (data: AnalysisData) => void;
  
  // Stage 3 actions
  setSlides: (slides: Slide[]) => void;
  setSelectedFormat: (format: 'html' | 'ppt') => void;
  
  // Navigation actions
  setCurrentStage: (stage: number) => void;
  
  // UI actions
  setIsProcessing: (isProcessing: boolean) => void;
  setError: (error: string | null) => void;
  
  // Utility actions
  resetPipeline: () => void;
  canProceedToStage: (stage: number) => boolean;
}

const PipelineContext = createContext<PipelineContextType | undefined>(undefined);

const initialState: PipelineState = {
  extractedData: null,
  uploadedFile: null,
  analysisData: null,
  slides: [],
  selectedFormat: 'html',
  currentStage: 1,
  isProcessing: false,
  error: null,
};

export default function PipelineProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PipelineState>(initialState);

  const setExtractedData = (data: ExtractedData) => {
    setState(prev => ({ ...prev, extractedData: data, error: null }));
  };

  const setUploadedFile = (file: File) => {
    setState(prev => ({ ...prev, uploadedFile: file }));
  };

  const setAnalysisData = (data: AnalysisData) => {
    setState(prev => ({ ...prev, analysisData: data, error: null }));
  };

  const setSlides = (slides: Slide[]) => {
    setState(prev => ({ ...prev, slides, error: null }));
  };

  const setSelectedFormat = (format: 'html' | 'ppt') => {
    setState(prev => ({ ...prev, selectedFormat: format }));
  };

  const setCurrentStage = (stage: number) => {
    setState(prev => ({ ...prev, currentStage: stage }));
  };

  const setIsProcessing = (isProcessing: boolean) => {
    setState(prev => ({ ...prev, isProcessing }));
  };

  const setError = (error: string | null) => {
    setState(prev => ({ ...prev, error, isProcessing: false }));
  };

  const resetPipeline = () => {
    setState(initialState);
  };

  const canProceedToStage = (stage: number): boolean => {
    switch (stage) {
      case 2:
        return state.extractedData !== null;
      case 3:
        return state.analysisData !== null;
      default:
        return true;
    }
  };

  const value: PipelineContextType = {
    state,
    setExtractedData,
    setUploadedFile,
    setAnalysisData,
    setSlides,
    setSelectedFormat,
    setCurrentStage,
    setIsProcessing,
    setError,
    resetPipeline,
    canProceedToStage,
  };

  return (
    <PipelineContext.Provider value={value}>
      {children}
    </PipelineContext.Provider>
  );
}

export function usePipeline() {
  const context = useContext(PipelineContext);
  if (context === undefined) {
    throw new Error('usePipeline must be used within a PipelineProvider');
  }
  return context;
}