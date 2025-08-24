import { apiRequest } from "./queryClient";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user

// Interface for OpenAI API Key storage
export interface OpenAIConfig {
  apiKey: string | null;
}

// Get the OpenAI API key from localStorage
export const getOpenAIApiKey = (): string | null => {
  return localStorage.getItem('openai_api_key');
};

// Save the OpenAI API key to localStorage
export const saveOpenAIApiKey = (apiKey: string): void => {
  localStorage.setItem('openai_api_key', apiKey);
};

// Check if the OpenAI API key is set
export const hasOpenAIApiKey = (): boolean => {
  const apiKey = getOpenAIApiKey();
  return apiKey !== null && apiKey.trim() !== '';
};

// Clear the OpenAI API key
export const clearOpenAIApiKey = (): void => {
  localStorage.removeItem('openai_api_key');
};

// Get suggested tags from the job description
export const suggestTags = async (jobDescription: string): Promise<string[]> => {
  const apiKey = getOpenAIApiKey();
  
  if (!apiKey) {
    throw new Error('OpenAI API key is not set');
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are a helpful assistant that extracts relevant skills, industry, experience level, and other pertinent tags from job descriptions. Return a JSON object with a 'tags' property containing an array of strings."
          },
          {
            role: "user",
            content: `Extract relevant skills, industry, experience level, and other pertinent tags from this job description. Return as JSON with format: {"tags": ["tag1", "tag2", "tag3"]}. Job description: ${jobDescription}`
          }
        ],
        response_format: { type: "json_object" }
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`OpenAI API error: ${error.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content;
    
    if (!content) {
      throw new Error('No content in response');
    }

    const parsedContent = JSON.parse(content);
    console.log('Parsed OpenAI response:', parsedContent);
    
    // Handle different response formats
    if (Array.isArray(parsedContent.tags)) {
      return parsedContent.tags;
    } else if (Array.isArray(parsedContent)) {
      return parsedContent;
    } else {
      console.warn('Unexpected response format from OpenAI:', parsedContent);
      return [];
    }
    
  } catch (error) {
    console.error('Error suggesting tags:', error);
    throw error;
  }
};

// Generate a job summary from the job description
export const generateJobSummary = async (jobDescription: string): Promise<string> => {
  const apiKey = getOpenAIApiKey();
  
  if (!apiKey) {
    throw new Error('OpenAI API key is not set');
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are a helpful assistant that summarizes job descriptions into concise, easy-to-read summaries. Focus on key responsibilities, requirements, and company information."
          },
          {
            role: "user",
            content: `Please provide a concise summary of this job description (max 150 words): ${jobDescription}`
          }
        ]
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`OpenAI API error: ${error.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || 'Failed to generate summary';
    
  } catch (error) {
    console.error('Error generating job summary:', error);
    throw error;
  }
};

// Analyze CV suitability for a job
export interface SuitabilityResult {
  score: number;
  matches: string[];
  missingSkills: string[];
  suggestions: string[];
}

export const analyzeJobCvSuitability = async (jobDescription: string, cvContent: string): Promise<SuitabilityResult> => {
  const apiKey = getOpenAIApiKey();
  
  if (!apiKey) {
    throw new Error('OpenAI API key is not set');
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are an expert resume analyzer who compares CVs against job descriptions and provides detailed analysis. Return your analysis in JSON format with a suitability score from 0-100, matching keywords/skills, missing requirements, and specific suggestions for improvement."
          },
          {
            role: "user",
            content: `Analyze this CV against the job description. Return a JSON object with: { "score": number from 0-100, "matches": [matching skills/keywords], "missingSkills": [important requirements missing from CV], "suggestions": [specific actionable suggestions to improve the CV for this job] }\n\nJob Description: ${jobDescription}\n\nCV Content: ${cvContent}`
          }
        ],
        response_format: { type: "json_object" }
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`OpenAI API error: ${error.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content;
    
    if (!content) {
      throw new Error('No content in response');
    }

    const result = JSON.parse(content);
    return {
      score: result.score || 0,
      matches: result.matches || [],
      missingSkills: result.missingSkills || [],
      suggestions: result.suggestions || []
    };
    
  } catch (error) {
    console.error('Error analyzing CV suitability:', error);
    throw error;
  }
};

// Get CV feedback
export interface CvFeedback {
  clarity: string[];
  impact: string[];
  atsCompatibility: string[];
  improvements: string[];
  grammar: string[];
}

export const getCvFeedback = async (cvContent: string): Promise<CvFeedback> => {
  const apiKey = getOpenAIApiKey();
  
  if (!apiKey) {
    throw new Error('OpenAI API key is not set');
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are an expert CV reviewer. Provide constructive feedback on clarity, impact, ATS compatibility, potential improvements, and grammar issues. Return your feedback in JSON format."
          },
          {
            role: "user",
            content: `Review this CV and provide feedback in JSON format with these categories: { "clarity": [points about clarity], "impact": [points about impact and effectiveness], "atsCompatibility": [ATS-related suggestions], "improvements": [general improvements], "grammar": [grammar/typo issues] }\n\nCV Content: ${cvContent}`
          }
        ],
        response_format: { type: "json_object" }
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`OpenAI API error: ${error.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content;
    
    if (!content) {
      throw new Error('No content in response');
    }

    const feedback = JSON.parse(content);
    return {
      clarity: feedback.clarity || [],
      impact: feedback.impact || [],
      atsCompatibility: feedback.atsCompatibility || [],
      improvements: feedback.improvements || [],
      grammar: feedback.grammar || []
    };
    
  } catch (error) {
    console.error('Error getting CV feedback:', error);
    throw error;
  }
};

// Generate a cover letter
export interface CoverLetterInput {
  jobTitle: string;
  companyName: string;
  cvContent: string;
  keyStrengths: string;
  whyRole: string;
  whyCompany: string;
  specificAlignment?: string;
}

export const generateCoverLetter = async (input: CoverLetterInput): Promise<string> => {
  const apiKey = getOpenAIApiKey();
  
  if (!apiKey) {
    throw new Error('OpenAI API key is not set');
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are an expert cover letter writer who creates professional, compelling cover letters tailored to specific job applications."
          },
          {
            role: "user",
            content: `Generate a professional cover letter based on the following information:
            
            Job Title: ${input.jobTitle}
            Company: ${input.companyName}
            
            Key Strengths/Experiences: ${input.keyStrengths}
            
            Why interested in this role: ${input.whyRole}
            
            Why interested in this company: ${input.whyCompany}
            
            ${input.specificAlignment ? `Specific alignment with job: ${input.specificAlignment}` : ''}
            
            CV Content (for reference): ${input.cvContent}
            
            Create a concise, compelling cover letter that showcases the candidate's fit for this specific role and company. Include a proper greeting, introduction, 2-3 paragraphs highlighting relevant experience and fit, and a professional closing.`
          }
        ]
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`OpenAI API error: ${error.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || 'Failed to generate cover letter';
    
  } catch (error) {
    console.error('Error generating cover letter:', error);
    throw error;
  }
};

// Save AI content through the backend API
export const saveAIContent = async (jobId: number, type: string, content: string): Promise<void> => {
  const response = await apiRequest('POST', '/api/ai-content', {
    jobId,
    type,
    content
  });
  await response.json();
};

// Get AI content from the backend
export const getAIContent = async (jobId: number, type: string): Promise<string | null> => {
  try {
    console.log(`Requesting AI content: GET /api/ai-content/job/${jobId}/type/${type}`);
    const response = await apiRequest('GET', `/api/ai-content/job/${jobId}/type/${type}`);
    const data = await response.json();
    console.log('AI content response:', data);
    return data.content || null;
  } catch (error) {
    console.error(`Error fetching ${type} for job ${jobId}:`, error);
    // If it's a 404, that's normal (no content exists yet)
    if (error.message && error.message.includes('404')) {
      return null;
    }
    throw error;
  }
};

// Interview Question Generation
export interface InterviewQuestionSet {
  behavioral: InterviewQuestion[];
  technical: InterviewQuestion[];
  caseStudy: InterviewQuestion[];
}

export interface InterviewQuestion {
  question: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  expectedAnswer: string;
  keywords: string[];
}

export const generateInterviewQuestions = async (
  jobDescription: string, 
  jobTitle: string, 
  sessionType: string,
  difficulty: string = 'medium'
): Promise<InterviewQuestion[]> => {
  const apiKey = getOpenAIApiKey();
  
  if (!apiKey) {
    throw new Error('OpenAI API key is not set');
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are an expert interviewer who creates relevant interview questions. Generate ${sessionType} interview questions based on the job description and role. Return JSON format with an array of question objects.`
          },
          {
            role: "user",
            content: `Generate 5-8 ${sessionType} interview questions for a ${jobTitle} role with ${difficulty} difficulty level.

Job Description: ${jobDescription}

Return JSON format: {
  "questions": [
    {
      "question": "question text",
      "category": "${sessionType}",
      "difficulty": "${difficulty}",
      "expectedAnswer": "brief description of what a good answer should include",
      "keywords": ["key", "words", "to", "look", "for"]
    }
  ]
}`
          }
        ],
        response_format: { type: "json_object" }
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`OpenAI API error: ${error.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content;
    
    if (!content) {
      throw new Error('No content in response');
    }

    const result = JSON.parse(content);
    return result.questions || [];
    
  } catch (error) {
    console.error('Error generating interview questions:', error);
    throw error;
  }
};

// AI Answer Feedback
export interface AnswerFeedback {
  score: number; // 1-5 scale
  strengths: string[];
  improvements: string[];
  keywords: string[];
  overall: string;
}

export const analyzeAnswer = async (
  question: string,
  userAnswer: string,
  expectedAnswer: string,
  keywords: string[]
): Promise<AnswerFeedback> => {
  const apiKey = getOpenAIApiKey();
  
  if (!apiKey) {
    throw new Error('OpenAI API key is not set');
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are an expert interview coach who provides constructive feedback on interview answers. Evaluate answers based on relevance, structure, specific examples, and key points covered."
          },
          {
            role: "user",
            content: `Analyze this interview answer and provide feedback in JSON format:

Question: ${question}

User's Answer: ${userAnswer}

Expected Answer Guidelines: ${expectedAnswer}

Key Keywords to Look For: ${keywords.join(', ')}

Return JSON format: {
  "score": number (1-5 scale),
  "strengths": ["what they did well"],
  "improvements": ["areas for improvement"],
  "keywords": ["keywords they mentioned"],
  "overall": "brief overall assessment and advice"
}`
          }
        ],
        response_format: { type: "json_object" }
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`OpenAI API error: ${error.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content;
    
    if (!content) {
      throw new Error('No content in response');
    }

    const result = JSON.parse(content);
    return {
      score: result.score || 3,
      strengths: result.strengths || [],
      improvements: result.improvements || [],
      keywords: result.keywords || [],
      overall: result.overall || 'Good attempt, keep practicing!'
    };
    
  } catch (error) {
    console.error('Error analyzing answer:', error);
    throw error;
  }
};

// Speech to Text (using Web Speech API)
export const startSpeechRecognition = (
  onResult: (transcript: string, isFinal: boolean) => void,
  onError: (error: string) => void
): SpeechRecognition | null => {
  if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
    onError('Speech recognition not supported in this browser');
    return null;
  }

  const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  const recognition = new SpeechRecognition();

  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = 'en-US';

  recognition.onresult = (event: any) => {
    let finalTranscript = '';
    let interimTranscript = '';

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        finalTranscript += transcript;
      } else {
        interimTranscript += transcript;
      }
    }

    onResult(finalTranscript || interimTranscript, !!finalTranscript);
  };

  recognition.onerror = (event: any) => {
    onError(`Speech recognition error: ${event.error}`);
  };

  return recognition;
};
