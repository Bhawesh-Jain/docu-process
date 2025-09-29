import AnalysisInput from '../AnalysisInput';

export default function AnalysisInputExample() {
  const handleAnalysisComplete = (result: any) => {
    console.log('Analysis complete:', result);
  };

  return <AnalysisInput onAnalysisComplete={handleAnalysisComplete} />;
}