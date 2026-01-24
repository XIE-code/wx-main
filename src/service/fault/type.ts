/** 部件列表请求头类型 */
export interface IComponentListHeader {
  /** 身份令牌Token */
  token: string
}

/** 部件信息类型 */
export interface IComponentItem {
  /** 部件ID */
  id: number
  /** 部件编码 */
  code: string
  /** 部件名称 */
  name: string
  /** 部件描述 */
  description: string
}

/** 部件列表响应体类型 */
export interface IComponentListResponse {
  /** 业务代码 */
  code: string
  /** 业务信息 */
  message: string
  /** 业务数据 */
  data: IComponentItem[]
}

/** 故障详情请求参数类型 */
export interface IFaultDetailRequestParams {
  /** 部件ID */
  component_id: number
}

/** 故障详情响应数据类型 */
export interface IComponentItem {
  /** 故障ID */
  id: number
  /** 故障编码 */
  code: string
  /** 故障名称 */
  title: string
  /** 所属部件ID */
  component_id: number
  /** 故障描述 */
  description: string
  /** 故障维修建议 */
  suggest: string
}

/** 提交故障分析响应体类型 */
export interface ISaveAnalyzeResponse {
  /** 业务代码 */
  code: number
  /** 业务信息 */
  message: string
  /** 业务数据 */
  data: ISaveAnalyzeResponseData
}
/** 提交故障分析响应数据类型 */
export interface ISaveAnalyzeResponseData {
  /** 是否创建模板 */
  template_created: boolean
  /** 模板ID */
  detection_id: number
}

/** 提交故障分析请求体类型 */
export interface ISaveAnalyzeRequest {
  /** 部件ID */
  component_id: number
  /** 故障成因ID */
  cause_id: number
  /** 抖动方向 */
  direction_code: string
  /** 简要说明 */
  note: string
  /** 新增模板，默认值：1 */
  save_template?: number
  /** 更新模板，默认值：1 */
  update_template?: number
  /** 电梯ID */
  elevator_id: number
  /** 数据url */
  s_url: string
}

/** 匹配故障分析模板body */
export interface IExtendedSaveAnalyzeRequest {
  /** 电梯ID */
  elevator_id: number
  /** 数据url */
  s_url: string
}

/** 匹配故障分析模板body */
export interface IExtendedSaveAnalyzeResponseData {
  /** 模板ID */
  template_id: number
  /** 模板名称 */
  template_name: string
  /** 部件名称 */
  component_name: string
  /** 故障名称 */
  cause_title: string
  /** 匹配数据相似度 */
  similarity: number
  /** 故障维修建议 */
  suggestion: string
}

/** 匹配故障分析模板body */
export interface IExtendedSaveAnalyzeResponse {
  /** 业务代码 */
  code: number
  /** 业务信息 */
  message: string
  /** 业务数据 */
  data: IExtendedSaveAnalyzeResponseData
}
