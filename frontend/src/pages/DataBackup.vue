<template>
  <section class="manage-page">
    <div class="page-head">
      <div>
        <h1>数据备份</h1>
        <p>导出全部展览、展品和导览数据为 JSON 文件，或从备份文件还原数据。</p>
      </div>
    </div>

    <div class="backup-grid">
      <section class="panel-surface backup-panel">
        <header>
          <h2>导出数据</h2>
        </header>
        <p class="panel-desc">将当前所有数据打包为一份 JSON 备份文件下载到本地。</p>
        <div class="stat-list">
          <div class="stat-item">
            <span class="stat-label">展览</span>
            <span class="stat-value">{{ exhibitionStore.exhibitions.length }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">展品</span>
            <span class="stat-value">{{ artifactStore.artifacts.length }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">导览</span>
            <span class="stat-value">{{ tourStore.tours.length }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">标注</span>
            <span class="stat-value">{{ annotationStore.annotations.length }}</span>
          </div>
        </div>
        <n-button type="primary" size="large" :loading="exporting" @click="handleExport">
          一键导出备份
        </n-button>
      </section>

      <section class="panel-surface backup-panel">
        <header>
          <h2>还原数据</h2>
        </header>
        <p class="panel-desc">上传之前导出的 JSON 备份文件，预览各模块条目数量后确认还原。</p>

        <n-upload
          :show-file-list="false"
          accept=".json,application/json"
          :custom-request="handleFileUpload"
          drag
          class="upload-area"
        >
          <div class="upload-content">
            <n-icon size="40" class="upload-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </n-icon>
            <p class="upload-text">点击或拖拽 JSON 备份文件到此处</p>
            <p class="upload-hint">仅支持 .json 格式文件</p>
          </div>
        </n-upload>

        <div v-if="restorePreview" class="restore-preview">
          <h3>备份内容预览</h3>
          <div class="preview-meta">
            <span>导出版本: {{ restorePreview.version }}</span>
            <span>导出时间: {{ formatDate(restorePreview.exportedAt) }}</span>
          </div>
          <div class="stat-list">
            <div class="stat-item preview-item">
              <span class="stat-label">展览</span>
              <span class="stat-value">{{ restorePreview.data.exhibitions.length }}</span>
            </div>
            <div class="stat-item preview-item">
              <span class="stat-label">展品</span>
              <span class="stat-value">{{ restorePreview.data.artifacts.length }}</span>
            </div>
            <div class="stat-item preview-item">
              <span class="stat-label">导览</span>
              <span class="stat-value">{{ restorePreview.data.tours.length }}</span>
            </div>
            <div class="stat-item preview-item">
              <span class="stat-label">标注</span>
              <span class="stat-value">{{ restorePreview.data.annotations.length }}</span>
            </div>
          </div>
          <n-alert type="warning" :show-icon="true" class="restore-warning">
            {{ BackupMessages.RESTORE_WARNING }}
          </n-alert>
          <div class="restore-actions">
            <n-button @click="cancelRestore">{{ BackupMessages.RESTORE_CONFIRM_NEGATIVE }}</n-button>
            <n-button type="primary" :loading="restoring" @click="confirmRestore">
              {{ BackupMessages.RESTORE_CONFIRM_POSITIVE }}
            </n-button>
          </div>
        </div>
      </section>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useMessage, useDialog } from 'naive-ui';
import { useArtifactStore } from '@/stores/artifact';
import { useExhibitionStore } from '@/stores/exhibition';
import { useTourStore } from '@/stores/tour';
import { useAnnotationStore } from '@/stores/annotation';
import type { Annotation, Artifact, Exhibition, Tour } from '@/types';
import { clearRecords, type EntityStoreName } from '@/utils/storage';
import {
  annotationRepository,
  artifactRepository,
  exhibitionRepository,
  tourRepository
} from '@/api/storage';
import { BACKUP_VERSION, BACKUP_FILENAME_PREFIX } from '@/constants';
import { BackupMessages } from '@/constants/messages';
import { logger, LogTags } from '@/utils/logger';

const message = useMessage();
const dialog = useDialog();

const artifactStore = useArtifactStore();
const exhibitionStore = useExhibitionStore();
const tourStore = useTourStore();
const annotationStore = useAnnotationStore();

const exporting = ref(false);
const restoring = ref(false);
const restorePreview = ref<BackupData | null>(null);

interface BackupData {
  version: string;
  exportedAt: string;
  data: {
    exhibitions: Exhibition[];
    artifacts: Artifact[];
    tours: Tour[];
    annotations: Annotation[];
  };
}

async function handleExport() {
  exporting.value = true;
  try {
    const backup: BackupData = {
      version: BACKUP_VERSION,
      exportedAt: new Date().toISOString(),
      data: {
        exhibitions: exhibitionStore.exhibitions,
        artifacts: artifactStore.artifacts,
        tours: tourStore.tours,
        annotations: annotationStore.annotations
      }
    };

    const jsonStr = JSON.stringify(backup, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const filename = `${BACKUP_FILENAME_PREFIX}${timestamp}.json`;

    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    message.success(BackupMessages.EXPORT_SUCCESS);
  } catch (err) {
    logger.error(LogTags.BACKUP, 'Export failed', err);
    message.error(BackupMessages.EXPORT_FAILED);
  } finally {
    exporting.value = false;
  }
}

function handleFileUpload({ file }: { file: { file?: File } & File }) {
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const content = e.target?.result as string;
      const data = JSON.parse(content) as BackupData;

      if (!data.version || !data.data || !Array.isArray(data.data.exhibitions)) {
        throw new Error('Invalid backup format');
      }

      restorePreview.value = data;
      message.success(BackupMessages.PARSE_SUCCESS);
    } catch (err) {
      logger.error(LogTags.BACKUP, 'Parse failed', err);
      message.error(BackupMessages.PARSE_INVALID_FORMAT);
    }
  };
  reader.onerror = () => {
    logger.error(LogTags.BACKUP, 'File read error');
    message.error(BackupMessages.READ_FAILED);
  };
  const rawFile = (file as { file?: File }).file ?? file;
  reader.readAsText(rawFile);
}

function cancelRestore() {
  restorePreview.value = null;
}

async function confirmRestore() {
  if (!restorePreview.value) return;

  dialog.warning({
    title: BackupMessages.RESTORE_CONFIRM_TITLE,
    content: BackupMessages.RESTORE_CONFIRM_CONTENT,
    positiveText: BackupMessages.RESTORE_CONFIRM_POSITIVE,
    negativeText: BackupMessages.RESTORE_CONFIRM_NEGATIVE,
    onPositiveClick: async () => {
      await doRestore();
    }
  });
}

async function doRestore() {
  if (!restorePreview.value) return;

  restoring.value = true;
  try {
    const { data } = restorePreview.value;

    const stores: { name: EntityStoreName; records: { id: string }[] }[] = [
      { name: 'exhibitions', records: data.exhibitions },
      { name: 'artifacts', records: data.artifacts },
      { name: 'tours', records: data.tours },
      { name: 'annotations', records: data.annotations }
    ];

    for (const store of stores) {
      await clearRecords(store.name);
    }

    if (data.exhibitions.length > 0) {
      await exhibitionRepository.saveMany(data.exhibitions);
    }
    if (data.artifacts.length > 0) {
      await artifactRepository.saveMany(data.artifacts);
    }
    if (data.tours.length > 0) {
      await tourRepository.saveMany(data.tours);
    }
    if (data.annotations.length > 0) {
      await annotationRepository.saveMany(data.annotations);
    }

    await Promise.all([
      exhibitionStore.load(),
      artifactStore.load(),
      tourStore.load(),
      annotationStore.load()
    ]);

    restorePreview.value = null;
    message.success(BackupMessages.RESTORE_SUCCESS);
  } catch (err) {
    logger.error(LogTags.BACKUP, 'Restore failed', err);
    message.error(BackupMessages.RESTORE_FAILED);
  } finally {
    restoring.value = false;
  }
}

function formatDate(isoStr: string): string {
  try {
    const date = new Date(isoStr);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return isoStr;
  }
}
</script>

<style scoped>
.manage-page {
  display: grid;
  gap: 18px;
}

.backup-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
  align-items: start;
}

.backup-panel {
  display: grid;
  gap: 16px;
  padding: 20px;
}

.backup-panel header h2 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 24px;
}

.panel-desc {
  margin: 0;
  color: #6b7280;
  font-size: 14px;
  line-height: 1.6;
}

.stat-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 14px 16px;
  background: #f8f5ee;
  border-radius: 8px;
}

.stat-item.preview-item {
  background: #eef2f7;
}

.stat-label {
  font-size: 13px;
  color: #6b7280;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: #173f35;
  font-family: var(--font-display);
}

.upload-area {
  margin-top: 4px;
}

.upload-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 32px 20px;
}

.upload-icon {
  color: #9ca3af;
}

.upload-text {
  margin: 0;
  font-size: 15px;
  color: #374151;
}

.upload-hint {
  margin: 0;
  font-size: 12px;
  color: #9ca3af;
}

.restore-preview {
  display: grid;
  gap: 14px;
  padding-top: 16px;
  border-top: 1px solid #e5e7eb;
}

.restore-preview h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.preview-meta {
  display: flex;
  gap: 16px;
  font-size: 13px;
  color: #6b7280;
}

.restore-warning {
  margin-top: 4px;
}

.restore-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

@media (max-width: 900px) {
  .backup-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .stat-list {
    grid-template-columns: 1fr;
  }
}
</style>
