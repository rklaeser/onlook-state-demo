export interface ElementMetadata {
  oid: string;
  filePath: string;
  componentName: string;
  startLine: number;
  endLine: number;
  code: string;
}

/**
 * Global index mapping OID -> element metadata
 * In a real application, this would be persisted and rebuilt on file changes
 */
export class OidTracker {
  private index: Map<string, ElementMetadata> = new Map();

  /**
   * Add element metadata to the index
   */
  add(metadata: ElementMetadata): void {
    this.index.set(metadata.oid, metadata);
  }

  /**
   * Get metadata by OID
   */
  get(oid: string): ElementMetadata | undefined {
    return this.index.get(oid);
  }

  /**
   * Get all metadata for a specific file
   */
  getByFile(filePath: string): ElementMetadata[] {
    return Array.from(this.index.values()).filter(
      (meta) => meta.filePath === filePath
    );
  }

  /**
   * Clear all metadata
   */
  clear(): void {
    this.index.clear();
  }

  /**
   * Remove metadata for a specific file
   */
  clearFile(filePath: string): void {
    for (const [oid, meta] of this.index.entries()) {
      if (meta.filePath === filePath) {
        this.index.delete(oid);
      }
    }
  }

  /**
   * Get all OIDs
   */
  getAllOids(): string[] {
    return Array.from(this.index.keys());
  }

  /**
   * Check if OID exists
   */
  has(oid: string): boolean {
    return this.index.has(oid);
  }

  /**
   * Get total count
   */
  get size(): number {
    return this.index.size;
  }

  /**
   * Debug: Get all metadata as array
   */
  getAll(): ElementMetadata[] {
    return Array.from(this.index.values());
  }
}

// Global singleton instance
export const oidTracker = new OidTracker();
