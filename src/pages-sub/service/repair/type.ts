/* ============ 维保人员/文员发起维修单申请 ============ */
/* 发起维修单申请 - 请求参数 */
export interface IRepairApplyParams {
  elevator_id: number // 电梯ID
  fault_desc?: string // 故障/申请说明；兼容旧参数 reason
  part_desc?: string // 拟更换配件说明；兼容旧参数 part_name
  part_img?: string // 现场附图URL；也可 multipart 上传字段 part_img
  repair_id?: number // 关联故障单
}

/* 发起维修单申请 - 响应数据 */
export interface IRepairApplyResponse {
  code: number // 业务代码
  message: string // 业务信息
  data: {
    id: number // 维修单ID
    // 其他返回字段根据实际接口补充
  }
}

/* ============ 获取维修单状态字典 ============ */
/* 获取维修单状态字典 - 请求参数（无需参数） */
export interface IGetRepairStatusMapParams {
  // 该接口无需请求参数，只需 token
}

/* 获取维修单状态字典 - 响应数据 */
export interface IGetRepairStatusMapResponse {
  code: number // 业务代码
  message: string // 业务信息
  data: {
    [key: string]: string // 状态字典，key为状态码，value为状态名称
  }
}

/* 小组长审核 - 请求参数 */
export interface IRepairLeaderAuditParams {
  id: number // 流程ID；兼容旧参数 order_id
  pass: number // 1通过 0驳回；兼容旧参数 status
  reject_reason?: string // 驳回原因（当 pass=0 时必填）
}

/* 小组长审核 - 响应数据 */
export interface IRepairLeaderAuditResponse {
  code: number // 业务代码
  message: string // 业务信息
  data: object // 业务数据
}

/* ============ 配件明细项 ============ */
export interface IRepairPartItem {
  part_name: string // 配件名称
  qty: number // 数量
  unit_price: number // 单价
}

/* ============ 文员提交报价 ============ */
/* 文员提交报价 - 请求参数 */
export interface IRepairClerkQuoteParams {
  id: number // 维修单ID
  need_fee: number // 是否涉及收费配件 0否 1是
  quote_amount?: string // 报价金额
  quote_remark?: string // 报价备注
  parts?: IRepairPartItem[] | string // 配件明细，可为 JSON 字符串
}

/* 文员提交报价 - 响应数据 */
export interface IRepairClerkQuoteResponse {
  code: number // 业务代码
  message: string // 业务信息
  data: object // 业务数据
}

/* ============ 文员驳回维修单 ============ */
/* 文员驳回 - 请求参数 */
export interface IRepairClerkRejectParams {
  id: number // 维修单ID
  reject_reason: string // 驳回原因
}

/* 文员驳回 - 响应数据 */
export interface IRepairClerkRejectResponse {
  code: number // 业务代码
  message: string // 业务信息
  data: object // 业务数据
}

/* ============ 维保人员确认与业主沟通结果 ============ */
/* 维保人员确认 - 请求参数 */
export interface IRepairMaintainerDecisionParams {
  id: number // 维修单ID
  continue: number // 1继续 0不继续
  owner_decision_note?: string // 业主沟通备注（不继续时建议填写原因）
}

/* 维保人员确认 - 响应数据 */
export interface IRepairMaintainerDecisionResponse {
  code: number // 业务代码
  message: string // 业务信息
  data: object // 业务数据
}

/* ============ 文员填写采购/配件申请说明 ============ */
/* 文员填写采购说明 - 请求参数 */
export interface IRepairClerkSaveProcurementParams {
  id: number // 维修单ID
  procurement_note: string // 采购/配件申请说明
}

/* 文员填写采购说明 - 响应数据 */
export interface IRepairClerkSaveProcurementResponse {
  code: number // 业务代码
  message: string // 业务信息
  data: object // 业务数据
}

/* ============ 文员确认配件已到货 ============ */
/* 文员确认配件到货 - 请求参数 */
export interface IRepairClerkPartsArrivedParams {
  id: number // 维修单ID
}

/* 文员确认配件到货 - 响应数据 */
export interface IRepairClerkPartsArrivedResponse {
  code: number // 业务代码
  message: string // 业务信息
  data: object // 业务数据
}

/* ============ 维保人员确认安装完成并结案 ============ */
/* 维保人员确认安装完成 - 请求参数 */
export interface IRepairMaintainerCompleteInstallParams {
  id: number // 维修单ID
  close_remark?: string // 结案备注（选填）
}

/* 维保人员确认安装完成 - 响应数据 */
export interface IRepairMaintainerCompleteInstallResponse {
  code: number // 业务代码
  message: string // 业务信息
  data: object // 业务数据
}
