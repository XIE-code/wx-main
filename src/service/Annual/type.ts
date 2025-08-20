// 请求头类型
export interface IAnnualAuditHeader {
  token: string
}

// 请求体类型
export interface IAnnualAuditParams {
  time?: string // 文档中为 int，但描述是日期格式，建议使用 string
  limit: number
  page: number
}

// 响应数据中的工单项类型
export interface IAnnualAuditItem {
  id: number
  ele_name: string
  address: string
  elevator_number: string
  register_code: string
  is_maintain: 0 | 2 | 3 | 4 // 维保状态，0：未开始，2：已完成，3：进行中，4：逾期签到
  maint_type: string
}

// 响应数据类型
export interface IAnnualAuditResponse {
  code: number
  message: string
  data: {
    list: IAnnualAuditItem[]
    count: number
  }
}
