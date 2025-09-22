<template>
  <div class="page-layout" :class="{ 'fullscreen': isFullscreen }">
    <!-- 页面头部 -->
    <div v-if="showHeader" class="page-header">
      <div class="header-content">
        <div class="header-left">
          <slot name="header-left">
            <!-- 面包屑导航 -->
            <el-breadcrumb v-if="breadcrumbs.length > 0" separator="/">
              <el-breadcrumb-item 
                v-for="(item, index) in breadcrumbs" 
                :key="index"
                :to="item.path"
              >
                {{ item.title }}
              </el-breadcrumb-item>
            </el-breadcrumb>
          </slot>
        </div>
        
        <div class="header-right">
          <slot name="header-right">
            <!-- 页面操作按钮 -->
            <div class="page-actions">
              <el-button 
                v-if="showRefresh" 
                :icon="Refresh" 
                circle 
                size="small"
                @click="handleRefresh"
              />
              <el-button 
                v-if="showFullscreen" 
                :icon="isFullscreen ? 'FullScreen' : 'Aim'" 
                circle 
                size="small"
                @click="toggleFullscreen"
              />
              <el-button 
                v-if="showSettings" 
                :icon="Setting" 
                circle 
                size="small"
                @click="handleSettings"
              />
            </div>
          </slot>
        </div>
      </div>
    </div>

    <!-- 页面内容区域 -->
    <div class="page-content" :class="{ 'with-header': showHeader, 'with-footer': showFooter }">
      <!-- 内容插槽 -->
      <div class="content-main">
        <slot>
          <!-- 默认内容 -->
        </slot>
      </div>
      
      <!-- 侧边栏 -->
      <div v-if="showSidebar" class="content-sidebar" :class="{ 'collapsed': sidebarCollapsed }">
        <slot name="sidebar">
          <!-- 侧边栏内容 -->
        </slot>
        
        <!-- 侧边栏折叠按钮 -->
        <div class="sidebar-toggle" @click="toggleSidebar">
          <el-icon>
            <component :is="sidebarCollapsed ? 'ArrowRight' : 'ArrowLeft'" />
          </el-icon>
        </div>
      </div>
    </div>

    <!-- 页面底部 -->
    <div v-if="showFooter" class="page-footer">
      <slot name="footer">
        <!-- 默认底部内容 -->
        <div class="footer-content">
          <div class="footer-left">
            <slot name="footer-left">
              <!-- 左侧底部内容 -->
            </slot>
          </div>
          <div class="footer-right">
            <slot name="footer-right">
              <!-- 右侧底部内容 -->
            </slot>
          </div>
        </div>
      </slot>
    </div>

    <!-- 加载遮罩 -->
    <div v-if="loading" class="page-loading">
      <el-loading 
        :text="loadingText"
        :spinner="loadingSpinner"
        background="rgba(0, 0, 0, 0.7)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, provide } from 'vue';
import { Refresh, Setting } from '@element-plus/icons-vue';

// 定义接口
export interface BreadcrumbItem {
  title: string;
  path?: string;
}

export interface PageLayoutProps {
  showHeader?: boolean;
  showFooter?: boolean;
  showSidebar?: boolean;
  showRefresh?: boolean;
  showFullscreen?: boolean;
  showSettings?: boolean;
  breadcrumbs?: BreadcrumbItem[];
  loading?: boolean;
  loadingText?: string;
  loadingSpinner?: string;
  sidebarCollapsed?: boolean;
  fullscreen?: boolean;
}

// Props
const props = withDefaults(defineProps<PageLayoutProps>(), {
  showHeader: true,
  showFooter: false,
  showSidebar: false,
  showRefresh: true,
  showFullscreen: true,
  showSettings: false,
  breadcrumbs: () => [],
  loading: false,
  loadingText: '加载中...',
  loadingSpinner: 'el-icon-loading',
  sidebarCollapsed: false,
  fullscreen: false
});

// Emits
const emit = defineEmits<{
  refresh: [];
  fullscreenChange: [isFullscreen: boolean];
  settings: [];
  sidebarToggle: [collapsed: boolean];
}>();

// 响应式数据
const isFullscreen = ref(props.fullscreen);
const sidebarCollapsed = ref(props.sidebarCollapsed);

// 方法
const handleRefresh = () => {
  emit('refresh');
};

const toggleFullscreen = () => {
  isFullscreen.value = !isFullscreen.value;
  emit('fullscreenChange', isFullscreen.value);
};

const handleSettings = () => {
  emit('settings');
};

const toggleSidebar = () => {
  sidebarCollapsed.value = !sidebarCollapsed.value;
  emit('sidebarToggle', sidebarCollapsed.value);
};

// 提供上下文给子组件
provide('pageLayout', {
  isFullscreen: computed(() => isFullscreen.value),
  sidebarCollapsed: computed(() => sidebarCollapsed.value),
  toggleFullscreen,
  toggleSidebar
});

// 暴露方法
defineExpose({
  toggleFullscreen,
  toggleSidebar,
  refresh: handleRefresh
});
</script>

<style scoped>
.page-layout {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: var(--bg-color);
  color: var(--text-color);
}

.page-layout.fullscreen {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 9999;
}

.page-header {
  background-color: var(--secondary-bg-color);
  border-bottom: 1px solid var(--border-color);
  padding: 16px 24px;
  flex-shrink: 0;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1200px;
  margin: 0 auto;
}

.header-left {
  flex: 1;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.page-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.page-content {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.page-content.with-header {
  height: calc(100vh - 80px);
}

.page-content.with-footer {
  height: calc(100vh - 120px);
}

.page-content.with-header.with-footer {
  height: calc(100vh - 160px);
}

.content-main {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
  background-color: var(--bg-color);
}

.content-sidebar {
  width: 280px;
  background-color: var(--secondary-bg-color);
  border-left: 1px solid var(--border-color);
  position: relative;
  transition: width 0.3s ease;
  overflow: hidden;
}

.content-sidebar.collapsed {
  width: 60px;
}

.sidebar-toggle {
  position: absolute;
  top: 50%;
  right: 8px;
  transform: translateY(-50%);
  width: 24px;
  height: 24px;
  background-color: var(--primary-color);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: white;
  font-size: 12px;
  transition: all 0.3s ease;
}

.sidebar-toggle:hover {
  background-color: var(--primary-color);
  transform: translateY(-50%) scale(1.1);
}

.page-footer {
  background-color: var(--secondary-bg-color);
  border-top: 1px solid var(--border-color);
  padding: 16px 24px;
  flex-shrink: 0;
}

.footer-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1200px;
  margin: 0 auto;
}

.footer-left {
  flex: 1;
}

.footer-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.page-loading {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 9998;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .page-header {
    padding: 12px 16px;
  }
  
  .content-main {
    padding: 16px;
  }
  
  .content-sidebar {
    width: 240px;
  }
  
  .content-sidebar.collapsed {
    width: 50px;
  }
  
  .page-footer {
    padding: 12px 16px;
  }
}

/* 暗色主题适配 */
:root.dark .page-layout {
  background-color: var(--bg-color);
}

:root.dark .page-header,
:root.dark .page-footer {
  background-color: var(--secondary-bg-color);
  border-color: var(--border-color);
}

:root.dark .content-sidebar {
  background-color: var(--secondary-bg-color);
  border-color: var(--border-color);
}
</style>
