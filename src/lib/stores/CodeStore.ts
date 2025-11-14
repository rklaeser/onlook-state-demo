import { makeAutoObservable } from 'mobx';
import { parseCode, transformAst, generateCode, extractComponentName } from '../ast';
import { injectOids, oidTracker } from '../oid';
import type { TransformRequest } from '../ast';
import type { ElementMetadata } from '../oid';

export interface FileContent {
  path: string;
  code: string;
  originalCode: string; // For comparison/reset
}

/**
 * Code file system management
 * Handles file content, AST transformations, and OID tracking
 */
export class CodeStore {
  files: Map<string, FileContent> = new Map();
  private initialized = false;

  constructor() {
    makeAutoObservable(this);
  }

  /**
   * Initialize the code store with demo component files
   */
  async initialize(
    fileContents: Array<{ path: string; code: string }>,
    writeToFiles = false
  ): Promise<void> {
    // Clear existing data
    this.files.clear();
    oidTracker.clear();

    // Process each file
    for (const { path, code } of fileContents) {
      await this.processFile(path, code, writeToFiles);
    }

    this.initialized = true;
  }

  /**
   * Process a file: inject OIDs and build metadata index
   */
  private async processFile(path: string, code: string, writeToFile = false): Promise<void> {
    try {
      // Parse code to AST
      const ast = parseCode(code);

      // Extract component name
      const componentName = extractComponentName(ast) || 'Unknown';

      // Inject OIDs and get mapping
      const oidMap = injectOids(ast, componentName);

      // Generate code with OIDs
      const codeWithOids = generateCode(ast);

      // Store file content
      this.files.set(path, {
        path,
        code: codeWithOids,
        originalCode: code,
      });

      // Optionally write to actual file
      if (writeToFile && typeof window === 'undefined') {
        // Only write server-side during initialization
        const fs = await import('fs/promises');
        const fullPath = process.cwd() + '/' + path;
        await fs.writeFile(fullPath, codeWithOids, 'utf-8');
      }

      // Build metadata index
      const lines = codeWithOids.split('\n');
      for (const [oid, meta] of Object.entries(oidMap)) {
        const codeSnippet = lines.slice(meta.startLine - 1, meta.endLine).join('\n');

        const metadata: ElementMetadata = {
          oid,
          filePath: path,
          componentName: meta.componentName,
          startLine: meta.startLine,
          endLine: meta.endLine,
          code: codeSnippet,
        };

        oidTracker.add(metadata);
      }
    } catch (error) {
      console.error(`Failed to process file ${path}:`, error);
      // Store original code as fallback
      this.files.set(path, {
        path,
        code,
        originalCode: code,
      });
    }
  }

  /**
   * Apply transformation requests to files
   */
  async applyTransforms(requests: TransformRequest[]): Promise<void> {
    // Group requests by file
    const requestsByFile = new Map<string, TransformRequest[]>();

    for (const request of requests) {
      const metadata = oidTracker.get(request.oid);
      if (!metadata) {
        console.warn(`No metadata found for OID: ${request.oid}`);
        continue;
      }

      const fileRequests = requestsByFile.get(metadata.filePath) || [];
      fileRequests.push(request);
      requestsByFile.set(metadata.filePath, fileRequests);
    }

    // Apply transforms to each file
    for (const [filePath, fileRequests] of requestsByFile) {
      await this.transformFile(filePath, fileRequests);
    }
  }

  /**
   * Transform a specific file
   */
  private async transformFile(filePath: string, requests: TransformRequest[]): Promise<void> {
    const file = this.files.get(filePath);
    if (!file) {
      console.warn(`File not found: ${filePath}`);
      return;
    }

    try {
      // Parse current code
      const ast = parseCode(file.code);

      // Apply transformations
      transformAst(ast, requests);

      // Generate updated code
      const updatedCode = generateCode(ast);

      // Update file content - replace entire object to trigger MobX reactivity
      this.files.set(filePath, {
        ...file,
        code: updatedCode,
      });

      console.log(`Updated code for ${filePath}:`, updatedCode.substring(0, 200));
    } catch (error) {
      console.error(`Failed to transform file ${filePath}:`, error);
    }
  }

  /**
   * Get code for a specific file
   */
  getFileCode(path: string): string {
    return this.files.get(path)?.code ?? '';
  }

  /**
   * Get all file paths
   */
  getFilePaths(): string[] {
    return Array.from(this.files.keys());
  }

  /**
   * Reset a file to its original code
   */
  resetFile(path: string): void {
    const file = this.files.get(path);
    if (file) {
      file.code = file.originalCode;
    }
  }

  /**
   * Reset all files
   */
  resetAll(): void {
    for (const file of this.files.values()) {
      file.code = file.originalCode;
    }
  }

  /**
   * Get metadata for selected element
   */
  getMetadata(oid: string): ElementMetadata | undefined {
    return oidTracker.get(oid);
  }

  get isInitialized(): boolean {
    return this.initialized;
  }
}
