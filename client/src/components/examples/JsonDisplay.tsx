import JsonDisplay from '../JsonDisplay';

export default function JsonDisplayExample() {
  //todo: remove mock functionality
  const mockData = {
    document_title: "Trigonometric Functions - Chapter 5",
    topics: [
      {
        title: "Basic Trigonometric Functions",
        sections: [
          {
            title: "Sine and Cosine",
            content: "The sine and cosine functions are fundamental trigonometric functions used to relate angles to side ratios in right triangles.",
            formulas: ["\\sin(x) = \\frac{opposite}{hypotenuse}", "\\cos(x) = \\frac{adjacent}{hypotenuse}"],
            examples: [
              { question: "Find sin(30°)", solution: "sin(30°) = 1/2" },
              { question: "Find cos(60°)", solution: "cos(60°) = 1/2" }
            ],
            images: ["data:image/base64,mock_graph_image"]
          },
          {
            title: "Tangent Function",
            content: "The tangent function represents the ratio of sine to cosine.",
            formulas: ["\\tan(x) = \\frac{\\sin(x)}{\\cos(x)}", "\\tan(x) = \\frac{opposite}{adjacent}"],
            examples: [
              { question: "Find tan(45°)", solution: "tan(45°) = 1" }
            ],
            images: []
          }
        ]
      }
    ]
  };

  return <JsonDisplay data={mockData} />;
}