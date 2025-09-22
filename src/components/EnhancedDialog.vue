<template>
  <el-dialog
    v-model="visible"
    :title="title"
    :width="width"
    :top="top"
    :modal="modal"
    :close-on-click-modal="closeOnClickModal"
    :close-on-press-escape="closeOnPressEscape"
    :show-close="showClose"
    :before-close="handleBeforeClose"
    :center="center"
    :align-center="alignCenter"
    :destroy-on-close="destroyOnClose"
    :draggable="draggable"
    :fullscreen="fullscreen"
    :append-to-body="appendToBody"
    :z-index="zIndex"
    @open="handleOpen"
    @opened="handleOpened"
    @close="handleClose"
    @closed="handleClosed"
  >
    <!-- 对话框头部 -->
    <template #header v-if="showHeader">
      <div class="dialog-header">
        <div class="header-left">
          <slot name="header">
            <span class="dialog-title">{{ title }}</span>
          </slot>
        </div>
        <div class="header-right" v-if="showHeaderActions">
          <slot name="header-actions">
            <el-button 
              v-if="showFullscreen" 
              :icon="isFullscreen ? 'FullScreen' : 'Aim'" 
              circle 
              size="small"
              @click="toggleFullscreen"
            />
            <el-button 
              v-if="showRefresh" 
              icon="Refresh" 
              circle 
              size="small"
              @click="handleRefresh"
            />
            <el-button 
              v-if="showClose" 
              icon="Close" 
              circle 
              size="small"
              @click="handleClose"
            />
          </slot>
        </div>
      </div>
    </template>

    <!-- 对话框内容 -->
    <div class="dialog-content" :class="{ 'fullscreen-content': isFullscreen }">
      <slot>
        <!-- 默认内容插槽 -->
      </slot>
    </div>

    <!-- 对话框底部 -->
    <template #footer v-if="showFooter">
      <div class="dialog-footer">
        <slot name="footer">
          <div class="footer-left">
            <slot name="footer-left">
              <!-- 左侧按钮区域 -->
            </slot>
          </div>
          <div class="footer-right">
            <slot name="footer-right">
              <el-button 
                v-if="showCancel" 
                @click="handleCancel"
                :disabled="loading"
              >
                {{ cancelText }}
              </el-button>
              <el-button 
                v-if="showConfirm" 
                type="primary" 
                @click="handleConfirm"
                :loading="loading"
                :disabled="confirmDisabled"
              >
                {{ confirmText }}
              </el-button>
            </slot>
          </div>
        </slot>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue';
import { ElMessage } from 'element-plus';

// 定义接口
export interface DialogProps {
  modelValue: boolean;
  title?: string;
  width?: string | number;
  top?: string;
  modal?: boolean;
  closeOnClickModal?: boolean;
  closeOnPressEscape?: boolean;
  showClose?: boolean;
  center?: boolean;
  alignCenter?: boolean;
  destroyOnClose?: boolean;
  draggable?: boolean;
  fullscreen?: boolean;
  appendToBody?: boolean;
  zIndex?: number;
  showHeader?: boolean;
  showHeaderActions?: boolean;
  showFullscreen?: boolean;
  showRefresh?: boolean;
  showFooter?: boolean;
  showCancel?: boolean;
  showConfirm?: boolean;
  cancelText?: string;
  confirmText?: string;
  confirmDisabled?: boolean;
  loading?: boolean;
  beforeClose?: (done: () => void) => void;
}

// Props
const props = withDefaults(defineProps<DialogProps>(), {
  modelValue: false,
  title: '对话框',
  width: '50%',
  top: '15vh',
  modal: true,
  closeOnClickModal: true,
  closeOnPressEscape: true,
  showClose: true,
  center: false,
  alignCenter: false,
  destroyOnClose: false,
  draggable: false,
  fullscreen: false,
  appendToBody: true,
  zIndex: 2000,
  showHeader: true,
  showHeaderActions: true,
  showFullscreen: true,
  showRefresh: false,
  showFooter: true,
  showCancel: true,
  showConfirm: true,
  cancelText: '取消',
  confirmText: '确定',
  confirmDisabled: false,
  loading: false
});

// Emits
const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  open: [];
  opened: [];
  close: [];
  closed: [];
  confirm: [];
  cancel: [];
  refresh: [];
  fullscreenChange: [isFullscreen: boolean];
}>();

// 响应式数据
const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
});

const isFullscreen = ref(props.fullscreen);

// 方法
const handleBeforeClose = (done: () => void) => {
  if (props.beforeClose) {
    props.beforeClose(done);
  } else {
    done();
  }
};

const handleOpen = () => {
  emit('open');
};

const handleOpened = () => {
  emit('opened');
};

const handleClose = () => {
  visible.value = false;
  emit('close');
};

const handleClosed = () => {
  emit('closed');
};

const handleConfirm = () => {
  emit('confirm');
};

const handleCancel = () => {
  visible.value = false;
  emit('cancel');
};

const handleRefresh = () => {
  emit('refresh');
};

const toggleFullscreen = () => {
  isFullscreen.value = !isFullscreen.value;
  emit('fullscreenChange', isFullscreen.value);
};

// 暴露方法
const open = () => {
  visible.value = true;
};

const close = () => {
  visible.value = false;
};

const toggle = () => {
  visible.value = !visible.value;
};

defineExpose({
  open,
  close,
  toggle
});

// 监听fullscreen属性变化
watch(() => props.fullscreen, (newValue) => {
  isFullscreen.value = newValue;
});

// 监听isFullscreen变化
watch(isFullscreen, (newValue) => {
  emit('fullscreenChange', newValue);
});
</script>

<style scoped>
.dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.header-left {
  flex: 1;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.dialog-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-color);
}

.dialog-content {
  padding: 20px 0;
  color: var(--text-color);
}

.fullscreen-content {
  height: calc(100vh - 120px);
  overflow-y: auto;
}

.dialog-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.footer-left {
  flex: 1;
}

.footer-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

:deep(.el-dialog) {
  background-color: var(--bg-color);
  border: 1px solid var(--border-color);
}

:deep(.el-dialog__header) {
  background-color: var(--secondary-bg-color);
  border-bottom: 1px solid var(--border-color);
  padding: 16px 20px;
}

:deep(.el-dialog__body) {
  background-color: var(--bg-color);
  padding: 20px;
}

:deep(.el-dialog__footer) {
  background-color: var(--secondary-bg-color);
  border-top: 1px solid var(--border-color);
  padding: 16px 20px;
}

:deep(.el-dialog__title) {
  color: var(--text-color);
}

:deep(.el-dialog__close) {
  color: var(--text-color);
}

:deep(.el-dialog__close:hover) {
  color: var(--primary-color);
}
</style>
