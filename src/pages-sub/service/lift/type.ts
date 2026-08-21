/* 故障代码请求参数 */
export interface IBreakdownCodeParams {
  devices_id: string // 故障类型ID
}

/* 故障代码返回类型 */
export interface IBreakdownCodeResponse {
  devicesId: string // 故障型号ID
  fId: string // 故障代码ID
  eCode: string // 故障编码
  faultId: string // 故障类型ID
  syn: string // 备注信息
  solve: string // 解决办法
  fault: string // 故障描述
}

/* 电梯列表请求参数 */
export interface ILiftListParams {
  village_id?: number // 小区id；可为空
  lift_name?: string // 电梯名字；可为空
  limit: string // 单页展示数量
  page?: string // 分页页码
  state?: string // 0:离线 1:在线 2:正常 3:故障
  mode: string // 0:全部 1:电梯 2:扶梯 3:自动人行道
  groupId?: number // 设备分组ID；可为空
  group_id?: number // 设备分组ID；可为空
}

/* 电梯列表返回类型 */
export interface ILiftListResponse {
  elevatorId?: number // 电梯ID
  system?: number // 系统类型
  registerCode?: string // 电梯注册码
  name?: string // 名称
  elevatorNumber?: number // 电梯编码
  address?: string // 地址
  isOnline?: string // 是否在线
  realname?: string // 姓名
  phone?: number // 电话
  serverIp?: string // 服务器IP
  longitude?: number // 经度
  latitude?: number // 纬度
  elevatorCount?: number // 电梯数量
  companyName?: string // 公司名称
  groupId?: number // 设备分组ID
  villageName?: string // 小区名称
  villageId?: number // 小区ID
}

/* 电梯运行信息请求参数 */
export interface ILiftGetRunParams {
  code: string // 电梯编码
}

/* 电梯运行信息返回类型 */
export interface ILiftGetRunResponse {
  elevatorId: number // 电梯编码
  rTimes: number // 运行次数
  rDuration: number // 运行时间
  rDistance: number // 运行距离
  oTimes: number // 开门次数
  eDuration: number // 故障时间
  serialNumber: number // 序列号
}

/* 电梯预警记录请求参数 */
export interface ILiftPushTroubleParams {
  tid: string // 业务识别id，每次请求不重复
  troubleCode: string // 故障隐患编码
  troubleName: string // 故障隐患名称
  datas?: Array<{
    name: string // 运行名 = 运行时间[yyyyMMddHHmmss]+声音位置+楼层
    surl: string // 声音数据下载地址 = http://***
    aurl: string // 加速度数据下载地址 = http://***
  }> // 故障声音详情
}

/* 电梯预警记录返回类型 */
export interface ILiftPushTroubleResponse {
  tid: string // 业务识别id，来自请求数据
}

/* 新增电梯信息请求参数 */
export interface ILiftAddParams {
  name: string // 电梯名称
  register_code?: string // 出厂编码
  devices_id?: string // 设备代码
  floor?: string // 层
  station?: number // 站
  door?: number // 门
  load?: string // 载重
  speed?: string // 速度
}

/* 新增电梯信息返回类型 */
export type ILiftAddResponse = any

/* 单个电梯详细信息请求参数 */
export interface ILiftOneInfoParams {
  elevator_id: number // 电梯ID
  is_archives: 1 | 0 // 查询类型，1：查询详细，0：查询简单信息
}

/* 单个电梯详细信息响应体 */
export interface ILiftOneInfoResponse {
  elevatorId: number // 电梯ID
  elevatorNumber: number // 电梯编号
  registerCode: string // 特种设备号
  name: string // 电梯名称
  station: string // 层站数
  speed: string // 电梯速度
  load: number // 载重
  userId1: string // 维保人员名称
  isOnline?: string // 是否在线
  system?: number // 系统类型：1=二进制MQTT(monitor/view)，3=JSON MQTT(status/)
}

/* 获取楼层信息请求参数 */
export interface ILiftGetFloorParams {
  id: number // 电梯ID
  ele_unmber: number // 电梯编号
}

/* 单个楼层信息 */
export interface IFloorInfo {
  showFloor: string // 显示楼层
  eleUnmber: number // 电梯编码
  mqttFloor: number // mqtt楼层
  actualFloor: number // 实际楼层
}

/* 获取楼层信息响应体 */
export interface ILiftGetFloorResponse {
  list: IFloorInfo[] // 电梯楼层信息列表
}

/* 电梯预警记录详情列表请求参数 */
export interface IEarlyWarningInfoListParams {
  register_code: string // 电梯注册代码
  trouble_code: string // 预警代码
}

/* 电梯预警记录详情列表单条业务数据 */
export interface IEarlyWarningInfoListItem {
  time: string // 预警最近出现时间
  direction: string // 预警出现位置
  range: string // 预警出现楼层范围
  audioUrl: string // 预警音频URL
  fileUrl: string // 预警加速度数据URL
}

/* 电梯预警记录详情列表响应数据 */
export interface IEarlyWarningInfoListResponse {
  code: string // 返回信息
  data: IEarlyWarningInfoListItem[] // 业务数据
}

/* 电梯预警记录加速度数据请求参数 */
export interface IEarlyWarningAccelInfoParams {
  fileUrl: string // 预警加速度数据URL
}

/* 电梯预警记录加速度数据单条业务数据 */
export interface IEarlyWarningAccelInfoItem {
  timestamps: string // 出现时间点
  accelerations: {
    x: number // X 轴加速度
    y: number // Y 轴加速度
    z: number // Z 轴加速度
  } // xyz 加速度数据
}

/* 电梯预警记录加速度数据响应数据 */
export interface IEarlyWarningAccelInfoResponse {
  code: string // 返回信息
  data: IEarlyWarningAccelInfoItem[] // 业务数据
}

/* 电梯效果 */
export interface IEarlyWarningEffectInfoResponse {
  id: number // id
}

// 定义返回的单个数据项（每个电梯的预警数据）
export interface IVerticalDataChartItem {
  liftId: number // 电梯ID
  planId: number // 计划ID
  type: number // 数据类型（如：1 为垂直数据，2 为开关门数据）
  date: string // 日期
  normalCount: number // 正常次数
  errCount: number // 错误次数
  errRatio: number // 错误比例
}
export interface IDataChartItem {
  liftId: number // 电梯ID
  planId: number // 计划ID
  type: number // 数据类型（如：1 为垂直数据，2 为开关门数据）
  date: string // 日期
  normalCount: number // 正常次数
  errCount: number // 错误次数
  errRatio: number // 错误比例
}

// 定义返回的数据结构
export interface IEffectInfoResponse {
  success: boolean
  msg: string | null
  code: number
  data: {
    planId: number // 计划ID
    star: number // 星级评分
    evaluationStatus: number // 评估状态
    maintenanceDate: string // 维保日期
    verticalDataChart: IDataChartItem[] // 垂直数据图表数据
    ocDoorDataChart: IDataChartItem[] // 开关门数据图表数据
  }
}

/* 电梯维修单申请请求参数 */
export interface ReportParams {
  elevator_id: number // 电梯id
  reason: string // 申请原因
  part_name?: string // 零件名称
  part_img?: any // 现场附图
}

/* 电梯维修单申请返回类型 */
/* 电梯维修单申请返回类型 */
export interface ILiftReportResponse {
  /** 接口是否成功（根据 code 判断，也可以直接返回 true/false） */
  message: string // "SUCCESS"
  content: string // "维修单提交成功"
  msg: string // 同 content
  code: string // "1"  (如果后端返回字符串，就保持 string)

  data: {
    /** 电梯 id */
    elevator_id: string
    /** 提交用户 id */
    user_id: number
    /** 配件名称 */
    part_name: string
    /** 配件图片 URL（可能为空字符串） */
    part_img: string | File
    /** 申请原因 */
    reason: string
    /** 状态码 */
    status: number
    /** 创建时间 */
    create_time: string
    /** 更新时间 */
    update_time: string
    /** 维修单 id */
    id: number
  }
}

/* 电梯维修单列表请求参数 */
export interface ILiftReportListParams {
  page: number // 页数
  limit: string // 数量
}

/* 电梯维修单列表单条数据 */
export interface ILiftReportListItem {
  id: number // 维修单ID
  elevator_id: number // 电梯ID
  user_id: number // 申请人ID
  part_name: string // 配件名称
  part_img: string // 现场附图
  reason: string // 维修单申请原因
  status: number // 当前状态：0待组长审核 1组长通过 2驳回 3文员处理完成
  elevator_name: string // 电梯名称
}

/* 电梯维修单列表返回数据 */
export interface ILiftReportListResponse {
  code: number // 业务代码
  message: string // 业务信息
  data: {
    total: number // 总数
    page: number // 当前页数
    limit: number // 查询数量
    list: ILiftReportListItem[] // 维修单列表
  }
}

// 请求体
export interface ILiftReportDetailRequest {
  order_id: number
}

// 响应体
export interface ILiftReportDetailResponse {
  code: number
  message: string
  data: {
    total: number
    page: number
    limit: number
    id: number
    elevator_id: number
    user_id: number
    part_name: string
    part_img: string
    reason: string
    status: number
    elevator_name: string
    realname: string
  } | null
}

// ---------- 提交审核（更新）接口的类型 ----------

export interface ILiftReportUpdateRequest {
  order_id: number
  status: number // 0 = 驳回，1 = 通过
  reject_reason?: string // 驳回原因；当 status = 0 时必填
}

export interface ILiftReportUpdateResponse {
  code: number
  message: string
  data: any // 可根据后台返回结构改为具体类型
}

// ---------- 电梯维修单审核记录接口的类型 ----------
export interface ILiftReportGetLogsRequest {
  order_id: number
}

export interface ILiftReportGetLogsResponse {
  code: number
  message: string
  data: ILiftReportAuditLogItem[]
}

export interface ILiftReportAuditLogItem {
  id: number
  order_id: number
  user_id: number
  realname: string
  level: number
  level_name: string
  actions_status: number
  status_text: string
  reject_reason: string | null
  create_time: string
}

// ---------- 获取诊断结果接口的类型 ----------
export interface IGetAlgorithmResultRequest {
  /** 远端任务ID */
  task_id: string
}

export interface IAlgorithmResultData {
  [key: string]: any
}

export interface IGetAlgorithmResultResponse {
  code: number
  message: string
  data: IAlgorithmResultData
}
