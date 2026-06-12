export const BackupMessages = {
  EXPORT_SUCCESS: '备份导出成功',
  EXPORT_FAILED: '导出失败，请重试',
  PARSE_SUCCESS: '文件解析成功',
  PARSE_INVALID_FORMAT: '文件格式无效，请确认是正确的备份文件',
  READ_FAILED: '文件读取失败',
  RESTORE_SUCCESS: '数据还原成功',
  RESTORE_FAILED: '还原失败，请重试',
  RESTORE_CONFIRM_TITLE: '确认还原数据',
  RESTORE_CONFIRM_CONTENT: '此操作将覆盖当前所有数据，且不可撤销。确定要继续吗？',
  RESTORE_CONFIRM_POSITIVE: '确定还原',
  RESTORE_CONFIRM_NEGATIVE: '取消',
  RESTORE_WARNING: '还原操作将覆盖当前所有数据，此操作不可撤销，请确认后继续。'
} as const;

export const ExhibitionMessages = {
  TITLE_REQUIRED: '请填写展览标题',
  CREATED: '展览已创建',
  SAVED: '展览已保存',
  PUBLISHED: '展览已发布',
  DELETED: '展览已删除'
} as const;

export const ArtifactMessages = {
  NAME_REQUIRED: '请填写展品名称',
  CREATED: '展品已创建',
  SAVED: '展品已保存',
  FILE_SAVED: '文件已写入 IndexedDB',
  DELETED: '展品已删除'
} as const;

export const TourMessages = {
  NAME_SAVED: '导览名称已保存',
  NODE_ADDED: '节点已添加',
  NODE_SAVED: '节点已保存',
  NODE_DELETED: '节点已删除'
} as const;

export const AnnotationMessages = {
  TITLE_REQUIRED: '请填写标注标题',
  SAVED: '标注已保存到 IndexedDB'
} as const;

export const ModelMessages = {
  LOAD_FAILED: '模型加载失败，使用展板替代'
} as const;
