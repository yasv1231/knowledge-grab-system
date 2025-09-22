/**
 * 封装的FetchAPI
 * 实现请求拦截、响应拦截、错误重发机制、SSE流式传输等功能
 */

export interface RequestConfig {
  url: string;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  headers?: Record<string, string>;
  body?: any;
  timeout?: number;
  retryCount?: number;
  retryDelay?: number;
  onProgress?: (progress: number) => void;
  signal?: AbortSignal;
}

export interface ResponseConfig {
  data: any;
  status: number;
  statusText: string;
  headers: Headers;
  config: RequestConfig;
}

export interface Interceptor {
  request?: (config: RequestConfig) => RequestConfig | Promise<RequestConfig>;
  response?: (response: ResponseConfig) => ResponseConfig | Promise<ResponseConfig>;
  error?: (error: Error) => Error | Promise<Error>;
}

export interface SSEConfig {
  url: string;
  headers?: Record<string, string>;
  onMessage?: (data: any) => void;
  onError?: (error: Error) => void;
  onOpen?: () => void;
  onClose?: () => void;
}

export class FetchAPI {
  private baseURL: string;
  private defaultHeaders: Record<string, string>;
  private timeout: number;
  private retryCount: number;
  private retryDelay: number;
  private interceptors: {
    request: Interceptor[];
    response: Interceptor[];
  };

  constructor(options: {
    baseURL?: string;
    timeout?: number;
    retryCount?: number;
    retryDelay?: number;
    defaultHeaders?: Record<string, string>;
  } = {}) {
    this.baseURL = options.baseURL || '';
    this.timeout = options.timeout || 30000;
    this.retryCount = options.retryCount || 3;
    this.retryDelay = options.retryDelay || 1000;
    this.defaultHeaders = {
      'Content-Type': 'application/json',
      ...options.defaultHeaders
    };
    
    this.interceptors = {
      request: [],
      response: []
    };
  }

  /**
   * 添加请求拦截器
   */
  addRequestInterceptor(interceptor: Interceptor): void {
    this.interceptors.request.push(interceptor);
  }

  /**
   * 添加响应拦截器
   */
  addResponseInterceptor(interceptor: Interceptor): void {
    this.interceptors.response.push(interceptor);
  }

  /**
   * 移除请求拦截器
   */
  removeRequestInterceptor(interceptor: Interceptor): void {
    const index = this.interceptors.request.indexOf(interceptor);
    if (index > -1) {
      this.interceptors.request.splice(index, 1);
    }
  }

  /**
   * 移除响应拦截器
   */
  removeResponseInterceptor(interceptor: Interceptor): void {
    const index = this.interceptors.response.indexOf(interceptor);
    if (index > -1) {
      this.interceptors.response.splice(index, 1);
    }
  }

  /**
   * 执行请求拦截器
   */
  private async executeRequestInterceptors(config: RequestConfig): Promise<RequestConfig> {
    let processedConfig = { ...config };
    
    for (const interceptor of this.interceptors.request) {
      if (interceptor.request) {
        processedConfig = await interceptor.request(processedConfig);
      }
    }
    
    return processedConfig;
  }

  /**
   * 执行响应拦截器
   */
  private async executeResponseInterceptors(response: ResponseConfig): Promise<ResponseConfig> {
    let processedResponse = { ...response };
    
    for (const interceptor of this.interceptors.response) {
      if (interceptor.response) {
        processedResponse = await interceptor.response(processedResponse);
      }
    }
    
    return processedResponse;
  }

  /**
   * 执行错误拦截器
   */
  private async executeErrorInterceptors(error: Error): Promise<Error> {
    let processedError = error;
    
    for (const interceptor of this.interceptors.response) {
      if (interceptor.error) {
        processedError = await interceptor.error(processedError);
      }
    }
    
    return processedError;
  }

  /**
   * 创建超时控制器
   */
  private createTimeoutController(timeout: number): AbortController {
    const controller = new AbortController();
    
    setTimeout(() => {
      controller.abort();
    }, timeout);
    
    return controller;
  }

  /**
   * 延迟函数
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * 执行HTTP请求
   */
  private async executeRequest(config: RequestConfig): Promise<ResponseConfig> {
    const url = this.baseURL + config.url;
    const method = config.method || 'GET';
    const headers = { ...this.defaultHeaders, ...config.headers };
    
    // 处理请求体
    let body: string | FormData | undefined;
    if (config.body) {
      if (config.body instanceof FormData) {
        body = config.body;
        // 删除Content-Type让浏览器自动设置
        delete headers['Content-Type'];
      } else if (typeof config.body === 'object') {
        body = JSON.stringify(config.body);
      } else {
        body = config.body;
      }
    }

    // 创建超时控制器
    const timeoutController = this.createTimeoutController(config.timeout || this.timeout);
    const signal = config.signal || timeoutController.signal;

    // 执行请求
    const response = await fetch(url, {
      method,
      headers,
      body,
      signal
    });

    // 解析响应数据
    let data: any;
    const contentType = response.headers.get('content-type');
    
    if (contentType?.includes('application/json')) {
      data = await response.json();
    } else if (contentType?.includes('text/')) {
      data = await response.text();
    } else {
      data = await response.blob();
    }

    const responseConfig: ResponseConfig = {
      data,
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
      config
    };

    return responseConfig;
  }

  /**
   * 带重试机制的请求
   */
  private async requestWithRetry(config: RequestConfig): Promise<ResponseConfig> {
    let lastError: Error;
    const retryCount = config.retryCount ?? this.retryCount;
    const retryDelay = config.retryDelay ?? this.retryDelay;

    for (let attempt = 0; attempt <= retryCount; attempt++) {
      try {
        const processedConfig = await this.executeRequestInterceptors(config);
        const response = await this.executeRequest(processedConfig);
        
        // 检查响应状态
        if (!response.status.toString().startsWith('2')) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        return await this.executeResponseInterceptors(response);
      } catch (error) {
        lastError = error as Error;
        
        // 如果是最后一次尝试，抛出错误
        if (attempt === retryCount) {
          break;
        }
        
        // 等待后重试
        await this.delay(retryDelay * Math.pow(2, attempt));
      }
    }

    // 执行错误拦截器
    const processedError = await this.executeErrorInterceptors(lastError!);
    throw processedError;
  }

  /**
   * GET请求
   */
  async get(url: string, config: Partial<RequestConfig> = {}): Promise<ResponseConfig> {
    return this.requestWithRetry({
      url,
      method: 'GET',
      ...config
    });
  }

  /**
   * POST请求
   */
  async post(url: string, data?: any, config: Partial<RequestConfig> = {}): Promise<ResponseConfig> {
    return this.requestWithRetry({
      url,
      method: 'POST',
      body: data,
      ...config
    });
  }

  /**
   * PUT请求
   */
  async put(url: string, data?: any, config: Partial<RequestConfig> = {}): Promise<ResponseConfig> {
    return this.requestWithRetry({
      url,
      method: 'PUT',
      body: data,
      ...config
    });
  }

  /**
   * DELETE请求
   */
  async delete(url: string, config: Partial<RequestConfig> = {}): Promise<ResponseConfig> {
    return this.requestWithRetry({
      url,
      method: 'DELETE',
      ...config
    });
  }

  /**
   * PATCH请求
   */
  async patch(url: string, data?: any, config: Partial<RequestConfig> = {}): Promise<ResponseConfig> {
    return this.requestWithRetry({
      url,
      method: 'PATCH',
      body: data,
      ...config
    });
  }

  /**
   * 文件上传（带进度）
   */
  async uploadFile(
    url: string, 
    file: File, 
    config: Partial<RequestConfig> = {}
  ): Promise<ResponseConfig> {
    const formData = new FormData();
    formData.append('file', file);

    return this.requestWithRetry({
      url,
      method: 'POST',
      body: formData,
      ...config
    });
  }

  /**
   * SSE流式传输
   */
  createSSE(config: SSEConfig): EventSource {
    const url = this.baseURL + config.url;
    const headers = { ...this.defaultHeaders, ...config.headers };
    
    // 创建EventSource
    const eventSource = new EventSource(url);
    
    eventSource.onopen = () => {
      config.onOpen?.();
    };
    
    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        config.onMessage?.(data);
      } catch (error) {
        // 如果不是JSON格式，直接传递原始数据
        config.onMessage?.(event.data);
      }
    };
    
    eventSource.onerror = (error) => {
      config.onError?.(new Error('SSE连接错误'));
    };
    
    return eventSource;
  }

  /**
   * 取消所有请求
   */
  cancelAllRequests(): void {
    // 这里可以实现全局的请求取消逻辑
    // 需要维护一个请求控制器列表
  }
}

/**
 * 创建默认的FetchAPI实例
 */
export const api = new FetchAPI({
  baseURL: '/api',
  timeout: 30000,
  retryCount: 3,
  retryDelay: 1000
});

// 添加默认的请求拦截器
api.addRequestInterceptor({
  request: (config) => {
    // 自动添加认证token
    const token = localStorage.getItem('token');
    if (token) {
      config.headers = {
        ...config.headers,
        'Authorization': `Bearer ${token}`
      };
    }
    
    // 添加请求时间戳
    config.headers = {
      ...config.headers,
      'X-Request-Time': Date.now().toString()
    };
    
    return config;
  }
});

// 添加默认的响应拦截器
api.addResponseInterceptor({
  response: (response) => {
    // 处理通用响应格式
    if (response.data && typeof response.data === 'object') {
      if (response.data.code !== undefined) {
        if (response.data.code !== 0) {
          throw new Error(response.data.message || '请求失败');
        }
        response.data = response.data.data;
      }
    }
    
    return response;
  },
  
  error: (error) => {
    // 处理认证错误
    if (error.message.includes('401')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // 跳转到登录页
      window.location.href = '/login';
    }
    
    return error;
  }
});

export default FetchAPI;
