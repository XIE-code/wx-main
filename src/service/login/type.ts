/* 登录接口参数 */
export interface ILoginParams {
  name: string
  password: string
}

/* 登录接口返回类型 */
export interface ILoginResponse {
  userId: number // 用户ID
  token: string // 访问令牌
  companyId: number // 公司ID
  userName: string // 用户名
  email: string // 邮箱
  realname: string // 姓名
  phone: string // 电话
  officePhone: string // 工作电话
  sex: number // 性别
  identity: string // 身份
  headImg: string // 头像
  jobs: number // 职位
  roleId: number // 角色ID
  role: number // 角色
  /** 安全角色：1 主要负责人 2 安全总监 3 安全员（可多选） */
  roleType?: number[]
  companyType: number // 公司类型
  companyName: string // 公司名称
  level: any
}
