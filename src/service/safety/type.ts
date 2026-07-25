/** 安全业务模块类型 */
export type SafetyModuleType = 'daily' | 'weekly' | 'monthly'

/** 工单状态：0 待处理，1 已完成 */
export type SafetyOrderStatus = 0 | 1

export interface ISafetyListParams {
  page?: number
  limit?: number | string
  status?: SafetyOrderStatus
}

export interface ISafetyListItem {
  id: number
  elevatorId?: number
  elevatorName: string
  status: SafetyOrderStatus
  statusText?: string
  deadline?: string
  createTime?: string
  updateTime?: string
}

export interface ISafetyListResponse {
  list: ISafetyListItem[]
  total: number
}

export interface ISafetyDetailParams {
  id: number
}

export interface ISafetyCheckItem {
  id?: number
  name: string
  desc?: string
  result?: string
  remark?: string
}

export interface ISafetyDetailResponse {
  id: number
  elevatorId?: number
  elevatorName: string
  status: SafetyOrderStatus
  statusText?: string
  deadline?: string
  checkItems?: ISafetyCheckItem[]
  remark?: string
  signatureImg?: string
  images?: string[]
}

export interface ISafetySubmitParams {
  id: number
  checkItems?: ISafetyCheckItem[]
  remark?: string
  signatureImg?: string
  images?: string[]
}

export interface ISafetyTodoItem {
  id: number
  moduleType: SafetyModuleType
  moduleLabel: string
  elevatorName: string
  status: SafetyOrderStatus
  statusText?: string
  deadline?: string
  detailPath: string
}

export interface ISafetyStatsResponse {
  dailyPending?: number
  weeklyPending?: number
  monthlyPending?: number
}

export const SAFETY_MODULE_LABEL: Record<SafetyModuleType, string> = {
  daily: '日管控',
  weekly: '周排查',
  monthly: '月调度',
}

export const SAFETY_STATUS_TEXT: Record<SafetyOrderStatus, string> = {
  0: '待处理',
  1: '已完成',
}

/** 周排查报告状态：0 草稿，1 已提交，2 已归档 */
export type WeeklyReportStatus = 0 | 1 | 2

export const WEEKLY_REPORT_STATUS_TEXT: Record<WeeklyReportStatus, string> = {
  0: '草稿',
  1: '已提交',
  2: '已归档',
}

export interface IWeeklyReportListParams {
  villageId?: number
  year?: number
}

export interface IWeeklyReportListItem {
  id: number
  companyId?: number
  villageId?: number
  villageName?: string
  reportNo?: string
  year?: number
  weekNo?: number
  weekStart?: string
  weekEnd?: string
  status: WeeklyReportStatus
  elevatorTotal?: number
  normalCount?: number
  hazardCount?: number
  stoppedCount?: number
  hazardTotal?: number
  majorHazardCount?: number
  generalHazardCount?: number
  summary?: string
  riskAnalysis?: string | null
  nextPlan?: string | null
  directorUserId?: number
  directorSignUrl?: string
  principalUserId?: number
  principalSignUrl?: string
  createdBy?: number
  submitTime?: number
  archiveTime?: number
  addTime?: number
  updateTime?: number
}

export interface IWeeklyReportListResponse {
  list: IWeeklyReportListItem[]
}

/** 新建周排查草稿 createDraft */
export interface IWeeklyCreateDraftParams {
  villageId: number
  year?: number
  weekNo?: number
}

export interface IWeeklyCreateDraftResponse {
  id: number
}

/** 周排查隐患等级：1 一般，2 重大 */
export type WeeklyHazardLevel = 1 | 2

export const WEEKLY_HAZARD_LEVEL_TEXT: Record<WeeklyHazardLevel, string> = {
  1: '一般隐患',
  2: '重大隐患',
}

/** 周排查关联隐患状态：0 未整改，1 整改中，2 已闭环 */
export type WeeklyHazardStatus = 0 | 1 | 2

export const WEEKLY_HAZARD_STATUS_TEXT: Record<WeeklyHazardStatus, string> = {
  0: '未整改',
  1: '整改中',
  2: '已闭环',
}

export const WEEKLY_HAZARD_STATUS_OPTIONS: Array<{ value: WeeklyHazardStatus; label: string }> = [
  { value: 0, label: '未整改' },
  { value: 1, label: '整改中' },
  { value: 2, label: '已闭环' },
]

export interface IWeeklyReportDetail {
  id: number
  companyId?: number
  villageId?: number
  villageName?: string
  reportNo?: string
  year?: number
  weekNo?: number
  weekStart?: string
  weekEnd?: string
  status: WeeklyReportStatus
  elevatorTotal?: number
  normalCount?: number
  hazardCount?: number
  stoppedCount?: number
  hazardTotal?: number
  majorHazardCount?: number
  generalHazardCount?: number
  summary?: string
  riskAnalysis?: string | null
  nextPlan?: string | null
  directorUserId?: number
  directorSignUrl?: string
  principalUserId?: number
  principalSignUrl?: string
  createdBy?: number
  submitTime?: number
  archiveTime?: number
  addTime?: number
  updateTime?: number
  isDel?: number
  checkinPhotoUrl?: string
}

export interface IWeeklyReportHazard {
  id: number
  weeklyReportId?: number
  hazardId?: number
  elevatorId?: number
  hazardNo?: string
  locationDesc?: string
  level?: WeeklyHazardLevel
  description?: string
  rectifyUserName?: string
  planDeadline?: string | null
  rectifyMeasure?: string
  status?: WeeklyHazardStatus
  sortOrder?: number
  addTime?: number
}

/** 周排查隐患处理 handleHazard */
export interface IWeeklyHandleHazardParams {
  id: number
  status?: WeeklyHazardStatus
  rectify_user_name?: string
  /** Y-m-d，传空字符串可清空 */
  plan_deadline?: string
  rectify_measure?: string
}

export interface IWeeklyHandleHazardResponse {
  id: number
  hazard_id?: number
  status?: WeeklyHazardStatus
  message?: string
  content?: string
  msg?: string
  code?: string
}

export interface IWeeklyMaintainSupervise {
  id?: number
  weeklyReportId?: number
  elevatorId?: number
  elevatorName?: string
  superviseDate?: string
  superviseUserName?: string
  content?: string
  remark?: string
  [key: string]: unknown
}

export interface IWeeklyReportDetailParams {
  id: number
}

export interface IWeeklyReportDetailResponse {
  report: IWeeklyReportDetail
  hazards: IWeeklyReportHazard[]
  maintainSupervises: IWeeklyMaintainSupervise[]
}

/** 日检状态：-1 未检，0 草稿，1 已提交 */
export type DailyCheckStatus = -1 | 0 | 1

/** 综合评价：0 无记录，1 正常运行，2 一般隐患，3 重大隐患，4 零风险 */
export type OverallResult = 0 | 1 | 2 | 3 | 4

export interface IDailyDashboardParams {
  checkDate?: string
}

export interface IDailyDashboardSummary {
  elevatorTotal: number
  submittedCount: number
  pendingCount: number
  draftCount: number
  completionRate: number
}

export interface IDailyDashboardElevator {
  elevatorId: number
  elevatorName: string
  elevatorNumber: number
  villageId?: number
  villageName?: string
  /** 负责安全员名称（接口 officer_name） */
  officerName?: string
  dailyCheckId: number
  checkStatus: DailyCheckStatus
  overallResult: OverallResult
}

export interface IDailyDashboardResponse {
  checkDate: string
  summary: IDailyDashboardSummary
  elevators: IDailyDashboardElevator[]
}

export const DAILY_CHECK_STATUS_TEXT: Record<DailyCheckStatus, string> = {
  [-1]: '未检',
  0: '草稿',
  1: '已提交',
}

export const OVERALL_RESULT_TEXT: Record<OverallResult, string> = {
  0: '无记录',
  1: '正常运行',
  2: '一般隐患',
  3: '重大隐患',
  4: '零风险',
}

/** 日管控清单项 UI 展示值 */
export type ChecklistItemResult = '√' | '×'

/** 日管控清单项 API 传值：1=√ 2=× */
export type ChecklistItemResultValue = 1 | 2

export function toChecklistItemResultValue(result: ChecklistItemResult): ChecklistItemResultValue {
  return result === '√' ? 1 : 2
}

export function fromChecklistItemResultValue(value?: number): ChecklistItemResult | '' {
  if (value === 1) return '√'
  if (value === 2) return '×'
  return ''
}

/** 当日综合评价（overall_result） */
export type DailyOverallResult = 1 | 2 | 3 | 4

export const DAILY_OVERALL_OPTIONS: Array<{ value: DailyOverallResult; label: string }> = [
  { value: 1, label: '正常运行' },
  { value: 2, label: '存在一般隐患，已通知维保整改' },
  { value: 3, label: '存在重大隐患，已停用并上报' },
]

export interface IActiveChecklistParams {
  companyId?: number
  templateCode?: string
}

export interface IChecklistInfo {
  id: number
  companyId: number
  templateId: number
  templateCode: string
  versionNo: string
  versionName: string
  effectiveDate: string
  status: number
}

export interface IChecklistItem {
  id: number
  checklistId: number
  seq: number
  area: string
  itemName: string
  standard: string
  resultType: number
  isEnabled: number
}

export interface IActiveChecklistResponse {
  checklist: IChecklistInfo
  items: IChecklistItem[]
}

/** 日检记录详情 - 逐项结果 */
export interface IDailyDetailRecordItem {
  id: number
  dailyCheckId: number
  itemId: number
  result?: ChecklistItemResultValue
  problemDesc?: string
  handleResult?: string
  images?: string[]
}

/** 日检记录详情 record */
export interface IDailyDetailRecord {
  id: number
  companyId?: number
  villageId?: number
  elevatorId?: number
  checkNo?: string
  checkDate?: string
  period?: number
  weather?: string
  /** 记录状态：1 已提交 */
  status?: number
  overallResult?: OverallResult
  inspectorUserId?: number
  directorReviewUserId?: number
  inspectorSignUrl?: string
  directorSignUrl?: string
  checklistId?: number
  remark?: string
  submitTime?: number
  checkinPhotoUrl?: string
}

export interface IDailyDetailParams {
  id: number
}

export interface IDailyDetailResponse {
  record: IDailyDetailRecord
  items: IDailyDetailRecordItem[]
}

/** 日检填报表单项 */
export interface IDailyCheckItemForm {
  itemId: number
  seq: number
  area: string
  itemName: string
  standard: string
  resultType: number
  result: ChecklistItemResult | ''
  /** 不合格（×）时必填备注 */
  itemRemark: string
}

/** 提交日检记录 submitDaily */
export interface ISubmitDailyParams {
  id?: number
  elevatorId: number
  checkDate: string
  items: Array<{ item_id: number; result: ChecklistItemResultValue; remark?: string }>
  /** 当日综合评价：1 正常 2 一般隐患 3 重大隐患 4 零风险 */
  overallResult: DailyOverallResult
  /** 重大隐患时是否停梯：1 是 */
  forceStop?: 1
  /** 安全员签名图片 URL；role_type=3 时必填 */
  inspectorSignUrl?: string
  /** 安全总监/主要负责人签名图片 URL；role_type=1 或 2 时必填 */
  directorSignUrl?: string
  /** 检查照片 URL */
  checkinPhotoUrl?: string
}

export interface ISubmitDailyResponse {
  id?: number
}

/** 保存日检草稿 saveDaily */
export interface ISaveDailyDraftParams {
  id?: number
  elevatorId: number
  checkDate: string
  items?: Array<{ item_id: number; result: ChecklistItemResultValue; remark?: string }>
}

export interface ISaveDailyDraftResponse {
  id?: number
}

/** 周排查报告保存参数 */
export interface IWeeklyReportSaveParams {
  id: number
  summary?: string
  risk_analysis?: string
  next_plan?: string
  director_user_id?: number
  director_sign_url?: string
}

/** 周排查报告保存响应 */
export interface IWeeklyReportSaveResponse {
  id: number
}

/** 月调度纪要状态：0 草稿，1 已提交，2 已签名 */
export type MonthlyMeetingStatus = 0 | 1 | 2

export const MONTHLY_MEETING_STATUS_TEXT: Record<MonthlyMeetingStatus, string> = {
  0: '草稿',
  1: '已提交',
  2: '已签名',
}

export interface IMonthlyMeetingListParams {
  villageId?: number
  year?: number
}

/** 运行统计 */
export interface IMonthlyRunStats {
  elevatorTotal?: number
  normalCount?: number
  hazardCount?: number
  stoppedCount?: number
  [key: string]: unknown
}

/** 隐患治理统计 */
export interface IMonthlyHazardStats {
  total?: number
  majorCount?: number
  generalCount?: number
  closedCount?: number
  pendingCount?: number
  [key: string]: unknown
}

/** 维保评价工单 */
export interface IMonthlyMaintainReviewBill {
  maintainBillId?: number
  isMaintain?: number
  maintTime?: number
  maintEndTime?: number | null
  elevatorId?: number
  elevatorNumber?: number | string
  elevatorName?: string
}

/** 维保评价 */
export interface IMonthlyMaintainReview {
  total?: number
  completed?: number
  bills?: IMonthlyMaintainReviewBill[]
  /** @deprecated 旧字段兼容 */
  score?: number | string
  comment?: string
  content?: string
  issues?: string
  [key: string]: unknown
}

/** 参会人员 */
export interface IMonthlyParticipant {
  name?: string
  role?: string
  userId?: number
  [key: string]: unknown
}

/** 会议决议 / 下月重点 */
export interface IMonthlyTextItem {
  content?: string
  title?: string
  [key: string]: unknown
}

export interface IMonthlyMeetingListItem {
  id: number
  companyId?: number
  villageId?: number
  villageName?: string
  meetingNo?: string
  year?: number
  month?: number
  meetingTime?: number
  location?: string
  hostUserId?: number
  recorderUserId?: number
  status: MonthlyMeetingStatus
  principalSignUrl?: string
  participants?: IMonthlyParticipant[] | string[] | null
  runStats?: IMonthlyRunStats
  hazardStats?: IMonthlyHazardStats
  maintainReview?: IMonthlyMaintainReview
  resolutions?: IMonthlyTextItem[] | string[]
  nextFocus?: IMonthlyTextItem[] | string[]
  summary?: string
  createdBy?: number
  submitTime?: number
  signTime?: number
  addTime?: number
  updateTime?: number
}

export interface IMonthlyMeetingListResponse {
  list: IMonthlyMeetingListItem[]
}

export interface IMonthlyCreateDraftParams {
  villageId: number
  year?: number
  month?: number
}

export interface IMonthlyCreateDraftResponse {
  id: number
}

export interface IMonthlyMeetingDetail extends IMonthlyMeetingListItem {
  isDel?: number
}

export interface IMonthlyMeetingDetailParams {
  id: number
}

export interface IMonthlyMeetingDetailResponse {
  meeting: IMonthlyMeetingDetail
}

export interface IMonthlyMeetingSaveParams {
  id: number
  meeting_time?: number
  location?: string
  host_user_id?: number
  recorder_user_id?: number
  summary?: string
  participants?: IMonthlyParticipant[] | string[]
  run_stats?: IMonthlyRunStats
  hazard_stats?: IMonthlyHazardStats
  maintain_review?: IMonthlyMaintainReview
  resolutions?: IMonthlyTextItem[] | string[]
  next_focus?: IMonthlyTextItem[] | string[]
}

export interface IMonthlyMeetingSaveResponse {
  id: number
}

export interface IMonthlyPrincipalSignParams {
  id: number
  principal_sign_url: string
}

export interface IMonthlyExportResponse {
  fileUrl: string
}
