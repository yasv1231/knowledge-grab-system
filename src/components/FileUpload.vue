<template>
  <div class="file-upload-container">
    <el-upload
      ref="uploadRef"
      class="upload-demo"
      drag
      :auto-upload="false"
      :on-change="handleFileChange"
      :show-file-list="false"
      accept="*"
    >
      <el-icon class="el-icon--upload"><upload-filled /></el-icon>
      <div class="el-upload__text">
        将文件拖到此处，或<em>点击上传</em>
      </div>
      <template #tip>
        <div class="el-upload__tip">
          支持大文件上传，自动分片和断点续传
        </div>
      </template>
    </el-upload>

    <!-- 文件信息 -->
    <div v-if="selectedFile" class="file-info">
      <el-card class="mb-4">
        <template #header>
          <div class="card-header">
            <span>文件信息</span>
            <el-button type="primary" @click="startUpload" :disabled="isUploading">
              {{ isUploading ? '上传中...' : '开始上传' }}
            </el-button>
          </div>
        </template>
        <div class="file-details">
          <p><strong>文件名:</strong> {{ selectedFile.name }}</p>
          <p><strong>文件大小:</strong> {{ formatFileSize(selectedFile.size) }}</p>
          <p><strong>文件类型:</strong> {{ selectedFile.type || '未知' }}</p>
          <p><strong>分片数量:</strong> {{ Math.ceil(selectedFile.size / chunkSize) }}</p>
        </div>
      </el-card>
    </div>

    <!-- 上传进度 -->
    <div v-if="isUploading" class="upload-progress">
      <el-card>
        <template #header>
          <div class="card-header">
            <span>上传进度</span>
            <div class="progress-actions">
              <el-button 
                v-if="!isPaused" 
                type="warning" 
                size="small" 
                @click="pauseUpload"
              >
                暂停
              </el-button>
              <el-button 
                v-if="isPaused" 
                type="success" 
                size="small" 
                @click="resumeUpload"
              >
                继续
              </el-button>
              <el-button 
                type="danger" 
                size="small" 
                @click="cancelUpload"
              >
                取消
              </el-button>
            </div>
          </div>
        </template>
        
        <!-- 总体进度 -->
        <div class="progress-section">
          <div class="progress-info">
            <span>总体进度: {{ progress.percentage }}%</span>
            <span>{{ formatFileSize(progress.loaded) }} / {{ formatFileSize(progress.total) }}</span>
          </div>
          <el-progress 
            :percentage="progress.percentage" 
            :status="progress.percentage === 100 ? 'success' : undefined"
          />
        </div>

        <!-- 分片进度 -->
        <div class="progress-section">
          <div class="progress-info">
            <span>分片进度: {{ progress.currentChunk }} / {{ progress.totalChunks }}</span>
          </div>
          <el-progress 
            :percentage="Math.round((progress.currentChunk / progress.totalChunks) * 100)"
            :status="progress.currentChunk === progress.totalChunks ? 'success' : undefined"
          />
        </div>

        <!-- 上传状态 -->
        <div class="upload-status">
          <el-tag :type="getStatusType()">
            {{ getStatusText() }}
          </el-tag>
        </div>
      </el-card>
    </div>

    <!-- 上传结果 -->
    <div v-if="uploadResult" class="upload-result">
      <el-alert
        :title="uploadResult.message"
        :type="uploadResult.success ? 'success' : 'error'"
        :closable="false"
        show-icon
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onUnmounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { UploadFilled } from '@element-plus/icons-vue';
import FileUploader, { type UploadProgress, type UploadOptions } from '@/utils/fileUpload';

// 响应式数据
const uploadRef = ref();
const selectedFile = ref<File | null>(null);
const isUploading = ref(false);
const isPaused = ref(false);
const uploadResult = ref<any>(null);
const chunkSize = ref(2 * 1024 * 1024); // 2MB

// 上传进度
const progress = reactive<UploadProgress>({
  loaded: 0,
  total: 0,
  percentage: 0,
  currentChunk: 0,
  totalChunks: 0
});

// 文件上传器实例
let fileUploader: FileUploader | null = null;

// 处理文件选择
const handleFileChange = (file: any) => {
  selectedFile.value = file.raw;
  uploadResult.value = null;
  resetProgress();
};

// 重置进度
const resetProgress = () => {
  progress.loaded = 0;
  progress.total = 0;
  progress.percentage = 0;
  progress.currentChunk = 0;
  progress.totalChunks = 0;
};

// 格式化文件大小
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// 开始上传
const startUpload = async () => {
  if (!selectedFile.value) {
    ElMessage.warning('请先选择文件');
    return;
  }

  try {
    isUploading.value = true;
    isPaused.value = false;
    uploadResult.value = null;
    resetProgress();

    // 创建上传器配置
    const options: UploadOptions = {
      chunkSize: chunkSize.value,
      maxConcurrent: 3,
      retryCount: 3,
      onProgress: (progressData: UploadProgress) => {
        Object.assign(progress, progressData);
      },
      onSuccess: (result: any) => {
        uploadResult.value = { success: true, ...result };
        ElMessage.success('文件上传成功！');
        isUploading.value = false;
      },
      onError: (error: Error) => {
        uploadResult.value = { success: false, message: error.message };
        ElMessage.error('文件上传失败：' + error.message);
        isUploading.value = false;
      }
    };

    // 创建文件上传器
    fileUploader = new FileUploader(options);
    
    // 开始上传
    await fileUploader.uploadFile(selectedFile.value);
    
  } catch (error) {
    console.error('上传失败:', error);
    ElMessage.error('上传失败：' + (error as Error).message);
    isUploading.value = false;
  }
};

// 暂停上传
const pauseUpload = () => {
  if (fileUploader) {
    fileUploader.pause();
    isPaused.value = true;
    ElMessage.info('上传已暂停');
  }
};

// 恢复上传
const resumeUpload = () => {
  if (fileUploader) {
    fileUploader.resume();
    isPaused.value = false;
    ElMessage.info('上传已恢复');
  }
};

// 取消上传
const cancelUpload = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要取消上传吗？已上传的分片将保留，下次可以继续上传。',
      '取消上传',
      {
        confirmButtonText: '确定',
        cancelButtonText: '继续上传',
        type: 'warning',
      }
    );

    if (fileUploader) {
      fileUploader.cancel();
      isUploading.value = false;
      isPaused.value = false;
      ElMessage.info('上传已取消');
    }
  } catch {
    // 用户取消操作
  }
};

// 获取状态类型
const getStatusType = () => {
  if (isPaused.value) return 'warning';
  if (progress.percentage === 100) return 'success';
  if (isUploading.value) return 'primary';
  return 'info';
};

// 获取状态文本
const getStatusText = () => {
  if (isPaused.value) return '已暂停';
  if (progress.percentage === 100) return '上传完成';
  if (isUploading.value) return '上传中';
  return '等待上传';
};

// 组件卸载时清理资源
onUnmounted(() => {
  if (fileUploader) {
    fileUploader.destroy();
  }
});
</script>

<style scoped>
.file-upload-container {
  padding: 20px;
}

.upload-demo {
  margin-bottom: 20px;
}

.file-info {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.file-details p {
  margin: 8px 0;
  color: var(--text-color);
}

.progress-section {
  margin-bottom: 16px;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 14px;
  color: var(--text-color);
}

.progress-actions {
  display: flex;
  gap: 8px;
}

.upload-status {
  margin-top: 16px;
  text-align: center;
}

.upload-result {
  margin-top: 20px;
}

.el-upload__tip {
  color: var(--text-color);
  font-size: 12px;
  margin-top: 8px;
}
</style>
