import axios from 'axios';
import { config } from '../config.js';
import { FigmaDesign, FigmaComponent, FigmaScreen } from '../types/index.js';

export class FigmaIntegration {
  private apiUrl = 'https://api.figma.com/v1';
  private headers: Record<string, string>;

  constructor() {
    this.headers = {
      'X-Figma-Token': config.figma.accessToken,
    };
  }

  async getDesign(fileKey: string): Promise<FigmaDesign> {
    try {
      const response = await axios.get(`${this.apiUrl}/files/${fileKey}`, {
        headers: this.headers,
      });

      const data = response.data;

      return {
        fileKey,
        name: data.name,
        components: this.extractComponents(data.document),
        screens: this.extractScreens(data.document),
      };
    } catch (error) {
      throw new Error(`Failed to fetch Figma file ${fileKey}: ${error}`);
    }
  }

  async getDesignFromUrl(figmaUrl: string): Promise<FigmaDesign> {
    const fileKey = this.extractFileKey(figmaUrl);
    if (!fileKey) {
      throw new Error('Invalid Figma URL');
    }
    return this.getDesign(fileKey);
  }

  extractFileKey(figmaUrl: string): string | null {
    const match = figmaUrl.match(/figma\.com\/(file|proto|design)\/([^\/]+)/);
    return match ? match[2] : null;
  }

  private extractComponents(node: any): FigmaComponent[] {
    const components: FigmaComponent[] = [];

    const traverse = (node: any) => {
      if (node.type === 'COMPONENT' || node.type === 'COMPONENT_SET') {
        components.push({
          id: node.id,
          name: node.name,
          type: node.type,
          description: node.description,
        });
      }

      if (node.children) {
        for (const child of node.children) {
          traverse(child);
        }
      }
    };

    traverse(node);
    return components;
  }

  private extractScreens(node: any): FigmaScreen[] {
    const screens: FigmaScreen[] = [];

    const traverse = (node: any, depth: number = 0) => {
      // Consider FRAME or CANVAS as screens (top-level containers)
      if ((node.type === 'FRAME' || node.type === 'CANVAS') && depth <= 2) {
        screens.push({
          id: node.id,
          name: node.name,
          type: node.type,
          children: node.children || [],
        });
      }

      if (node.children) {
        for (const child of node.children) {
          traverse(child, depth + 1);
        }
      }
    };

    traverse(node);
    return screens;
  }

  async getComments(fileKey: string): Promise<any[]> {
    try {
      const response = await axios.get(`${this.apiUrl}/files/${fileKey}/comments`, {
        headers: this.headers,
      });

      return response.data.comments || [];
    } catch (error) {
      console.error(`Failed to fetch comments for ${fileKey}:`, error);
      return [];
    }
  }

  generateDesignSummary(design: FigmaDesign): string {
    let summary = `# Figma Design: ${design.name}\n\n`;

    summary += `## Screens (${design.screens.length})\n`;
    design.screens.forEach((screen, index) => {
      summary += `${index + 1}. ${screen.name} (${screen.type})\n`;
    });

    summary += `\n## Components (${design.components.length})\n`;
    design.components.forEach((component, index) => {
      summary += `${index + 1}. ${component.name}`;
      if (component.description) {
        summary += ` - ${component.description}`;
      }
      summary += '\n';
    });

    return summary;
  }
}
