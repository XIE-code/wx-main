/* 维修列表请求参数 */
export interface IMaintenanceListParams {
  time?: string // 维保日期，格式：2025-01-16
  limit: number // 查询数量
  page: number // 当前页
}

/** 物业端维保工单列表请求参数 */
export interface IPropertyMaintenanceListParams {
  time?: string // 维保日期，支持 Y-m-d 或 Y-m
  type?: 1 | 2 | 3 // 维保状态：1待维保 2已维保 3进行中
  villageId?: number // 小区ID，按绑定电梯收窄
  limit: number
  page: number
}

/* 维修状态类型 */
export type isMaintainType = 1 | 2 | 3 | 4

/* 维修列表返回类型 */
export interface IMaintenanceItem {
  id: number // 维保计划ID
  eleName: string // 电梯名称
  address: string // 地址
  elevatorNumber: string // 电梯编码
  registerCode: string // 电梯注册码
  isMaintain: isMaintainType // 维保状态 1：待维保， 2：已维保 ：3：进行中：4：逾期签到
  isMaintainTan: 0 | 1 // 提交维保记录，0：未提交，1：已提交
  is_property_sign: 0 | 1 // 物业端是否已签，0：未签，1：已签
  isPropertySign: 0 | 1 // 物业端是否已签，0：未签，1：已签
  maintType?: string // 维保类型
  maintTime?: string // 维保日期 Y-m-d
}

/* 维修列表返回类型 */
export interface IMaintenanceListResponse {
  list: IMaintenanceItem[] // 维保计划列表
  count: number
}

/* 维修详情请求参数 */
export interface IMaintenanceDetailParams {
  id: number // 维保计划ID
}

/* 电梯信息 */
export interface IElevatorInfo {
  /** 电梯主键 ID（接口 ele 字段，用于监控、校准等） */
  elevatorId?: number
  elevatorNumber: number // 电梯编码
  name: string // 电梯名称
  villageName: string // 小区名称
  longitude: number // 经度
  latitude: number // 纬度
  address: string // 地址
  varietyType: string // 电梯类型
  companyId: number // 维保公司ID
  registerCode?: string
  /** 出厂编号 */
  factoryCode?: string
}

/* 维保状态类型 */
export type IsMaintainType = 1 | 2 | 3 | 4
export type IsMaintainTanType = 0 | 1
export type IsQualifiedType = 1 | 2 | 0
export type IsCompleteType = 1 | 0
export type IsIdenType = 1 | 0
export type IsOrdersType = 1 | 0
export type IsAuthorityType = 1 | 0

/* 维保基础信息 */
export interface IMaintenanceBasis {
  id: number // 维保计划ID
  maintSn: string // 维保单号
  maintType: string // 维保类型
  signatureImgOne: string // 签名图片1 安全员
  signatureImgTwo: string // 签名图片2 维保员
  signatureImgThree: string // 签名图片3 物业
  isMaintain: IsMaintainType // 维保状态 1：待维保， 2：已维保 ：3：进行中：4：逾期签到
  isMaintainTan: IsMaintainTanType // 提交维保记录 0：未提交，1：已提交
  userName: string // 维保员名称
  qualified: IsQualifiedType // 是否合格 1不合格；2合格；0未审核
  all: number // 总数
  complete: IsCompleteType // 是否完成 1已完成 0未完成
  iden: IsIdenType // 是否签到 1已签到 0未签到
  maintTime: string // 维保时间
  remark: string | null // 备注信息
  maintEndTime: string // 维保完成时间
  isOrders: IsOrdersType // 是否接单 1已接单 0未接单
  isAuthority: IsAuthorityType // 是否有权限
  /** 电梯注册代码（maint_one register_code） */
  registerCode?: string
  /** 出厂编号（maint_one factory_code） */
  factoryCode?: string
  /** 后端下发的物业分享签字凭证（若无可由 property_share_ticket 接口拉取） */
  propertySignToken?: string
}

/* 维保日志时间 */
export interface IMaintenanceLogTime {
  time: string // 记录时间
  type: string // 状态类型
}

/* AI 建议检查项异常次数 */
export interface IAiProposalTimesStat {
  viewName: string // 故障名称（展示用）
  times: number // 出现次数
}

/* AI 建议检查项 */
export interface IAiProposalCheckItem {
  id: number // 检查项ID
  preName: string // 编号（如 A01、B02）
  name: string // 检查项名称
  desc: string // 检查描述
  tag?: string // 标签（如 电气/机械）
  type?: string // 类型（扩展用）
  timesStatList?: IAiProposalTimesStat[] // 异常统计
}

/* 维修详情返回类型 */
export interface IMaintenanceDetailResponse {
  ele: IElevatorInfo // 电梯信息
  basis: IMaintenanceBasis // 维保基础信息
  logTime: IMaintenanceLogTime[] // 维保日志时间
  aiProposalCheckList?: IAiProposalCheckItem[]
}

/* 维保员拉取物业分享签字凭证 */
export interface IPropertyShareTicketParams {
  id: number // 维保单 ID
}

export interface IPropertyShareTicketData {
  signToken: string
}

/* 物业通过分享链接提交签字（免登录，依赖 sign_token） */
export interface IPropertySignatureShareParams {
  id: number // 维保单 ID
  sign_token: string
  image: string // 签名图片 URL（先走 img_upload_share）
}

/** 分享场景检查物业是否已签字 */
export interface IPropertySignatureCheckShareParams {
  id: number // 维保单 ID
  sign_token?: string // 未签字时必填；已签字可不传
}

export interface IPropertySignatureCheckShareData {
  id: number
  title: string
  type: string
  image: string // 签名 URL，未签名为空
  clockinImg?: string
  signed?: boolean
}

/** 分享场景维保明细请求 */
export interface IMaintenanceProjectShareParams {
  id: number // 维保单 ID
  sign_token?: string // 未签字时必填；已签字可不传
}

/** 分享场景维保明细项 */
export interface IMaintenanceProjectShareItem {
  pillId: number
  /** 1完成；2未处理；3已处理并更换零件；4没有该项 */
  pillType: 1 | 2 | 3 | 4
  pillRemark: string
  projectContent: string
  projectSyn: string
}

export interface IMaintenanceProjectShareData {
  list: IMaintenanceProjectShareItem[]
}

/* 电梯定位校准（上传当前经纬度更新电梯坐标） */
export interface ICalibrateAddressParams {
  elevator_id: number
  longitude?: number
  latitude?: number
}

/* 维保签到请求参数 */
export interface IMaintenanceSignInParams {
  id: number // 维保单ID
  is_qan: 1 | 0 // 是否签到，1：已签到，0：未签到
}

/* 维保签到返回类型 */
export type IMaintenanceSignInResponse = any

/* 维保订单签字请求参数 */
export interface IMaintenanceSignatureParams {
  id: number // 维保单ID
  type: 1 | 2 | 3 // 人员类型，1：安全员，2：维保员，3：物业
  image: string // 签名图片
  clockin_img?: File // 维保现场打卡图片
  remark?: string // 备注，可选
}

/* 维保订单签字响应体 */
export interface IMaintenanceSignatureResponse {
  id: number // 维保单ID
  title: string // 人员类型名称
  type: 1 | 2 | 3 // 人员类型，1：安全员，2：维保员，3：物业
  image: string // 签名URL
}

// 今日故障记录统计请求参数
export interface ITodayFaultRecordParams {
  id?: number // 电梯ID，单处查询单台电梯时才需要传值
}

// 今日故障记录统计业务数据
export interface ITodayFaultRecordData {
  fault_count: number // 故障出现次数
  fault_syn: string // 故障描述
  fault_start_time: string // 故障时间
  first_fault_time: string // 首次出现时间
}

// 今日故障记录统计响应结果
export interface ITodayFaultRecordResponse {
  message: string // 返回信息
  content: string // 返回信息
  msg: string // 返回信息
  code: string // 返回信息
  data: ITodayFaultRecordData // 业务数据
}

/* 电梯故障处理请求参数 */
export interface IMaintenanceFaultParams {
  // 这里假设请求参数为空，你可根据实际情况补充
}

/* 故障列表项类型 */
export interface IMaintenanceFaultListItem {
  fault_code: string // 故障代码
  fault_syn: string // 故障描述
  fault_start_time: string // 故障时间
  repair_type: '0' | '1' | '2' | '3' | '4' | '5' | '6' // 电梯维修状态,0:待审核;1待接警;2:待处理;3:到达现场处理中;4:维修完成;5误报确认;6自动修复
}

/* 电梯故障处理业务数据 */
export interface IMaintenanceFaultData {
  list: IMaintenanceFaultListItem[] // 故障列表
  count: number // 统计数量
}

/* 电梯故障处理返回类型 */
export interface IMaintenanceFaultResponse {
  message: string // 返回信息
  content: string // 返回信息
  msg: string // 返回信息
  code: string // 返回信息
  data: IMaintenanceFaultData // 业务数据
}

/** 请求参数接口 */
export interface ILiftWarningFeedbackParams {
  trouble_id: number
  status: number // 反馈状态:0未反馈，1正常，2修复后正常，
  remark?: string // 反馈备注，反馈状态为异常时必填
}

/** 响应数据接口（通用结构） */
export interface ILiftWarningFeedbackResponse<T = any> {
  code: number
  message: string
  data: T
}
/**
 * 维保计划详情请求参数
 */
export interface IMaintenanceDetailParams {
  id: number // 维保计划ID
}

/**
 * 电梯信息（响应中的 ele）
 */
export interface IMaintenanceElevatorInfo {
  elevatorNumber: number // 电梯编码
  name: string // 电梯名称
  villageName: string // 小区名称
  longitude: number // 经度
  latitude: number // 纬度
  address: string // 地址
  varietyType: string // 电梯类型
  companyId: number // 维保公司ID
  /** 电梯主键 ID（用于监控、校准等） */
  elevatorId?: number
  /** 电梯注册代码 */
  registerCode?: string
  /** 出厂编号 */
  factoryCode?: string
}

/**
 * 状态记录
 */
export interface IMaintenanceLogTime {
  time: string // 记录时间
  type: string // 状态类型
}

/**
 * 维保信息（响应中的 basis）
 */
export interface IMaintenanceBasis {
  id: number // 维保计划ID
  maintSn: string // 维保单号
  maintType: string // 维保类型
  signatureImgOne: string // 签名图片1 安全员
  signatureImgTwo: string // 签名图片2 维保员
  signatureImgThree: string // 签名图片3 物业
  isMaintain: IsMaintainType // 维保状态 1：待维保， 2：已维保 ：3：进行中：4：逾期签到
  isMaintainTan: IsMaintainTanType // 提交维保记录 0：未提交，1：已提交
  userName: string // 维保员名称
  qualified: IsQualifiedType // 是否合格 1不合格；2合格；0未审核
  all: number // 总数
  complete: IsCompleteType // 是否完成 1已完成 0未完成
  iden: IsIdenType // 是否签到 1已签到 0未签到
  maintTime: string // 维保时间
  remark: string | null // 备注信息
  maintEndTime: string // 维保完成时间
  isOrders: IsOrdersType // 是否接单 1已接单 0未接单
  isAuthority: IsAuthorityType // 是否有权限
  /** 电梯注册代码（maint_one register_code） */
  registerCode?: string
  /** 出厂编号（maint_one factory_code） */
  factoryCode?: string
  /** 后端下发的物业分享签字凭证（若无可由 property_share_ticket 接口拉取） */
  propertySignToken?: string
  /** 维保项目列表（从 maint_one 接口返回） */
  projectList?: IMaintenanceProjectItem[]
}

/**
 * 维保项目项
 */
export interface IMaintenanceProjectItem {
  pill_id: number // 项目ID
  pill_type: 0 | 1 // 0: 待检查, 1: 已完成
  pill_remark: string | null // 备注
  project_content: string // 项目内容
  project_syn: string // 项目标准
}

/**
 * 维保计划详情响应
 */
export interface IMaintenanceDetailResponse {
  message: string
  content: string
  msg: string
  code: string
  data: {
    ele: IMaintenanceElevatorInfo // 电梯信息
    basis: IMaintenanceBasis // 维保信息
    logTime?: IMaintenanceLogTime[] // 维保日志时间
    aiProposalCheckList?: IAiProposalCheckItem[] // AI建议检查项
  }
}
/**
 * 维保明细 - 维保项目项
 */
export interface IMaintenanceProjectItem {
  /** 维保明细ID */
  pill_id: number
  /** 维保项目完成状态：1完成；2未处理；3已处理并更换零件；4没有该项 */
  pill_type: 1 | 2 | 3 | 4
  /** 维保项目备注 */
  pill_remark: string | null
  /** 维保项目名称 */
  project_content: string
  /** 维保备注信息/标准 */
  project_syn: string
}

/**
 * 维保明细请求参数
 */
export interface IMaintenanceProjectParams {
  /** 维保单ID */
  maint_id: number
}

/**
 * 维保明细响应数据
 */
export interface IMaintenanceProjectResponse {
  code: number
  message: string
  data: {
    list: IMaintenanceProjectItem[]
  }
}
/**
 * 调整维保计划时间 - 请求参数
 */
export interface IUpdatePlanTimeParams {
  /** 维保计划/维保单ID */
  id: number
  /** 新的计划维保时间，格式：Y-m-d、Y-m-d H:i:s 或时间戳 */
  maint_time: string
  /** 维保间隔天数；不传则使用维保计划当前间隔，默认15天 */
  intervals?: number
}

/**
 * 调整维保计划时间 - 响应数据
 */
export interface IUpdatePlanTimeData {
  /** 维保单ID */
  id: number
  /** 修改前的计划时间 Y-m-d H:i:s */
  old_time: string
  /** 修改后的计划时间 Y-m-d H:i:s */
  new_time: string
  /** 本次使用的维保间隔天数 */
  intervals: number
  /** 同步更新的后续排班数量 */
  updated_count: number
  /** 提示信息 */
  message: string
}

/**
 * 调整维保计划时间 - 响应结果
 */
export interface IUpdatePlanTimeResponse {
  /** 业务代码 */
  code: number
  /** 业务信息 */
  message: string
  /** 业务数据 */
  data: IUpdatePlanTimeData
}
// 在 type.ts 中添加

/**
 * 分享场景物业批量签字 - 请求参数
 */
export interface IPropertySignatureBatchShareParams {
  /** 维保单ID列表，同一张签名写入这些工单；须包含签发凭证对应的工单 */
  ids: number[]
  /** 分享凭证，须与 ids 中某一工单匹配 */
  sign_token: string
  /** 签名图片相对路径，与 img_upload_share 一致 */
  image: string
  /** 物业备注 three_remark，写入本次全部工单 */
  remark?: string
}

/**
 * 分享场景物业批量签字 - 失败明细
 */
export interface IPropertySignatureBatchFailItem {
  /** 维保单ID */
  id: number
  /** 失败原因 */
  reason: string
}

/**
 * 分享场景物业批量签字 - 响应数据
 */
export interface IPropertySignatureBatchShareData {
  /** 本次使用的签名路径 */
  image: string
  /** 签字成功数量 */
  success_count: number
  /** 失败数量 */
  fail_count: number
  /** 签字成功的维保单ID列表 */
  success_ids: number[]
  /** 失败明细，元素含 id、reason */
  failed: IPropertySignatureBatchFailItem[]
}

/**
 * 分享场景物业批量签字 - 完整响应
 */
export interface IPropertySignatureBatchShareResponse {
  code: number
  message: string
  data: IPropertySignatureBatchShareData
}

/**
 * 查询维保计划可调整日期范围 - 请求参数
 */
export interface IGetPlanTimeRangeParams {
  /** 维保计划/维保单ID */
  id: number
}

/**
 * 查询维保计划可调整日期范围 - 响应数据
 */
export interface IGetPlanTimeRangeResponse {
  /** 当前维保单ID */
  id: number
  /** 当前计划日期 Y-m-d */
  current_date: string
  /** 前一次维保单ID，无则为null */
  prev_id: number | null
  /** 前一次维保计划日期 Y-m-d，无则为null */
  prev_date: string | null
  /** 可选开始日期 Y-m-d，无前一次计划则为null */
  min_date: string | null
  /** 可选结束日期 Y-m-d，无前一次计划则为null */
  max_date: string | null
  /** 与前一次计划的最大间隔天数 */
  max_interval_days: number
  /** 是否存在前一次维保计划 */
  has_prev: boolean
  /** 当前计划是否允许调整时间 */
  can_adjust: boolean
  /** 提示信息 */
  message: string
}
