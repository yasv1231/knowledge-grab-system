/**
 * Promise队列管理器
 * 实现基于Promise队列的请求并发管理优化方案
 */

export interface QueueOptions {
  maxConcurrent?: number;
  retryCount?: number;
  retryDelay?: number;
  timeout?: number;
}

export interface QueueItem<T = any> {
  id: string;
  promise: () => Promise<T>;
  priority?: number;
  retryCount?: number;
  timeout?: number;
  resolve: (value: T) => void;
  reject: (error: Error) => void;
}

export class PromiseQueue {
  private queue: QueueItem[] = [];
  private running: Set<string> = new Set();
  private maxConcurrent: number;
  private retryCount: number;
  private retryDelay: number;
  private timeout: number;

  constructor(options: QueueOptions = {}) {
    this.maxConcurrent = options.maxConcurrent || 5;
    this.retryCount = options.retryCount || 3;
    this.retryDelay = options.retryDelay || 1000;
    this.timeout = options.timeout || 30000;
  }

  /**
   * 添加任务到队列
   */
  async add<T>(
    id: string,
    promise: () => Promise<T>,
    options: { priority?: number; timeout?: number } = {}
  ): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const queueItem: QueueItem<T> = {
        id,
        promise,
        priority: options.priority || 0,
        retryCount: 0,
        timeout: options.timeout || this.timeout,
        resolve,
        reject
      };

      // 按优先级插入队列
      this.insertByPriority(queueItem);
      
      // 尝试执行
      this.processQueue();
    });
  }

  /**
   * 按优先级插入队列
   */
  private insertByPriority(item: QueueItem): void {
    const index = this.queue.findIndex(
      existingItem => (existingItem.priority || 0) < (item.priority || 0)
    );
    
    if (index === -1) {
      this.queue.push(item);
    } else {
      this.queue.splice(index, 0, item);
    }
  }

  /**
   * 处理队列
   */
  private async processQueue(): Promise<void> {
    if (this.running.size >= this.maxConcurrent || this.queue.length === 0) {
      return;
    }

    const item = this.queue.shift();
    if (!item) return;

    this.running.add(item.id);
    
    try {
      await this.executeItem(item);
    } finally {
      this.running.delete(item.id);
      // 继续处理队列
      this.processQueue();
    }
  }

  /**
   * 执行队列项
   */
  private async executeItem<T>(item: QueueItem<T>): Promise<void> {
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => {
        reject(new Error(`任务超时: ${item.id}`));
      }, item.timeout || this.timeout);
    });

    try {
      const result = await Promise.race([
        item.promise(),
        timeoutPromise
      ]);
      
      item.resolve(result);
    } catch (error) {
      const retryCount = item.retryCount || 0;
      
      if (retryCount < this.retryCount) {
        // 重试
        item.retryCount = retryCount + 1;
        
        // 延迟后重新加入队列
        setTimeout(() => {
          this.insertByPriority(item);
          this.processQueue();
        }, this.retryDelay * Math.pow(2, retryCount)); // 指数退避
      } else {
        // 重试次数用完，失败
        item.reject(error as Error);
      }
    }
  }

  /**
   * 获取队列状态
   */
  getStatus() {
    return {
      queueLength: this.queue.length,
      runningCount: this.running.size,
      maxConcurrent: this.maxConcurrent,
      runningTasks: Array.from(this.running)
    };
  }

  /**
   * 清空队列
   */
  clear(): void {
    this.queue.forEach(item => {
      item.reject(new Error('队列已清空'));
    });
    this.queue = [];
  }

  /**
   * 暂停队列
   */
  pause(): void {
    this.maxConcurrent = 0;
  }

  /**
   * 恢复队列
   */
  resume(maxConcurrent?: number): void {
    this.maxConcurrent = maxConcurrent || 5;
    this.processQueue();
  }
}

/**
 * 权限管理类
 */
export interface UserPermission {
  id: string;
  name: string;
  permissions: string[];
  role: 'admin' | 'teacher' | 'student' | 'guest';
}

export interface RoutePermission {
  path: string;
  permissions: string[];
  roles: string[];
}

export class PermissionManager {
  private currentUser: UserPermission | null = null;
  private routePermissions: Map<string, RoutePermission> = new Map();
  private token: string | null = null;

  constructor() {
    this.loadToken();
  }

  /**
   * 设置当前用户
   */
  setUser(user: UserPermission, token: string): void {
    this.currentUser = user;
    this.token = token;
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('token', token);
  }

  /**
   * 获取当前用户
   */
  getCurrentUser(): UserPermission | null {
    if (!this.currentUser) {
      this.loadUser();
    }
    return this.currentUser;
  }

  /**
   * 获取token
   */
  getToken(): string | null {
    if (!this.token) {
      this.loadToken();
    }
    return this.token;
  }

  /**
   * 从本地存储加载用户信息
   */
  private loadUser(): void {
    try {
      const userStr = localStorage.getItem('user');
      if (userStr) {
        this.currentUser = JSON.parse(userStr);
      }
    } catch (error) {
      console.error('加载用户信息失败:', error);
    }
  }

  /**
   * 从本地存储加载token
   */
  private loadToken(): void {
    this.token = localStorage.getItem('token');
  }

  /**
   * 检查用户是否有指定权限
   */
  hasPermission(permission: string): boolean {
    if (!this.currentUser) return false;
    return this.currentUser.permissions.includes(permission) || 
           this.currentUser.permissions.includes('*');
  }

  /**
   * 检查用户是否有指定角色
   */
  hasRole(role: string): boolean {
    if (!this.currentUser) return false;
    return this.currentUser.role === role || this.currentUser.role === 'admin';
  }

  /**
   * 检查用户是否有任一指定权限
   */
  hasAnyPermission(permissions: string[]): boolean {
    return permissions.some(permission => this.hasPermission(permission));
  }

  /**
   * 检查用户是否有任一指定角色
   */
  hasAnyRole(roles: string[]): boolean {
    return roles.some(role => this.hasRole(role));
  }

  /**
   * 添加路由权限配置
   */
  addRoutePermission(routePermission: RoutePermission): void {
    this.routePermissions.set(routePermission.path, routePermission);
  }

  /**
   * 检查路由访问权限
   */
  canAccessRoute(path: string): boolean {
    const routePermission = this.routePermissions.get(path);
    if (!routePermission) return true; // 没有配置权限的路由默认允许访问

    // 检查角色权限
    if (routePermission.roles.length > 0) {
      if (!this.hasAnyRole(routePermission.roles)) {
        return false;
      }
    }

    // 检查功能权限
    if (routePermission.permissions.length > 0) {
      if (!this.hasAnyPermission(routePermission.permissions)) {
        return false;
      }
    }

    return true;
  }

  /**
   * 登出
   */
  logout(): void {
    this.currentUser = null;
    this.token = null;
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  }

  /**
   * 检查是否已登录
   */
  isLoggedIn(): boolean {
    return !!this.currentUser && !!this.token;
  }
}

// 创建全局实例
export const permissionManager = new PermissionManager();
export const promiseQueue = new PromiseQueue({
  maxConcurrent: 5,
  retryCount: 3,
  retryDelay: 1000,
  timeout: 30000
});

export default {
  PromiseQueue,
  PermissionManager,
  permissionManager,
  promiseQueue
};
