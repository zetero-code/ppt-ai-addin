// AI provider configuration and API types

export interface AIConfig {
  endpoint: string;
  apiKey: string;
  modelName: string;
}

export interface UserSettings {
  endpoint: string;
  apiKey: string;
  modelName: string;
  lastActiveTab?: string;
  notesDefaultStyle: 'brief' | 'detailed' | 'bullets' | 'story';
  optimizeDefaultMode: 'concise' | 'formal' | 'expand' | 'fixGrammar' | 'tone';
  slideStyle: 'professional' | 'creative' | 'minimal' | 'academic';
  defaultColorScheme: string;
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatCompletionResponse {
  content: string;
  usage?: { promptTokens: number; completionTokens: number };
}

export interface SlideOutline {
  title: string;
  bullets: string[];
  speakerNotes?: string;
}

export interface SlideData {
  index: number;
  slideId: string;
  title: string;
  content: string;
}

export interface ColorScheme {
  name: string;
  primary: string;     // accent1
  secondary: string;   // accent2
  accent: string;      // accent5
  dark: string;        // dk2
  light: string;       // lt2
  titleFont: string;
  bodyFont: string;
}
