export const loginApi = '/login/login' // 登录
export const breakdownCodeApi = '/maint/fault_code' // 故障代码

export const liftListApi = '/lift/list_info' // 电梯列表
export const liftGetRunApi = '/lift/get_run' // 电梯监控-运行与统计-累加数据
export const liftPushTroubleApi = '/lift/pushtrouble' // 电梯预警记录
export const liftAddApi = '/lift/lift_add' // 新增电梯
export const liftOneInfoApi = '/lift/one_info' // 电梯详情
export const liftGetFloorApi = '/lift/get_floor' // 获取电梯楼层

export const knowledgeCategoryListApi = '/knowledge/categorylist' // 知识库类目表
export const knowledgeDocumentListApi = '/knowledge/documentList' // 知识库文件列表

export const maintenanceFaultInfoApi = '/maint/fault_info' // 电梯故障记录
export const maintenanceMaintInfoApi = '/maint/maint_info' // 电梯维保记录
export const maintenanceDetailApi = '/maint/maint_one' // 维保计划详情
export const maintenanceImgUploadApi = '/maint/img_upload' // 图片上传接口
export const maintenanceSignatureApi = '/maint/signature' // 维保订单签字
/** 维保员获取「物业分享签字」一次性凭证（需登录） */
export const maintenancePropertyShareTicketApi = '/maint/property_share_ticket'
/** 物业免登录上传签字图片，请求头携带 share-token: {sign_token} */
export const maintenanceImgUploadShareApi = '/MaintShare/img_upload_share'
/** 物业免登录提交签字（body 含 id、sign_token、image 图片 URL） */
export const maintenanceSignatureShareApi = '/MaintShare/signature_share'
/** 分享场景判断是否已物业签字 */
export const maintenanceSignatureCheckShareApi = '/MaintShare/signature_check_share'
/** 分享场景维保明细 */
export const maintenanceMainProjectShareApi = '/MaintShare/get_main_project_share'
export const maintenanceBatchSignatureApi = '/maintShare/signature_batch_share' // 分享场景物业批量签字
export const maintenanceListApi = '/maint/main_order' // 维保工单列表
/** 物业端维保工单列表（按74号令绑定电梯） */
export const propertyMaintenanceListApi = '/maint/property_main_order'
export const maintenanceFaultListApi = '/maint/fault_order' // 维保工单列表
export const maintenanceSignInApi = '/maint/sign_in' // 维保签到
export const mainDetailApi = '/maint/maint_one' // 维保计划详情
export const mainProjectApi = '/maint/get_main_project' // 维保工单维保明细
export const maintenanceCalibrateAddressApi = '/maint/calibrate_address' // 电梯经纬度校准（当前定位上传）
export const maintainerLocationApi = '/maintainerLocation' // 维保人员实时位置上报
export const maintainerListApi = '/maintainerLocation/maintainer_list' // 维保人员列表（企业端）
export const maintainerRealtimeLocationsApi = '/maintainerLocation/realtime_locations' // 每人最新一条实时定位
export const TodayMaintenanceApi = '/maint/fault_today' // 今日维保清单

export const maintenanceAdjustPlanTimeApi = '/maint/update_plan_time' // 维保工单调整计划时间

export const maintenanceGetPlanTimeRangeApi = '/maint/get_plan_time_range' // 查询维保计划可调整日期范围

export const liftWarningDetailApi = '/earlyWarning/infoList' // 电梯预警记录详情列表
export const liftWarningAccelerationApi = '/earlyWarning/accelInfo' // 电梯预警记录加速度数据

export const annualAuditListApi = '/schedule/schedule_order' // 年审工单列表
export const liftWarningEffectApi = '/maint/getQSReport' // 电梯预警记录效果数据
export const liftWarningFeedbackApi = '/earlyWarning/feedback' // 电梯预警记录反馈

// 维保微信单全流程
export const liftReportApi = '/repair/create' // 电梯维修单申请
export const liftReportListApi = '/repair/getList' // 电梯维修单列表获取
export const liftReportDetailApi = '/repair/getInfo' // 电梯维修单详情获取
export const liftReportUpdateApi = '/repair/updateStatus' // 电梯维修单提交审核（更新）
export const liftReportGetLogsApi = '/repair/getLogs' // 电梯维修单审核记录
export const liftReportStatusDictApi = '/repair/getStatusMap' // 状态字典
export const liftReportApplyApi = '/repair/apply' // 维保人员/文员发起申请
export const liftReportApproveApi = '/repair/leaderAudit' // 小组长审核
export const liftReportQuoteApi = '/repair/clerkQuote' // 文员提交报价（含配件明细）
export const liftReportRejectApi = '/repair/clerkReject' // 文员驳回
export const liftReportConfirmApi = '/repair/maintainerDecision' // 维保人员确认与业主沟通结果
export const liftApplyApi = '/repair/clerkSaveProcurement' // 文员填写采购/配件申请说明
export const liftArriveApi = '/repair/clerkPartsArrived' // 文员确认配件已到货
export const liftCompleteApi = '/repair/maintainerCompleteInstall' // 维保人员确认安装完成并结案

export const faultListApi = '/manualAnalyze/components' // 故障部件列表
export const faultFailureListApi = '/manualAnalyze/causes' // 故障部件故障列表
export const faultAnalysisApi = '/manualAnalyze/saveAnalyze' // 提交故障分析
export const faultAnalysisTemplateApi = '/manualAnalyze/analyze' // 匹配故障分析模板

/** 物业安全员 - 日管控看板 */
export const safetyDailyDashboardApi = '/safety/getDailyDashboard'
/** 物业安全员 - 获取日管控清单 */
export const safetyActiveChecklistApi = '/safety/getActiveChecklist'
/** 物业安全员 - 保存日检草稿 */
export const safetySaveDailyApi = '/safety/saveDaily'
/** 物业安全员 - 提交日检记录 */
export const safetySubmitDailyApi = '/safety/submitDaily'
/** 物业安全员 - 日检记录详情 */
export const safetyGetDailyDetailApi = '/safety/getDailyDetail'
/** 物业安全员 - 周排查列表 */
export const safetyWeeklyInspectionListApi = '/safetyWeekly/getList'
/** 物业安全员 - 新建周排查草稿 */
export const safetyWeeklyInspectionCreateDraftApi = '/safetyWeekly/createDraft'
/** 保存周排查报告（编辑内容） */
export const safetyWeeklyInspectionSaveApi = '/safetyWeekly/save'
/** 提交周排查报告 */
export const safetyWeeklyInspectionSubmitApi = '/safetyWeekly/submit'
/** 物业安全员 - 周排查详情 */
export const safetyWeeklyInspectionDetailApi = '/safetyWeekly/getDetail'
/** 物业安全员 - 周排查隐患处理 */
export const safetyWeeklyHandleHazardApi = '/safetyWeekly/handleHazard'

/** 物业安全员 - 月调度纪要列表 */
export const safetyMonthlyScheduleListApi = '/safetyMonthly/getList'
/** 物业安全员 - 月调度纪要详情 */
export const safetyMonthlyScheduleDetailApi = '/safetyMonthly/getDetail'
/** 物业安全员 - 新建月调度草稿 */
export const safetyMonthlyScheduleCreateDraftApi = '/safetyMonthly/createDraft'
/** 物业安全员 - 自动汇总月调度 */
export const safetyMonthlyScheduleAutoFillApi = '/safetyMonthly/autoFill'
/** 物业安全员 - 保存月调度纪要 */
export const safetyMonthlyScheduleSaveApi = '/safetyMonthly/save'
/** 物业安全员 - 提交月调度纪要 */
export const safetyMonthlyScheduleSubmitApi = '/safetyMonthly/submit'
/** 物业安全员 - 主要负责人签名确认 */
export const safetyMonthlySchedulePrincipalSignApi = '/safetyMonthly/principalSign'
/** 物业安全员 - 导出月调度会议纪要 */
export const safetyMonthlyScheduleExportApi = '/safetyMonthly/exportMeeting'
/** 物业安全员 - 月调度与培训待办提醒 */
export const safetyMonthlyScheduleRemindersApi = '/safetyMonthly/getReminders'

export const AlgorithmDiagnosisApi = '/algorithm/Algorithm/result' // 获取诊断结果
