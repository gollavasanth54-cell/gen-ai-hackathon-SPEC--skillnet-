
export type SupportedLanguage = 
  | 'python' 
  | 'javascript' 
  | 'typescript' 
  | 'java' 
  | 'cpp' 
  | 'csharp' 
  | 'go' 
  | 'rust' 
  | 'ruby' 
  | 'php'
  | 'swift';

export interface CodeReviewResult {
  issues: string[];
  optimizations: string[];
  optimized_code: string;
  quality_score: number;
  output_prediction: string;
}

export interface ReviewRequest {
  language: SupportedLanguage;
  code: string;
}
