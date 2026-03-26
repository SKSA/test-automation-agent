export interface JiraTicket {
  key: string;
  summary: string;
  description: string;
  acceptanceCriteria: string[];
  status: string;
  assignee?: string;
  figmaUrl?: string;
}

export interface FigmaDesign {
  fileKey: string;
  name: string;
  components: FigmaComponent[];
  screens: FigmaScreen[];
}

export interface FigmaComponent {
  id: string;
  name: string;
  type: string;
  description?: string;
}

export interface FigmaScreen {
  id: string;
  name: string;
  type: string;
  children: any[];
}

export interface TestCase {
  id: string;
  title: string;
  description: string;
  steps: TestStep[];
  expectedResult: string;
  priority: 'High' | 'Medium' | 'Low';
  tags: string[];
  jiraTicketKey?: string;
}

export interface TestStep {
  action: string;
  data?: string;
  expected?: string;
}

export interface TestResult {
  testCaseId: string;
  status: 'passed' | 'failed' | 'skipped';
  duration: number;
  error?: string;
  screenshots?: string[];
  videoPath?: string;
  executedAt: Date;
}

export interface TestReport {
  summary: {
    total: number;
    passed: number;
    failed: number;
    skipped: number;
    duration: number;
  };
  results: TestResult[];
  generatedAt: Date;
}
