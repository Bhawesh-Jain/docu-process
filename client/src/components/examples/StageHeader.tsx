import StageHeader from '../StageHeader';

export default function StageHeaderExample() {
  const stages = [
    { number: 1, title: "Extraction", description: "Upload & extract content" },
    { number: 2, title: "Analysis", description: "Process with LLM" },
    { number: 3, title: "Conversion", description: "Generate slides" }
  ];

  return <StageHeader currentStage={1} stages={stages} />;
}