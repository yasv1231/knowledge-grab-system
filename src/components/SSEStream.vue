<template>
  <div class="sse-stream-container">
    <el-card class="mb-4">
      <template #header>
        <div class="card-header">
          <span>流式传输演示</span>
          <div class="controls">
            <el-button 
              type="primary" 
              @click="startStream" 
              :disabled="isStreaming"
            >
              {{ isStreaming ? '传输中...' : '开始传输' }}
            </el-button>
            <el-button 
              type="danger" 
              @click="stopStream" 
              :disabled="!isStreaming"
            >
              停止传输
            </el-button>
            <el-button @click="clearContent">清空内容</el-button>
          </div>
        </div>
      </template>

      <!-- 传输状态 -->
      <div class="stream-status">
        <el-tag :type="getStatusType()">
          {{ getStatusText() }}
        </el-tag>
        <span v-if="isStreaming" class="ml-2">
          已接收 {{ receivedCount }} 条消息
        </span>
      </div>

      <!-- 传输内容显示 -->
      <div class="stream-content">
        <el-input
          v-model="streamContent"
          type="textarea"
          :rows="15"
          placeholder="流式传输的内容将显示在这里..."
          readonly
          class="content-display"
        />
      </div>

      <!-- 传输统计 -->
      <div class="stream-stats" v-if="stats.totalMessages > 0">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-statistic title="总消息数" :value="stats.totalMessages" />
          </el-col>
          <el-col :span="6">
            <el-statistic title="传输时长" :value="stats.duration" suffix="秒" />
          </el-col>
          <el-col :span="6">
            <el-statistic title="平均速度" :value="stats.averageSpeed" suffix="条/秒" />
          </el-col>
          <el-col :span="6">
            <el-statistic title="连接状态" :value="stats.connectionStatus" />
          </el-col>
        </el-row>
      </div>
    </el-card>

    <!-- 配置选项 -->
    <el-card>
      <template #header>
        <span>传输配置</span>
      </template>
      
      <el-form :model="config" label-width="120px">
        <el-form-item label="传输URL">
          <el-input v-model="config.url" placeholder="请输入SSE端点URL" />
        </el-form-item>
        
        <el-form-item label="传输模式">
          <el-select v-model="config.mode" placeholder="请选择传输模式">
            <el-option label="大语言模型" value="llm" />
            <el-option label="实时数据" value="realtime" />
            <el-option label="文件传输" value="file" />
            <el-option label="自定义" value="custom" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="自动重连">
          <el-switch v-model="config.autoReconnect" />
        </el-form-item>
        
        <el-form-item label="重连间隔" v-if="config.autoReconnect">
          <el-input-number 
            v-model="config.reconnectInterval" 
            :min="1000" 
            :max="30000" 
            :step="1000"
          />
          <span class="ml-2">毫秒</span>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onUnmounted, computed } from 'vue';
import { ElMessage } from 'element-plus';
import { api, type SSEConfig } from '@/utils/fetchAPI';

// 响应式数据
const isStreaming = ref(false);
const streamContent = ref('');
const receivedCount = ref(0);
const startTime = ref(0);
let eventSource: EventSource | null = null;

// 配置选项
const config = reactive({
  url: '/api/stream/demo',
  mode: 'llm',
  autoReconnect: true,
  reconnectInterval: 3000
});

// 传输统计
const stats = reactive({
  totalMessages: 0,
  duration: 0,
  averageSpeed: 0,
  connectionStatus: '未连接'
});

// 计算属性
const getStatusType = () => {
  if (isStreaming.value) return 'success';
  if (stats.connectionStatus === '连接失败') return 'danger';
  return 'info';
};

const getStatusText = () => {
  if (isStreaming.value) return '传输中';
  if (stats.connectionStatus === '连接失败') return '连接失败';
  return '未连接';
};

// 开始流式传输
const startStream = () => {
  if (isStreaming.value) return;

  try {
    isStreaming.value = true;
    receivedCount.value = 0;
    startTime.value = Date.now();
    stats.connectionStatus = '连接中';

    const sseConfig: SSEConfig = {
      url: config.url,
      onOpen: () => {
        stats.connectionStatus = '已连接';
        ElMessage.success('SSE连接已建立');
      },
      onMessage: (data) => {
        handleStreamMessage(data);
      },
      onError: (error) => {
        stats.connectionStatus = '连接失败';
        ElMessage.error('SSE连接错误: ' + error.message);
        
        if (config.autoReconnect) {
          setTimeout(() => {
            if (isStreaming.value) {
              startStream();
            }
          }, config.reconnectInterval);
        }
      },
      onClose: () => {
        stats.connectionStatus = '连接已关闭';
        isStreaming.value = false;
      }
    };

    eventSource = api.createSSE(sseConfig);
    
  } catch (error) {
    console.error('启动流式传输失败:', error);
    ElMessage.error('启动流式传输失败');
    isStreaming.value = false;
    stats.connectionStatus = '连接失败';
  }
};

// 处理流式消息
const handleStreamMessage = (data: any) => {
  receivedCount.value++;
  stats.totalMessages = receivedCount.value;
  
  // 根据传输模式处理不同的数据格式
  let content = '';
  
  switch (config.mode) {
    case 'llm':
      // 大语言模型流式输出
      content = data.content || data.text || data.message || '';
      break;
    case 'realtime':
      // 实时数据
      content = `[${new Date().toLocaleTimeString()}] ${JSON.stringify(data)}\n`;
      break;
    case 'file':
      // 文件传输进度
      content = `文件块 ${data.chunkIndex || receivedCount.value}: ${data.progress || 0}%\n`;
      break;
    default:
      // 自定义格式
      content = JSON.stringify(data) + '\n';
  }
  
  // 追加内容到显示区域
  streamContent.value += content;
  
  // 自动滚动到底部
  setTimeout(() => {
    const textarea = document.querySelector('.content-display textarea');
    if (textarea) {
      textarea.scrollTop = textarea.scrollHeight;
    }
  }, 100);
  
  // 更新统计信息
  updateStats();
};

// 更新统计信息
const updateStats = () => {
  const currentTime = Date.now();
  stats.duration = Math.round((currentTime - startTime.value) / 1000);
  
  if (stats.duration > 0) {
    stats.averageSpeed = Math.round(stats.totalMessages / stats.duration * 100) / 100;
  }
};

// 停止流式传输
const stopStream = () => {
  if (eventSource) {
    eventSource.close();
    eventSource = null;
  }
  
  isStreaming.value = false;
  stats.connectionStatus = '已断开';
  ElMessage.info('流式传输已停止');
};

// 清空内容
const clearContent = () => {
  streamContent.value = '';
  receivedCount.value = 0;
  stats.totalMessages = 0;
  stats.duration = 0;
  stats.averageSpeed = 0;
};

// 组件卸载时清理资源
onUnmounted(() => {
  stopStream();
});
</script>

<style scoped>
.sse-stream-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.controls {
  display: flex;
  gap: 8px;
}

.stream-status {
  margin-bottom: 16px;
  padding: 12px;
  background-color: var(--secondary-bg-color);
  border-radius: 4px;
}

.stream-content {
  margin-bottom: 20px;
}

.content-display {
  font-family: 'Courier New', monospace;
  font-size: 14px;
}

.stream-stats {
  margin-top: 20px;
  padding: 16px;
  background-color: var(--secondary-bg-color);
  border-radius: 4px;
}

.el-statistic {
  text-align: center;
}

.ml-2 {
  margin-left: 8px;
}
</style>
