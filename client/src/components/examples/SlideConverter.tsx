import SlideConverter from '../SlideConverter';

export default function SlideConverterExample() {
  //todo: remove mock functionality
  const mockAnalysisData = {
    enhanced_document: {
      document_title: "Trigonometric Functions - Comprehensive Study Guide",
      topics: [
        {
          title: "Basic Trigonometric Functions",
          sections: [
            {
              title: "Sine and Cosine Functions",
              formulas: ["\\sin(\\theta) = \\frac{opposite}{hypotenuse}"]
            }
          ]
        }
      ]
    }
  };

  return <SlideConverter analysisData={mockAnalysisData} />;
}