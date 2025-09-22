/**
 * 路由守卫和动态路由管理
 * 实现基于权限的路由控制和动态路由添加
 */

import { Router } from 'vue-router';
import type { RouteRecordRaw } from 'vue-router';
import { permissionManager, type UserPermission } from './permissionManager';

export interface DynamicRoute {
  path: string;
  name: string;
  component: () => Promise<any>;
  meta?: {
    title?: string;
    permissions?: string[];
    roles?: string[];
    hidden?: boolean;
    icon?: string;
  };
  children?: DynamicRoute[];
}

export class RouteGuard {
  private router: Router;
  private dynamicRoutes: Map<string, DynamicRoute> = new Map();
  private addedRoutes: Set<string> = new Set();

  constructor(router: Router) {
    this.router = router;
    this.setupGuards();
  }

  /**
   * 设置路由守卫
   */
  private setupGuards(): void {
    // 全局前置守卫
    this.router.beforeEach((to, from, next) => {
      // 检查是否需要登录
      if (to.meta.requiresAuth !== false && !permissionManager.isLoggedIn()) {
        next('/login');
        return;
      }

      // 检查路由权限
      if (!this.checkRoutePermission(to.path)) {
        next('/403'); // 无权限页面
        return;
      }

      // 设置页面标题
      if (to.meta.title) {
        document.title = `${to.meta.title} - 智慧教育云平台`;
      }

      next();
    });

    // 全局后置钩子
    this.router.afterEach((to) => {
      // 记录页面访问日志
      this.logPageAccess(to.path);
    });
  }

  /**
   * 检查路由权限
   */
  private checkRoutePermission(path: string): boolean {
    return permissionManager.canAccessRoute(path);
  }

  /**
   * 记录页面访问日志
   */
  private logPageAccess(path: string): void {
    const user = permissionManager.getCurrentUser();
    if (user) {
      console.log(`用户 ${user.name} 访问了页面: ${path}`);
      // 这里可以发送到后端记录访问日志
    }
  }

  /**
   * 添加动态路由
   */
  addDynamicRoute(route: DynamicRoute): void {
    this.dynamicRoutes.set(route.path, route);
    
    // 如果用户有权限访问，立即添加路由
    if (permissionManager.canAccessRoute(route.path)) {
      this.addRouteToRouter(route);
    }
  }

  /**
   * 添加路由到路由器
   */
  private addRouteToRouter(route: DynamicRoute): void {
    if (this.addedRoutes.has(route.path)) {
      return;
    }

    const routeRecord: RouteRecordRaw = {
      path: route.path,
      name: route.name,
      component: route.component,
      meta: {
        ...route.meta,
        dynamic: true
      }
    };

    this.router.addRoute(routeRecord);
    this.addedRoutes.add(route.path);

    // 递归添加子路由
    if (route.children) {
      route.children.forEach(child => {
        this.addRouteToRouter(child);
      });
    }
  }

  /**
   * 移除动态路由
   */
  removeDynamicRoute(path: string): void {
    this.dynamicRoutes.delete(path);
    
    // 从路由器中移除
    if (this.addedRoutes.has(path)) {
      this.router.removeRoute(path);
      this.addedRoutes.delete(path);
    }
  }

  /**
   * 根据用户权限更新动态路由
   */
  updateDynamicRoutes(): void {
    // 移除所有已添加的动态路由
    this.addedRoutes.forEach(path => {
      this.router.removeRoute(path);
    });
    this.addedRoutes.clear();

    // 重新添加有权限访问的路由
    this.dynamicRoutes.forEach(route => {
      if (permissionManager.canAccessRoute(route.path)) {
        this.addRouteToRouter(route);
      }
    });
  }

  /**
   * 获取用户可访问的路由菜单
   */
  getAccessibleMenuRoutes(): DynamicRoute[] {
    const accessibleRoutes: DynamicRoute[] = [];

    this.dynamicRoutes.forEach(route => {
      if (permissionManager.canAccessRoute(route.path) && !route.meta?.hidden) {
        accessibleRoutes.push(route);
      }
    });

    return accessibleRoutes.sort((a, b) => {
      const aOrder = a.meta?.order || 0;
      const bOrder = b.meta?.order || 0;
      return aOrder - bOrder;
    });
  }
}

/**
 * 权限指令
 * 用于在模板中控制元素的显示/隐藏
 */
export const permissionDirective = {
  mounted(el: HTMLElement, binding: any) {
    const { value } = binding;
    
    if (typeof value === 'string') {
      // 单个权限
      if (!permissionManager.hasPermission(value)) {
        el.style.display = 'none';
      }
    } else if (Array.isArray(value)) {
      // 多个权限（需要全部满足）
      if (!value.every((permission: string) => permissionManager.hasPermission(permission))) {
        el.style.display = 'none';
      }
    } else if (typeof value === 'object') {
      // 复杂权限配置
      const { permissions, roles, mode = 'all' } = value;
      
      let hasAccess = true;
      
      if (permissions) {
        if (mode === 'all') {
          hasAccess = hasAccess && permissions.every((p: string) => permissionManager.hasPermission(p));
        } else {
          hasAccess = hasAccess && permissions.some((p: string) => permissionManager.hasPermission(p));
        }
      }
      
      if (roles) {
        if (mode === 'all') {
          hasAccess = hasAccess && roles.every((r: string) => permissionManager.hasRole(r));
        } else {
          hasAccess = hasAccess && roles.some((r: string) => permissionManager.hasRole(r));
        }
      }
      
      if (!hasAccess) {
        el.style.display = 'none';
      }
    }
  },
  
  updated(el: HTMLElement, binding: any) {
    // 权限更新时重新检查
    el.style.display = '';
    permissionDirective.mounted(el, binding);
  }
};

/**
 * 角色指令
 * 用于在模板中控制元素的显示/隐藏（基于角色）
 */
export const roleDirective = {
  mounted(el: HTMLElement, binding: any) {
    const { value } = binding;
    
    if (typeof value === 'string') {
      // 单个角色
      if (!permissionManager.hasRole(value)) {
        el.style.display = 'none';
      }
    } else if (Array.isArray(value)) {
      // 多个角色（需要任一满足）
      if (!value.some((role: string) => permissionManager.hasRole(role))) {
        el.style.display = 'none';
      }
    }
  },
  
  updated(el: HTMLElement, binding: any) {
    // 角色更新时重新检查
    el.style.display = '';
    roleDirective.mounted(el, binding);
  }
};

export default RouteGuard;
