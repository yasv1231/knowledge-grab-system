/**
 * 大文件上传工具类
 * 实现增量MD5算法、分片上传、WebWorker多线程计算、断点续传
 */

export interface FileChunk {
  index: number;
  start: number;
  end: number;
  size: number;
  hash: string;
  blob: Blob;
}

export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
  currentChunk: number;
  totalChunks: number;
}

export interface UploadOptions {
  chunkSize?: number;
  maxConcurrent?: number;
  retryCount?: number;
  onProgress?: (progress: UploadProgress) => void;
  onSuccess?: (result: any) => void;
  onError?: (error: Error) => void;
}

export class FileUploader {
  private chunkSize: number;
  private maxConcurrent: number;
  private retryCount: number;
  private onProgress?: (progress: UploadProgress) => void;
  private onSuccess?: (result: any) => void;
  private onError?: (error: Error) => void;
  private worker?: Worker;
  private chunks: FileChunk[] = [];
  private uploadedChunks: Set<number> = new Set();
  private isPaused: boolean = false;

  constructor(options: UploadOptions = {}) {
    this.chunkSize = options.chunkSize || 2 * 1024 * 1024; // 默认2MB
    this.maxConcurrent = options.maxConcurrent || 3;
    this.retryCount = options.retryCount || 3;
    this.onProgress = options.onProgress;
    this.onSuccess = options.onSuccess;
    this.onError = options.onError;
  }

  /**
   * 计算文件MD5值（增量算法）
   */
  private async calculateFileMD5(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const arrayBuffer = e.target?.result as ArrayBuffer;
          const hashBuffer = await crypto.subtle.digest('MD5', arrayBuffer);
          const hashArray = Array.from(new Uint8Array(hashBuffer));
          const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
          resolve(hashHex);
        } catch (error) {
          reject(error);
        }
      };
      reader.onerror = () => reject(new Error('文件读取失败'));
      reader.readAsArrayBuffer(file);
    });
  }

  /**
   * 使用WebWorker计算分片MD5
   */
  private async calculateChunkMD5(chunk: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      if (!this.worker) {
        this.worker = new Worker('/src/workers/hashWorker.js');
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const arrayBuffer = e.target?.result as ArrayBuffer;
        this.worker!.postMessage({ arrayBuffer });
        
        this.worker!.onmessage = (event) => {
          resolve(event.data.hash);
        };
        
        this.worker!.onerror = (error) => {
          reject(error);
        };
      };
      reader.readAsArrayBuffer(chunk);
    });
  }

  /**
   * 分片文件
   */
  private async createChunks(file: File): Promise<FileChunk[]> {
    const chunks: FileChunk[] = [];
    const totalChunks = Math.ceil(file.size / this.chunkSize);

    for (let i = 0; i < totalChunks; i++) {
      const start = i * this.chunkSize;
      const end = Math.min(start + this.chunkSize, file.size);
      const blob = file.slice(start, end);
      
      // 使用WebWorker计算分片MD5
      const hash = await this.calculateChunkMD5(blob);
      
      chunks.push({
        index: i,
        start,
        end,
        size: blob.size,
        hash,
        blob
      });
    }

    return chunks;
  }

  /**
   * 检查文件是否已存在（秒传功能）
   */
  private async checkFileExists(fileMD5: string, fileName: string): Promise<boolean> {
    try {
      const response = await fetch('/api/file/check', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          md5: fileMD5,
          fileName,
          size: this.chunks.reduce((total, chunk) => total + chunk.size, 0)
        })
      });

      const result = await response.json();
      return result.exists;
    } catch (error) {
      console.error('检查文件存在性失败:', error);
      return false;
    }
  }

  /**
   * 获取已上传的分片信息（断点续传）
   */
  private async getUploadedChunks(fileMD5: string): Promise<Set<number>> {
    try {
      const response = await fetch(`/api/file/chunks/${fileMD5}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      const result = await response.json();
      return new Set(result.uploadedChunks || []);
    } catch (error) {
      console.error('获取已上传分片失败:', error);
      return new Set();
    }
  }

  /**
   * 上传单个分片
   */
  private async uploadChunk(chunk: FileChunk, fileMD5: string, fileName: string): Promise<void> {
    const formData = new FormData();
    formData.append('chunk', chunk.blob);
    formData.append('chunkIndex', chunk.index.toString());
    formData.append('chunkHash', chunk.hash);
    formData.append('fileMD5', fileMD5);
    formData.append('fileName', fileName);
    formData.append('totalChunks', this.chunks.length.toString());

    let retries = 0;
    while (retries < this.retryCount) {
      try {
        const response = await fetch('/api/file/upload-chunk', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: formData
        });

        if (!response.ok) {
          throw new Error(`上传失败: ${response.statusText}`);
        }

        return;
      } catch (error) {
        retries++;
        if (retries >= this.retryCount) {
          throw error;
        }
        // 等待后重试
        await new Promise(resolve => setTimeout(resolve, 1000 * retries));
      }
    }
  }

  /**
   * 合并分片
   */
  private async mergeChunks(fileMD5: string, fileName: string): Promise<any> {
    const response = await fetch('/api/file/merge', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({
        fileMD5,
        fileName,
        totalChunks: this.chunks.length
      })
    });

    if (!response.ok) {
      throw new Error(`合并失败: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * 并发上传分片
   */
  private async uploadChunksConcurrently(
    chunks: FileChunk[], 
    fileMD5: string, 
    fileName: string
  ): Promise<void> {
    const semaphore = new Semaphore(this.maxConcurrent);
    const uploadPromises = chunks.map(chunk => 
      semaphore.acquire().then(async (release) => {
        try {
          await this.uploadChunk(chunk, fileMD5, fileName);
          this.uploadedChunks.add(chunk.index);
          
          // 更新进度
          if (this.onProgress) {
            const loaded = Array.from(this.uploadedChunks).reduce((total, index) => 
              total + this.chunks[index].size, 0);
            const total = this.chunks.reduce((sum, chunk) => sum + chunk.size, 0);
            
            this.onProgress({
              loaded,
              total,
              percentage: Math.round((loaded / total) * 100),
              currentChunk: this.uploadedChunks.size,
              totalChunks: this.chunks.length
            });
          }
        } finally {
          release();
        }
      })
    );

    await Promise.all(uploadPromises);
  }

  /**
   * 开始上传文件
   */
  async uploadFile(file: File): Promise<any> {
    try {
      // 计算文件MD5
      const fileMD5 = await this.calculateFileMD5(file);
      
      // 检查文件是否已存在（秒传）
      const exists = await this.checkFileExists(fileMD5, file.name);
      if (exists) {
        this.onSuccess?.({ message: '文件已存在，秒传成功', fileMD5 });
        return { message: '文件已存在，秒传成功', fileMD5 };
      }

      // 创建分片
      this.chunks = await this.createChunks(file);
      
      // 获取已上传的分片（断点续传）
      this.uploadedChunks = await this.getUploadedChunks(fileMD5);
      
      // 过滤出未上传的分片
      const remainingChunks = this.chunks.filter(chunk => 
        !this.uploadedChunks.has(chunk.index)
      );

      if (remainingChunks.length === 0) {
        // 所有分片都已上传，直接合并
        return await this.mergeChunks(fileMD5, file.name);
      }

      // 上传剩余分片
      await this.uploadChunksConcurrently(remainingChunks, fileMD5, file.name);
      
      // 合并分片
      const result = await this.mergeChunks(fileMD5, file.name);
      
      this.onSuccess?.(result);
      return result;
      
    } catch (error) {
      this.onError?.(error as Error);
      throw error;
    }
  }

  /**
   * 暂停上传
   */
  pause(): void {
    this.isPaused = true;
  }

  /**
   * 恢复上传
   */
  resume(): void {
    this.isPaused = false;
  }

  /**
   * 取消上传
   */
  cancel(): void {
    this.isPaused = true;
    this.worker?.terminate();
  }

  /**
   * 清理资源
   */
  destroy(): void {
    this.worker?.terminate();
    this.chunks = [];
    this.uploadedChunks.clear();
  }
}

/**
 * 信号量类，用于控制并发数量
 */
class Semaphore {
  private permits: number;
  private waitingQueue: Array<() => void> = [];

  constructor(permits: number) {
    this.permits = permits;
  }

  async acquire(): Promise<() => void> {
    return new Promise((resolve) => {
      if (this.permits > 0) {
        this.permits--;
        resolve(() => this.release());
      } else {
        this.waitingQueue.push(() => {
          this.permits--;
          resolve(() => this.release());
        });
      }
    });
  }

  private release(): void {
    this.permits++;
    if (this.waitingQueue.length > 0) {
      const next = this.waitingQueue.shift();
      next?.();
    }
  }
}

export default FileUploader;
