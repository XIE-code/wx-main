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
export const maintenanceListApi = '/maint/main_order' // 维保工单列表
export const maintenanceFaultListApi = '/maint/fault_order' // 维保工单列表
export const maintenanceSignInApi = '/maint/sign_in' // 维保签到
export const maintainerLocationApi = '/maintainerLocation' // 维保人员实时位置上报
export const maintainerListApi = '/maintainerLocation/maintainer_list' // 维保人员列表（企业端）
export const maintainerRealtimeLocationsApi = '/maintainerLocation/realtime_locations' // 每人最新一条实时定位
export const TodayMaintenanceApi = '/maint/fault_today' // 今日维保清单

export const liftWarningDetailApi = '/earlyWarning/infoList' // 电梯预警记录详情列表
export const liftWarningAccelerationApi = '/earlyWarning/accelInfo' // 电梯预警记录加速度数据

export const annualAuditListApi = '/schedule/schedule_order' // 年审工单列表
export const liftWarningEffectApi = '/maint/getQSReport' // 电梯预警记录效果数据
export const liftWarningFeedbackApi = '/earlyWarning/feedback' // 电梯预警记录反馈

export const liftReportApi = '/repair/create' // 电梯维修单申请
export const liftReportListApi = '/repair/getList' // 电梯维修单列表获取
export const liftReportDetailApi = '/repair/getInfo' // 电梯维修单详情获取
export const liftReportUpdateApi = '/repair/updateStatus' // 电梯维修单提交审核（更新）
export const liftReportGetLogsApi = '/repair/getLogs' // 电梯维修单审核记录

export const faultListApi = '/manualAnalyze/components' // 故障部件列表
export const faultFailureListApi = '/manualAnalyze/causes' // 故障部件故障列表
export const faultAnalysisApi = '/manualAnalyze/saveAnalyze' // 提交故障分析
export const faultAnalysisTemplateApi = '/manualAnalyze/analyze' // 匹配故障分析模板
