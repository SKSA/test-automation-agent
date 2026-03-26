import fs from 'fs';
import path from 'path';

export interface CodeFile {
  path: string;
  relativePath: string;
  content: string;
  language: string;
  size: number;
}

export interface CodeAnalysis {
  files: CodeFile[];
  structure: string;
  summary: string;
  frameworks: string[];
  patterns: string[];
}

export class CodeAnalyzer {
  private excludePatterns = [
    'node_modules',
    'dist',
    'build',
    '.git',
    'coverage',
    '.next',
    'out',
    'public',
    'assets',
    'vendor',
    '__pycache__',
    '.pytest_cache',
    'venv',
    '.venv',
  ];

  private includeExtensions = [
    '.ts',
    '.tsx',
    '.js',
    '.jsx',
    '.vue',
    '.py',
    '.java',
    '.cs',
    '.rb',
    '.go',
    '.php',
    '.swift',
    '.kt',
  ];

  async analyzeCodebase(codePath: string, maxFiles: number = 50): Promise<CodeAnalysis> {
    if (!fs.existsSync(codePath)) {
      throw new Error(`Code path does not exist: ${codePath}`);
    }

    const stats = fs.statSync(codePath);

    if (stats.isFile()) {
      // Single file analysis
      return this.analyzeSingleFile(codePath);
    }

    // Directory analysis
    const files = await this.scanDirectory(codePath, maxFiles);
    const structure = this.generateStructure(files, codePath);
    const frameworks = this.detectFrameworks(files);
    const patterns = this.detectPatterns(files);
    const summary = this.generateSummary(files, frameworks, patterns);

    return {
      files,
      structure,
      summary,
      frameworks,
      patterns,
    };
  }

  private async analyzeSingleFile(filePath: string): Promise<CodeAnalysis> {
    const content = fs.readFileSync(filePath, 'utf-8');
    const language = this.getLanguageFromExtension(path.extname(filePath));

    const file: CodeFile = {
      path: filePath,
      relativePath: path.basename(filePath),
      content,
      language,
      size: content.length,
    };

    return {
      files: [file],
      structure: `Single file: ${path.basename(filePath)}`,
      summary: `Analyzing single ${language} file`,
      frameworks: this.detectFrameworksFromContent(content),
      patterns: this.detectPatternsFromContent(content),
    };
  }

  private async scanDirectory(
    dirPath: string,
    maxFiles: number,
    basePath: string = dirPath
  ): Promise<CodeFile[]> {
    const files: CodeFile[] = [];
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });

    for (const entry of entries) {
      if (files.length >= maxFiles) break;

      const fullPath = path.join(dirPath, entry.name);

      if (this.shouldExclude(entry.name)) {
        continue;
      }

      if (entry.isDirectory()) {
        const subFiles = await this.scanDirectory(fullPath, maxFiles - files.length, basePath);
        files.push(...subFiles);
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name);
        if (this.includeExtensions.includes(ext)) {
          try {
            const content = fs.readFileSync(fullPath, 'utf-8');
            const relativePath = path.relative(basePath, fullPath);

            files.push({
              path: fullPath,
              relativePath,
              content,
              language: this.getLanguageFromExtension(ext),
              size: content.length,
            });
          } catch (error) {
            console.warn(`Failed to read file ${fullPath}:`, error);
          }
        }
      }
    }

    return files;
  }

  private shouldExclude(name: string): boolean {
    return this.excludePatterns.some(pattern => name.includes(pattern));
  }

  private getLanguageFromExtension(ext: string): string {
    const mapping: Record<string, string> = {
      '.ts': 'TypeScript',
      '.tsx': 'TypeScript React',
      '.js': 'JavaScript',
      '.jsx': 'JavaScript React',
      '.vue': 'Vue',
      '.py': 'Python',
      '.java': 'Java',
      '.cs': 'C#',
      '.rb': 'Ruby',
      '.go': 'Go',
      '.php': 'PHP',
      '.swift': 'Swift',
      '.kt': 'Kotlin',
    };

    return mapping[ext] || 'Unknown';
  }

  private generateStructure(files: CodeFile[], basePath: string): string {
    const tree: Record<string, any> = {};

    files.forEach(file => {
      const parts = file.relativePath.split(path.sep);
      let current = tree;

      parts.forEach((part, index) => {
        if (index === parts.length - 1) {
          current[part] = null; // File
        } else {
          current[part] = current[part] || {}; // Directory
          current = current[part];
        }
      });
    });

    return this.formatTree(tree, '', 0);
  }

  private formatTree(tree: Record<string, any>, prefix: string, depth: number): string {
    if (depth > 5) return ''; // Limit depth

    let output = '';
    const entries = Object.entries(tree);

    entries.forEach(([name, value], index) => {
      const isLast = index === entries.length - 1;
      const connector = isLast ? '└── ' : '├── ';

      output += `${prefix}${connector}${name}\n`;

      if (value !== null) {
        const newPrefix = prefix + (isLast ? '    ' : '│   ');
        output += this.formatTree(value, newPrefix, depth + 1);
      }
    });

    return output;
  }

  private detectFrameworks(files: CodeFile[]): string[] {
    const frameworks = new Set<string>();

    files.forEach(file => {
      const content = file.content.toLowerCase();

      // Frontend frameworks
      if (content.includes('react') || content.includes('from "react"')) frameworks.add('React');
      if (content.includes('vue') || content.includes('from "vue"')) frameworks.add('Vue');
      if (content.includes('angular') || content.includes('@angular')) frameworks.add('Angular');
      if (content.includes('svelte')) frameworks.add('Svelte');

      // Backend frameworks
      if (content.includes('express') && content.includes('from "express"')) frameworks.add('Express');
      if (content.includes('fastapi') || content.includes('from fastapi')) frameworks.add('FastAPI');
      if (content.includes('django')) frameworks.add('Django');
      if (content.includes('flask')) frameworks.add('Flask');
      if (content.includes('spring') || content.includes('@springboot')) frameworks.add('Spring Boot');

      // Testing frameworks
      if (content.includes('@playwright/test')) frameworks.add('Playwright');
      if (content.includes('cypress')) frameworks.add('Cypress');
      if (content.includes('jest')) frameworks.add('Jest');
      if (content.includes('pytest')) frameworks.add('Pytest');
      if (content.includes('mocha')) frameworks.add('Mocha');

      // State management
      if (content.includes('redux')) frameworks.add('Redux');
      if (content.includes('zustand')) frameworks.add('Zustand');
      if (content.includes('pinia')) frameworks.add('Pinia');
    });

    return Array.from(frameworks);
  }

  private detectFrameworksFromContent(content: string): string[] {
    return this.detectFrameworks([{ content, path: '', relativePath: '', language: '', size: 0 }]);
  }

  private detectPatterns(files: CodeFile[]): string[] {
    const patterns = new Set<string>();

    files.forEach(file => {
      const content = file.content;

      // Component patterns
      if (/export (default )?(function|const) \w+/.test(content)) {
        patterns.add('Functional Components');
      }
      if (/class \w+ extends (Component|React\.Component)/.test(content)) {
        patterns.add('Class Components');
      }

      // Hooks
      if (/use[A-Z]\w+/.test(content)) {
        patterns.add('React Hooks');
      }

      // API patterns
      if (/fetch\(|axios\.|http\./i.test(content)) {
        patterns.add('REST API Calls');
      }
      if (/graphql|useQuery|useMutation/i.test(content)) {
        patterns.add('GraphQL');
      }

      // Form handling
      if (/onSubmit|handleSubmit|formik|react-hook-form/i.test(content)) {
        patterns.add('Form Handling');
      }

      // Routing
      if (/Router|Route|useNavigate|useRouter/i.test(content)) {
        patterns.add('Client-side Routing');
      }

      // State management
      if (/useState|useReducer|createStore|configureStore/i.test(content)) {
        patterns.add('State Management');
      }

      // Authentication
      if (/auth|login|logout|token|jwt/i.test(content)) {
        patterns.add('Authentication');
      }

      // Data attributes for testing
      if (/data-testid|data-test|aria-label/i.test(content)) {
        patterns.add('Test-friendly Selectors');
      }
    });

    return Array.from(patterns);
  }

  private detectPatternsFromContent(content: string): string[] {
    return this.detectPatterns([{ content, path: '', relativePath: '', language: '', size: 0 }]);
  }

  private generateSummary(files: CodeFile[], frameworks: string[], patterns: string[]): string {
    const languages = [...new Set(files.map(f => f.language))];
    const totalSize = files.reduce((sum, f) => sum + f.size, 0);
    const avgSize = Math.round(totalSize / files.length);

    let summary = `Codebase Analysis:\n`;
    summary += `- Total Files: ${files.length}\n`;
    summary += `- Languages: ${languages.join(', ')}\n`;
    summary += `- Average File Size: ${avgSize} bytes\n`;
    summary += `- Frameworks: ${frameworks.join(', ') || 'None detected'}\n`;
    summary += `- Patterns: ${patterns.join(', ') || 'None detected'}`;

    return summary;
  }

  generateCodeContext(analysis: CodeAnalysis, maxContentLength: number = 50000): string {
    let context = `# Code Implementation Analysis\n\n`;
    context += `## Summary\n${analysis.summary}\n\n`;

    if (analysis.frameworks.length > 0) {
      context += `## Detected Frameworks\n`;
      analysis.frameworks.forEach(fw => {
        context += `- ${fw}\n`;
      });
      context += '\n';
    }

    if (analysis.patterns.length > 0) {
      context += `## Code Patterns\n`;
      analysis.patterns.forEach(p => {
        context += `- ${p}\n`;
      });
      context += '\n';
    }

    context += `## File Structure\n\`\`\`\n${analysis.structure}\`\`\`\n\n`;

    // Add relevant code snippets
    context += `## Code Implementation\n\n`;

    let remainingLength = maxContentLength;

    // Prioritize smaller, more focused files
    const sortedFiles = [...analysis.files].sort((a, b) => a.size - b.size);

    for (const file of sortedFiles) {
      if (remainingLength <= 0) break;

      const fileContent = `### ${file.relativePath} (${file.language})\n\`\`\`${this.getCodeBlockLanguage(file.language)}\n${file.content}\n\`\`\`\n\n`;

      if (fileContent.length <= remainingLength) {
        context += fileContent;
        remainingLength -= fileContent.length;
      } else {
        // Include truncated version
        const truncated = file.content.substring(0, remainingLength - 200);
        context += `### ${file.relativePath} (${file.language}) [Truncated]\n\`\`\`${this.getCodeBlockLanguage(file.language)}\n${truncated}\n... [truncated]\n\`\`\`\n\n`;
        break;
      }
    }

    return context;
  }

  private getCodeBlockLanguage(language: string): string {
    const mapping: Record<string, string> = {
      'TypeScript': 'typescript',
      'TypeScript React': 'tsx',
      'JavaScript': 'javascript',
      'JavaScript React': 'jsx',
      'Python': 'python',
      'Java': 'java',
      'C#': 'csharp',
      'Ruby': 'ruby',
      'Go': 'go',
      'PHP': 'php',
      'Swift': 'swift',
      'Kotlin': 'kotlin',
      'Vue': 'vue',
    };

    return mapping[language] || '';
  }
}
