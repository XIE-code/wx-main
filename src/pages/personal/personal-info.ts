/* svg */
import { svgStatic } from '@/common/static'

/* page */
import { liftListPage, changePasswordPage, repairListPage } from '@/common/pages'
import { isPropertySafetyOfficer } from '@/common/company-type'

export interface IRouterItem {
  icon: string // 图标
  label: string // 标题
  value: string // 文字
  path: string // 路由
}

const baseRouterList: IRouterItem[] = [
  {
    icon: svgStatic.myNews,
    label: '我的消息',
    value: '园洲花园8栋16号',
    path: '',
  },
  {
    icon: svgStatic.aboutUs,
    label: '关于我们',
    value: '230101114',
    path: '',
  },
  {
    icon: '../../static/grid/repair.svg',
    label: '电梯维修单',
    value: '',
    path: repairListPage,
  },
  {
    icon: svgStatic.archive,
    label: '档案资料',
    value: '',
    path: liftListPage + '?flag=file',
  },
  {
    icon: svgStatic.changePassword,
    label: '修改密码',
    value: '',
    path: changePasswordPage,
  },
]

/** 按角色过滤个人中心菜单 */
export function getRouterListByRole(companyType: number): IRouterItem[] {
  if (isPropertySafetyOfficer(companyType)) {
    return baseRouterList.filter((item) => item.label !== '电梯维修单')
  }
  return baseRouterList
}

/* 路由跳转信息（维保员默认） */
export const routerListInfo = baseRouterList

/* 暂时隐藏的电梯数据 */
export const elevatorListInfo = [
  {
    name: '今日维保电梯数',
    value: '0',
  },
  {
    name: '未完成维保电梯数',
    value: '0',
  },
  {
    name: '预警电梯数',
    value: '0',
  },
]
