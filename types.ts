export enum AppStep {
  UPLOAD = 'UPLOAD',
  CONTEXT = 'CONTEXT',
  PREVIEW = 'PREVIEW'
}

export interface DocumentTemplate {
  name: string;
  content: string;
  type?: string; // Analyzed type (e.g., "Meeting Minutes", "Proposal")
}

export interface GenerationConfig {
  topic: string;
  tone: string;
  additionalNotes: string;
}

export interface GeneratedDocument {
  title: string;
  content: string; // Markdown content
}
