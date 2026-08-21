<route lang="json5">
{
  style: {
    navigationBarTitleText: '预警详情',
  },
}
</route>

<template>
  <wrapper paddingType="top">
    <view class="wrapper">
      <!-- 顶部导航 -->
      <view class="navigation">
        <wd-icon name="arrow-left" @click="handleBack" size="24px" color="#333" />
        <view class="title">{{ elevateName }} - 预警详情</view>
        <view class="placeholder"></view>
        <!-- 占位元素，使标题居中 -->
      </view>

      <!-- 故障标题 -->
      <view class="err-header">
        <view class="trouble-tag">
          <view class="trouble-title">{{ troubleName }}</view>
        </view>
        <view class="trouble-button">
          <wd-button plain @click="backMessage" size="small" class="feedback-btn">
            故障反馈
          </wd-button>
        </view>
      </view>

      <!-- 故障记录列表 -->
      <view class="record-list">
        <view v-for="(item, index) in detailList" :key="index" class="record-card">
          <view class="record-header">
            <view class="record-time">{{ item.time }}</view>
            <view class="record-info">
              <view class="direction up">{{ item.direction }}</view>
              <view class="range">{{ item.range }}</view>
              <wd-button
                type="success"
                size="small"
                @click="handleExpandChart(item, index)"
                class="detail-btn"
              >
                {{ item.isExpanded ? '收起 ▲' : '查看详情 ▼' }}
              </wd-button>
            </view>
          </view>

          <!-- 音频播放 -->
          <!-- 只在小程序端渲染 audio 组件 -->
          <!-- #ifdef MP-WEIXIN -->
          <audio
            :src="item.audioUrl"
            controls
            name="预警音频"
            author="小马养梯"
            class="audio-player"
            v-if="item.isChartVisible"
          ></audio>
          <!-- #endif -->

          <!-- #ifdef H5 -->
          <Audio :src="item.audioUrl" controls metadata class="audio-player"></Audio>
          <!-- #endif -->

          <!-- 折线图 -->
          <view v-show="item.isChartVisible" class="charts-box">
            <!-- 自定义 legend -->
            <view v-if="!isVavls" class="custom-legend">
              <view
                v-for="axis in ['X轴加速度', 'Y轴加速度', 'Z轴加速度']"
                :key="axis"
                class="legend-item"
                @click="toggleSeries(item, axis)"
              >
                <!-- 图例颜色指示器 -->
                <view
                  class="legend-color"
                  :style="{
                    backgroundColor: axisColorMap[axis],
                    opacity: item.visibleSeries.includes(axis) ? 1 : 0.3,
                  }"
                ></view>
                <!-- 图例文本 -->
                <text :style="{ color: item.visibleSeries.includes(axis) ? '#333' : '#aaa' }">
                  {{ axis }}
                </text>
              </view>
            </view>

            <qiun-data-charts
              :canvasId="`chart-${index}-${IndexPage}`"
              type="line"
              :opts="item.opts"
              :chartData="formatChartData(item)"
              :canvas2d="true"
              :inScrollView="false"
              class="chart-content"
            />

            <!-- AI诊断结果 -->

            <view
              v-if="item.diagnosisResult && item.diagnosisResult.result"
              class="diagnosis-result"
            >
              <view class="diagnosis-header">
                <text class="diagnosis-title">🤖 AI 算法诊断结果</text>
                <text
                  class="diagnosis-status"
                  :class="
                    item.diagnosisResult.result?.diagnosis?.diagnosisResult === '正常'
                      ? 'status-normal'
                      : 'status-abnormal'
                  "
                >
                  {{ item.diagnosisResult.result?.diagnosis?.diagnosisResult || '未知' }}
                </text>
              </view>

              <!-- 最终诊断结果 -->
              <view class="diagnosis-final">
                <text class="final-label">最终诊断结果</text>
                <view class="final-value">
                  {{ item.diagnosisResult.result?.diagnosis?.diagnosisResult || '--' }}
                </view>
                <view class="final-model">
                  模型预测结果：{{ item.diagnosisResult.result?.diagnosis?.modelName || '--' }}
                </view>
              </view>

              <!-- 距离判别 -->
              <view class="diagnosis-distances">
                <view class="distances-title">距离判别</view>

                <!-- 正常 -->
                <view class="distance-item">
                  <text class="distance-label">正常</text>
                  <view>
                    <text class="distance-value">
                      d₁={{
                        (item.diagnosisResult.result?.diagnosis?.distanceToLabel1 || 0).toFixed(2)
                      }}
                    </text>
                  </view>
                </view>

                <!-- 轨靴磨损 -->
                <view class="distance-item">
                  <text class="distance-label">轨靴磨损</text>
                  <view>
                    <text class="distance-value">
                      d₂={{
                        (item.diagnosisResult.result?.diagnosis?.distanceToLabel2 || 0).toFixed(2)
                      }}
                    </text>
                  </view>
                </view>

                <!-- 张力不均 -->
                <view class="distance-item">
                  <text class="distance-label">张力不均</text>
                  <view>
                    <text class="distance-value">
                      d₃={{
                        (item.diagnosisResult.result?.diagnosis?.distanceToLabel3 || 0).toFixed(2)
                      }}
                    </text>
                  </view>
                </view>

                <view class="distances-note">正常不修正；故障距离按系数修正后取最小</view>
              </view>
            </view>

            <!-- 加载中 -->
            <view v-else-if="item.showDiagnosis && !item.diagnosisResult" class="diagnosis-loading">
              <text>AI 诊断结果加载中...</text>
            </view>
            <view v-else-if="item.isExpanded && !item.showDiagnosis" class="diagnosis-empty">
              <text class="diagnosis-empty-icon">📊</text>
              <text class="diagnosis-empty-text">暂无 AI 算法诊断结果</text>
              <text class="diagnosis-empty-desc">该记录暂无诊断数据，请确认是否已通过算法分析</text>
            </view>
            <!-- 新增：折线图下方的人工分析表单 -->
            <!-- <view class="chart-footer">
              <template v-if="!isTemplate">
                <view class="analysis-form" v-for="(match, idx) in matchedPart" :key="idx">
                  <view class="form-title">
                    🍳故障分析结果：
                    <text class="similarity">{{ formatPercent(match.similarity) }}</text>
                  </view>
                  <view class="matched-result">
                    <view class="result-item">
                      <span class="result-percent">{{ match.templateName }}</span>
                    </view>
                    <view class="result-desc">
                      <span class="desc-label">故障部件：</span>
                      {{ match.componentName }}
                    </view>
                    <view class="result-desc">
                      <span class="desc-label">故障成因：</span>
                      {{ match.causeTitle }}
                    </view>
                  </view>
                </view>
              </template>
              <view class="analysis-form" v-if="isTemplate">
                <view class="form-title">未匹配到模板 - 请维保人员进行人工分析</view>

                <picker
                  mode="selector"
                  :range="partsList.map((item) => item.name)"
                  :value="item.selectedPart"
                  @change="(e) => handlePickerChange(item, 'selectedPart', e)"
                  class="form-picker"
                >
                  <view>{{ partsList[item.selectedPart]?.name || '请选择部件' }}</view>
                </picker>

                <picker
                  mode="selector"
                  :range="reasonList.map((item) => item.title)"
                  :value="item.selectedReason"
                  @change="(e) => handlePickerChange(item, 'selectedReason', e)"
                  class="form-picker"
                >
                  <view>{{ reasonList[item.selectedReason]?.title || '请选择成因' }}</view>
                </picker>

                <picker
                  mode="selector"
                  :range="directionList.map((item) => item.direction_name)"
                  :value="item.selectedDirection"
                  @change="(e) => handlePickerChange(item, 'selectedDirection', e)"
                  class="form-picker"
                >
                  <view>
                    {{ directionList[item.selectedDirection]?.direction_name || '请选择抖动方向' }}
                  </view>
                </picker>

                <textarea
                  v-model="item.analysisDesc"
                  placeholder="请输入故障分析说明（简要）"
                  class="form-textarea"
                ></textarea>

                <view class="form-checkbox-group">
                  <radio-group
                    :value="item.templateMode"
                    @change="(e) => handleTemplateModeChange(item, e)"
                  >
                    <label class="checkbox-label">
                      <radio value="1" class="form-checkbox" />
                      保存为模板
                    </label>
                    <label class="checkbox-label">
                      <radio value="2" class="form-checkbox" />
                      更新模板
                    </label>
                  </radio-group>
                </view>

                <view class="form-buttons">
                  <wd-button
                    size="small"
                    type="success"
                    @click="saveAnalysis(item)"
                    class="save-btn"
                  >
                    保存分析
                  </wd-button>
                  <wd-button
                    size="small"
                    type="error"
                    @click="resetAnalysis(item)"
                    class="reset-btn"
                  >
                    重置
                  </wd-button>
                </view>
              </view>
            </view> -->
          </view>
        </view>
      </view>
    </view>
  </wrapper>
</template>

<script lang="ts" setup>
// 导入依赖
import wrapper from '@/layouts/wrapper.vue' // 布局包装组件
import { http } from '@/utils/http' // HTTP请求工具
import { onLoad } from '@dcloudio/uni-app' // uni-app生命周期函数
import { ref } from 'vue' // Vue响应式引用
import { postLiftWarningAcceleration, getAlgorithmResult } from '@/pages-sub/service/lift/lift' // 电梯预警加速度数据API
import {
  postFaultList,
  postFaultFailureList,
  postFaultAnalysis,
  postFaultAnalysisTemplate,
} from '@/pages-sub/service/fault/fault' // 故障部件列表API、故障故障列表API、故障分析API

// 生成唯一页面标识，用于避免canvas ID重复
const IndexPage = Date.now()

// 基础图表配置对象（关闭内置图例）
const baseOpts = ref({
  color: ['#1890FF', '#91CB74', '#FF4D4F'], // 系列颜色
  padding: [15, 10, 0, 15], // 图表内边距
  update: true, // 允许更新
  enableScroll: false, // 禁用滚动
  dataLabel: false, // 关闭数据标签
  dataPointShape: false, // 关闭数据点形状
  pixelRatio: 1, // 像素比例
  legend: { show: false }, // 关闭内置图例
  xAxis: {
    disableGrid: true, // 关闭网格线
    name: '时间(s)', // X轴名称
    labelCount: 6, // 标签数量
    formatter: (value: any) => {
      const numValue = parseFloat(value)
      return isNaN(numValue) ? value : numValue.toFixed(2) // 格式化时间显示为两位小数
    },
  },
  yAxis: {
    gridType: 'dash', // 虚线网格
    splitNumber: 3, // 分割数量
    name: '加速度(m/s²)', // Y轴名称
    formatter: (value: number) => value.toFixed(2), // 格式化加速度值为两位小数
  },
  extra: {
    line: {
      type: 'straight', // 直线类型
      width: 2, // 线宽
      activeType: 'hollow', // 激活状态类型
      animation: false, // 关闭动画
    },
    area: {
      show: true, // 显示面积图
      opacity: 0.1, // 透明度
      color: ['#FFE4E1', '#C1E7FF', '#D4F4D9'], // 面积颜色
    },
  },
})

// 加速度轴颜色映射表（用于自定义图例）
const axisColorMap: Record<string, string> = {
  X轴加速度: '#1890FF', // X轴颜色：蓝色
  Y轴加速度: '#91CB74', // Y轴颜色：绿色
  Z轴加速度: '#FF4D4F', // Z轴颜色：红色
  Z轴速度: '#FF4D4F', // Z轴速度颜色：红色
}

// 表单选项列表
const partsList = ref<{ id: number; name: string }[]>([]) // 部件列表
const reasonList = ref([])
const directionList = ref([
  { direction_code: '', direction_name: '请选择抖动方向' },
  { direction_code: 'HORIZONTAL_PARALLEL', direction_name: '水平（平行轿门）' },
  { direction_code: 'HORIZONTAL_PERP', direction_name: '水平（垂直轿门）' },
  { direction_code: 'VERTICAL', direction_name: '垂直' },
])
// 响应式数据定义
const detailList = ref<any[]>([]) // 故障记录列表
const elevateName = ref('') // 电梯名称
const troubleName = ref('') // 故障名称
const isVavls = ref(false) // 是否为VAVLS/VAVES类型故障
const troubleCode = ref('') // 故障代码
const troubleId = ref('1') // 故障ID
const elevatorId = ref('') // 电梯ID
const isTemplate = ref(false) // 是否显示模板故障
const matchedPart = ref('') // 匹配的部件
const matchedId = ref('20251105_112358') // 匹配的ID
const matchedPercent = ref('94.3%') // 匹配的百分比
const matchedReason = ref('轴承损坏') // 匹配的成因

// 处理picker选择事件
const handlePickerChange = (item: any, prop: string, e: any) => {
  const selectedIndex = e.detail.value
  item[prop] = e.detail.value
  if (prop === 'selectedPart') {
    postFaultFailureList({ component_id: partsList.value[selectedIndex].id }).then((res) => {
      reasonList.value = [
        { id: '', title: '请选择成因' },
        ...res.map((item) => ({ id: item.id, title: item.title })),
      ]
    })
  }
}

// 页面加载生命周期函数
onLoad((query) => {
  if (query) {
    // 从页面参数初始化数据
    elevateName.value = query.name // 电梯名称
    elevatorId.value = query.elevatorId // 电梯ID
    troubleName.value = query.troubleName // 故障名称
    isVavls.value = ['vavls', 'vaves'].includes(query.troubleCode) // 判断是否为VAVLS类型
    troubleCode.value = query.troubleCode // 故障代码
    troubleId.value = query.troubleId // 故障ID

    // 请求故障信息列表
    http
      .post('/EarlyWarning/infoList', {
        register_code: query.register_code, // 注册代码
        trouble_code: query.troubleCode, // 故障代码
      })
      .then((res) => {
        troubleId.value = res[0].troubleId // 设置故障ID
        // 格式化故障记录数据
        detailList.value = res.map((item: any) => ({
          // 兼容后端不同字段命名，统一文件URL
          fileUrl: item.fileUrl || item.file_url || item.s_url || item.surl || '',
          ...item, // 保留原始数据
          isChartVisible: false, // 图表初始不可见
          isExpanded: false, // 初始未展开
          showDiagnosis: false,
          diagnosisResult: null,
          // 根据故障类型初始化图表数据
          chartData: isVavls.value
            ? { categories: [], series: [{ name: 'Z轴速度', data: [] }] } // VAVLS类型：只显示Z轴速度
            : { categories: [], series: [] }, // 其他类型：空数据
          // 根据故障类型设置图表选项
          opts: isVavls.value ? { ...baseOpts.value, color: ['#FF4D4F'] } : { ...baseOpts.value },
          // 初始可见的系列
          visibleSeries: isVavls.value ? ['Z轴速度'] : ['X轴加速度', 'Y轴加速度', 'Z轴加速度'],
          // 表单相关数据
          selectedPart: 0,
          selectedReason: 0,
          selectedDirection: 0,
          analysisDesc: '',
          templateMode: '1',
        }))
      })
  }
  getFaultList()
})

/**
 * 转换负零值为普通零值
 * @param num - 需要转换的数字
 * @returns 转换后的数字
 */
const convertNegativeZero = (num: number) => (num === 0 ? 0 : num)

/**
 * 处理图表展开/收起操作
 * @param item - 当前故障记录项
 * @param index - 记录索引
 */
const handleExpandChart = (item: any, index: number) => {
  const currentItem = detailList.value[index]
  const fileUrl = item?.fileUrl || item?.file_url || item?.s_url || item?.surl || ''
  const taskId = item?.taskId || ''

  // 切换图表可见状态
  currentItem.isChartVisible = !currentItem.isChartVisible
  currentItem.isExpanded = !currentItem.isExpanded
  // 如果是收起操作，直接返回
  if (!currentItem.isExpanded) return

  // 请求加速度数据
  if (!fileUrl) {
    uni.showToast({ title: '文件URL为空，无法查看详情', icon: 'none' })
    return
  }

  // 调用诊断结果接口
  if (taskId) {
    getAlgorithmResult({ task_id: taskId })
      .then((res) => {
        // 存储诊断结果数据
        currentItem.diagnosisResult = res
        currentItem.showDiagnosis = true
      })
      .catch((err) => {
        console.error('获取诊断结果失败:', err)
        currentItem.showDiagnosis = false
        // 接口失败时显示提示
        uni.showToast({
          title: '获取诊断结果失败',
          icon: 'none',
        })
      })
  } else {
    // 如果没有 task_id，显示提示
    console.warn('当前记录没有 task_id')
    currentItem.showDiagnosis = false
  }

  postLiftWarningAcceleration({ fileUrl }).then((res) => {
    if (!Array.isArray(res)) return // 数据格式验证

    // 数据存储数组
    const categories: string[] = [] // 时间轴数据
    const xData: number[] = [] // X轴加速度数据
    const yData: number[] = [] // Y轴加速度数据
    const zData: number[] = [] // Z轴加速度数据
    const zSpeedData: number[] = [] // Z轴速度数据
    const zSpeedAbs: number[] = [] // Z轴速度绝对值数据

    // 遍历加速度数据
    res.forEach((dataItem, idx) => {
      const { accelerations, timestamps } = dataItem
      categories.push(timestamps.toString()) // 添加时间戳
      const zAccel = convertNegativeZero(accelerations[2]) // 获取Z轴加速度并转换负零

      if (isVavls.value) {
        // VAVLS类型故障处理：计算速度
        const currentTimestamp = Number(timestamps)
        let timeDiff = 0
        // 计算时间差（从第二个数据点开始）
        if (idx > 0) {
          const prevTimestamp = Number(res[idx - 1].timestamps)
          timeDiff = currentTimestamp - prevTimestamp
        }
        const last = zSpeedData[zSpeedData.length - 1] || 0 // 上一个速度值
        // 计算新速度：速度 = 原速度 + 加速度 × 时间差
        const newSpeed = Number((last + zAccel * timeDiff).toFixed(3))
        zSpeedData.push(newSpeed) // 存储速度值
        zSpeedAbs.push(Math.abs(newSpeed)) // 存储速度绝对值
      } else {
        // 非VAVLS类型：直接存储加速度数据
        xData.push(convertNegativeZero(accelerations[0])) // X轴加速度
        yData.push(convertNegativeZero(accelerations[1])) // Y轴加速度
        zData.push(zAccel) // Z轴加速度
      }
    })

    if (isVavls.value) {
      // VAVLS类型图表配置
      const maxSpeed = Math.max(...zSpeedAbs) // 最大速度
      const normalSpeed = 1.75 // 正常速度阈值
      const deviation = ((1 - maxSpeed / normalSpeed) * 100).toFixed(0) // 计算偏差百分比
      // 生成偏差描述文本
      const deviationText =
        troubleCode.value === 'vaves'
          ? `最大速度 ${maxSpeed.toFixed(2)}m/s，高于正常速度 ${Math.abs(Number(deviation))}%`
          : `最大速度 ${maxSpeed.toFixed(2)}m/s，低于正常速度 ${Number(deviation)}%`

      // 更新图表选项，添加标记线
      currentItem.opts = {
        ...currentItem.opts,
        extra: {
          ...currentItem.opts.extra,
          markLine: {
            data: [
              {
                value: maxSpeed, // 最大速度标记线
                lineColor: '#00dd00', // 绿色线条
                labelFontColor: '#00dd00',
                showLabel: true,
                labelText: deviationText, // 偏差描述
                labelAlign: 'left',
                labelOffsetX: 800, // X轴偏移
                labelOffsetY: -30, // Y轴偏移
                labelBackgroundColor: 'transparent',
                backgroundColor: 'transparent',
                labelFontSize: 13,
                borderWidth: 0,
                labelPadding: 0,
              },
              {
                value: normalSpeed, // 正常速度标记线
                lineColor: '#0000FF', // 蓝色线条
                showLabel: true,
                labelText: `正常速度${normalSpeed}m/s`, // 正常速度标签
                labelFontColor: '#0000FF',
                labelFontSize: 12,
                labelAlign: 'left',
                labelBackgroundColor: 'transparent',
                backgroundColor: 'transparent',
                labelOffsetX: 180,
              },
            ],
          },
        },
      }

      // 设置VAVLS类型图表数据
      currentItem.chartData = {
        categories, // 时间轴
        series: [{ name: 'Z轴速度', data: zSpeedAbs, color: '#FF4D4F' }], // Z轴速度系列
      }
    } else {
      // 非VAVLS类型图表数据
      currentItem.chartData = {
        categories, // 时间轴
        series: [
          { name: 'X轴加速度', data: xData, color: axisColorMap['X轴加速度'] },
          { name: 'Y轴加速度', data: yData, color: axisColorMap['Y轴加速度'] },
          { name: 'Z轴加速度', data: zData, color: axisColorMap['Z轴加速度'] },
        ],
      }
    }
  })

  // 匹配故障分析模板
  postFaultAnalysisTemplate({
    elevator_id: Number(elevatorId.value) || 0,
    s_url: fileUrl,
  }).then((res) => {
    if (res && res.length > 0) {
      isTemplate.value = false
      matchedPart.value = res
    } else {
      isTemplate.value = true
    }
  })
}

/**
 * 切换图表系列显示状态
 * @param item - 当前故障记录项
 * @param axis - 要切换的加速度轴
 */
const toggleSeries = (item: any, axis: string) => {
  if (item.visibleSeries.includes(axis)) {
    // 如果系列已显示，则移除
    item.visibleSeries = item.visibleSeries.filter((a: string) => a !== axis)
  } else {
    // 如果系列未显示，则添加
    item.visibleSeries.push(axis)
  }
}

/**
 * 根据可见系列过滤图表数据
 * @param item - 当前故障记录项
 * @returns 过滤后的图表数据
 */
const formatChartData = (item: any) => {
  if (isVavls.value) return item.chartData // VAVLS类型直接返回
  // 非VAVLS类型：过滤出可见的系列
  return {
    categories: item.chartData.categories,
    series: item.chartData.series.filter((s: any) => item.visibleSeries.includes(s.name)),
  }
}

/**
 * 保存人工分析结果
 * @param item - 当前故障记录项
 */
const saveAnalysis = (item: any) => {
  // 表单验证
  if (item.selectedPart === 0) {
    uni.showToast({ title: '请选择部件', icon: 'none' })
    return
  }

  // 组装提交数据
  const analysisData = {
    component_id: Number(partsList.value[item.selectedPart]?.id) || 0,
    cause_id: Number(reasonList.value[item.selectedReason]?.id) || 0,
    direction_code: directionList.value[item.selectedDirection]?.direction_code || '',
    note: item.analysisDesc || '',
    save_template: item.templateMode === '1' ? 1 : 0,
    update_template: item.templateMode === '2' ? 1 : 0,
    elevator_id: Number(elevatorId.value) || 0,
    s_url: item.fileUrl || '',
  }
  postFaultAnalysis(analysisData).then((res) => {
    uni.showModal({
      title: '提示',
      content: '人工分析已保存成功！',
      showCancel: false,
    })
    // 返回刷新表单
    setTimeout(() => {
      uni.navigateBack()
    }, 1000)
  })
}

/**
 * 重置人工分析表单
 * @param item - 当前故障记录项
 */
const resetAnalysis = (item: any) => {
  item.selectedPart = 0
  item.selectedReason = 0
  item.selectedDirection = 0
  item.analysisDesc = ''
  item.saveAsTemplate = true
  item.updateTemplate = false
  item.templateMode = '1'
}

/**
 * 格式化 similarity 为百分比
 * @param val - 例如 0.975
 * @returns 例如 '97.5%'
 */
const formatPercent = (val: number | string) => {
  const num = Number(val)
  if (isNaN(num)) return ''
  return (num * 100).toFixed(1) + '%'
}

const handleTemplateModeChange = (item: any, e: any) => {
  item.templateMode = e.detail.value
}

/**
 * 跳转到故障反馈页面
 */
const backMessage = () => {
  uni.navigateTo({ url: '/pages-sub/lift/monitor/feedback?troubleId=' + troubleId.value })
}

/**
 * 返回上一页
 */
function handleBack() {
  uni.navigateBack()
}

// 故障列表
const getFaultList = async () => {
  const res = await postFaultList()
  partsList.value = [
    { id: 0, name: '请选择部件' },
    ...res.map((item) => ({ id: item.id, name: item.name })),
  ]
}
</script>

<style lang="scss" scoped>
// 全局样式变量
$primary-color: #1890ff;
$success-color: #52c41a;
$warning-color: #faad14;
$danger-color: #ff4d4f;
$gray-1: #ffffff;
$gray-2: #f9f9f9;
$gray-3: #f0f0f0;
$gray-4: #d9d9d9;
$gray-5: #8c8c8c;
$gray-6: #595959;
$gray-7: #333333;
$border-radius-sm: 8rpx;
$border-radius-md: 12rpx;
$border-radius-lg: 16rpx;
$border-radius-xl: 30rpx;
$shadow-sm: 0 2rpx 8rpx rgba(0, 0, 0, 0.04);
$shadow-md: 0 4rpx 12rpx rgba(0, 0, 0, 0.06);
$shadow-lg: 0 8rpx 24rpx rgba(0, 0, 0, 0.08);

.wrapper {
  min-height: 100vh;
  background-color: $gray-2;
}

// 顶部导航
.navigation {
  position: fixed;
  top: 0;
  right: 0;
  left: 0;
  z-index: 100;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 88rpx; // 根据实际高度调整
  padding: 20rpx 24rpx;
  background-color: $gray-1;
  box-shadow: $shadow-sm;

  .title {
    flex: 1;
    margin: 0;
    font-size: 32rpx;
    font-weight: 500;
    color: $gray-7;
    text-align: center;
  }

  .placeholder {
    width: 24px; // 与返回按钮宽度一致，保证标题居中
  }
}

// 故障标题区域
.err-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx 24rpx 16rpx;

  .trouble-tag {
    flex: 1;

    .trouble-title {
      display: inline-block;
      padding: 12rpx 24rpx;
      font-size: 28rpx;
      font-weight: 500;
      color: $gray-1;
      background: linear-gradient(135deg, $success-color 0%, #389e0d 100%);
      border-radius: $border-radius-xl;
      box-shadow: 0 4rpx 12rpx rgba(82, 196, 26, 0.2);
    }
  }

  .trouble-button {
    .feedback-btn {
      padding: 8rpx 20rpx;
      font-size: 24rpx;
      color: $primary-color;
      border-color: $primary-color;
      border-radius: $border-radius-md;
      transition: all 0.2s ease;

      &:active {
        background-color: rgba(24, 144, 255, 0.08);
      }
    }
  }
}

// 记录列表
.record-list {
  padding: 16rpx 24rpx 40rpx;
}

// 记录卡片
.record-card {
  width: 100%;
  padding: 24rpx;
  margin-bottom: 24rpx;
  background: $gray-1;
  border-radius: $border-radius-lg;
  box-shadow: $shadow-md;
  transition: all 0.2s ease;

  &:hover {
    box-shadow: $shadow-lg;
  }

  .record-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 16rpx;
    margin-bottom: 20rpx;
    border-bottom: 1px solid $gray-3;

    .record-time {
      font-size: 28rpx;
      font-weight: 500;
      color: $gray-7;
    }

    .record-info {
      display: flex;
      gap: 16rpx;
      align-items: center;

      .direction {
        padding: 8rpx 20rpx;
        font-size: 24rpx;
        font-weight: 500;
        color: $gray-1;
        border-radius: $border-radius-xl;

        &.up {
          background: linear-gradient(135deg, $warning-color 0%, #d48806 100%);
        }

        &.down {
          background: linear-gradient(135deg, $danger-color 0%, #cf1322 100%);
        }
      }

      .range {
        font-size: 24rpx;
        color: $gray-6;
        white-space: nowrap;
      }

      .detail-btn {
        padding: 6rpx 16rpx;
        font-size: 24rpx;
        color: $gray-1;
        background-color: $success-color;
        border: none;
        border-radius: $border-radius-sm;

        &:active {
          background-color: #389e0d;
        }
      }
    }
  }

  .audio-player {
    width: 100%;
    margin-top: 20rpx;
    margin-bottom: 24rpx;
  }

  .charts-box {
    box-sizing: border-box;
    height: auto;
    min-height: 500rpx;
    padding: 26rpx;
    margin-top: 20rpx;
    background-color: $gray-2;
    border-radius: $border-radius-md;

    .custom-legend {
      display: flex;
      flex-wrap: nowrap;
      gap: 24rpx;
      justify-content: flex-end;
      margin-bottom: 16rpx;

      .legend-item {
        display: flex;
        align-items: center;
        padding: 4rpx 8rpx;
        cursor: pointer;
        border-radius: $border-radius-sm;
        transition: all 0.2s ease;

        &:hover {
          background-color: rgba(0, 0, 0, 0.04);
        }

        .legend-color {
          width: 24rpx;
          height: 24rpx;
          margin-right: 8rpx;
          border-radius: 50%;
          transition: all 0.2s ease;
        }

        text {
          font-size: 24rpx;
          transition: all 0.2s ease;
        }
      }
    }

    .chart-content {
      position: relative;
      left: -36rpx;
      width: 100%;
      height: 400rpx;
      padding: 0;
      margin: 0;
    }

    // 图表下方表单
    .chart-footer {
      padding: 0;
      margin-top: 24rpx;

      .analysis-form {
        padding: 40rpx;
        background: $gray-1;
        border-radius: $border-radius-md;
        box-shadow: $shadow-sm;

        .form-title {
          position: relative;
          padding-bottom: 16rpx;
          margin-bottom: 24rpx;
          font-size: 28rpx;
          font-weight: 500;
          color: $gray-7;
          border-bottom: 1px solid $gray-3;

          &::after {
            position: absolute;
            bottom: -1px;
            left: 0;
            width: 80rpx;
            height: 2rpx;
            content: '';
            background-color: $primary-color;
          }
        }
        .similarity {
          margin-left: 8rpx;
          font-weight: 600;
          color: $primary-color;
        }

        .form-picker {
          padding: 16rpx 20rpx;
          margin-bottom: 20rpx;
          font-size: 26rpx;
          color: $gray-7;
          background: $gray-1;
          border: 1px solid $gray-4;
          border-radius: $border-radius-sm;
          transition: all 0.2s ease;

          &:hover {
            border-color: $primary-color;
          }
        }

        .form-textarea {
          box-sizing: border-box;
          width: 100%;
          height: 160rpx;
          padding: 16rpx 20rpx;
          margin-bottom: 20rpx;
          font-size: 26rpx;
          color: $gray-7;
          resize: none;
          background: $gray-1;
          border: 1px solid $gray-4;
          border-radius: $border-radius-sm;
          transition: all 0.2s ease;

          &:focus {
            border-color: $primary-color;
            outline: none;
          }

          &::placeholder {
            color: $gray-5;
          }
        }

        .form-checkbox-group {
          display: flex;
          flex-wrap: wrap;
          gap: 24rpx;
          align-items: center;
          margin-bottom: 24rpx;

          .form-checkbox {
            margin-right: 8rpx;
            transform: scale(0.9);
          }

          .checkbox-label {
            display: flex;
            align-items: center;
            font-size: 24rpx;
            color: $gray-6;
          }
        }

        .form-buttons {
          display: flex;
          gap: 16rpx;
          justify-content: flex-end;
          margin-top: 8rpx;

          .save-btn {
            padding: 10rpx 24rpx;
            background-color: $success-color;
            border: none;
            border-radius: $border-radius-sm;

            &:active {
              background-color: #389e0d;
            }
          }

          .reset-btn {
            padding: 10rpx 24rpx;
            background-color: $danger-color;
            border: none;
            border-radius: $border-radius-sm;

            &:active {
              background-color: #cf1322;
            }
          }
        }
      }
    }
    // 诊断结果样式 - 卡片形式
    .diagnosis-result {
      padding: 32rpx;
      margin-bottom: 24rpx;
      background: #ffffff;
      border: 1px solid $gray-3;
      border-radius: $border-radius-lg;
      box-shadow: $shadow-md;

      .diagnosis-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-bottom: 16rpx;
        margin-bottom: 24rpx;
        border-bottom: 1px solid $gray-3;

        .diagnosis-title {
          font-size: 28rpx;
          font-weight: 600;
          color: $gray-7;
        }

        .diagnosis-status {
          padding: 6rpx 20rpx;
          font-size: 24rpx;
          font-weight: 500;
          border-radius: $border-radius-xl;

          &.status-normal {
            color: #52c41a;
            background: #e6f7e6;
          }

          &.status-abnormal {
            color: #ff4d4f;
            background: #fff1f0;
          }
        }
      }

      // 最终诊断结果
      .diagnosis-final {
        padding: 20rpx 24rpx;
        margin-bottom: 20rpx;
        background: $gray-2;
        border-radius: $border-radius-md;

        .final-label {
          font-size: 24rpx;
          font-weight: 500;
          color: $gray-5;
        }

        .final-value {
          margin-top: 4rpx;
          font-size: 32rpx;
          font-weight: 600;
          color: $danger-color;
        }

        .final-model {
          margin-top: 4rpx;
          font-size: 24rpx;
          color: $gray-5;
        }
      }

      // 可靠度评分
      .diagnosis-reliability {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 16rpx 20rpx;
        margin-bottom: 20rpx;
        background: $gray-2;
        border-radius: $border-radius-md;

        .reliability-label {
          font-size: 24rpx;
          font-weight: 500;
          color: $gray-5;
        }

        .reliability-value {
          font-size: 28rpx;
          font-weight: 600;
          color: $primary-color;
        }

        .reliability-desc {
          font-size: 22rpx;
          color: $gray-5;
        }
      }

      // 距离判别
      .diagnosis-distances {
        padding: 16rpx 0;
        margin-bottom: 16rpx;

        .distances-title {
          margin-bottom: 12rpx;
          font-size: 24rpx;
          font-weight: 500;
          color: $gray-5;
        }

        .distance-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 8rpx 0;
          border-bottom: 1px solid $gray-3;

          &:last-child {
            border-bottom: none;
          }

          .distance-label {
            font-size: 24rpx;
            color: $gray-6;
          }

          .distance-value {
            font-size: 24rpx;
            font-weight: 500;
            color: $gray-7;
          }

          .distance-desc {
            margin-left: 8rpx;
            font-size: 22rpx;
            color: $gray-5;
          }
        }

        .distances-note {
          padding-top: 12rpx;
          margin-top: 12rpx;
          font-size: 22rpx;
          color: $gray-5;
          border-top: 1px dashed $gray-3;
        }
      }

      // Z向加速度托底
      .diagnosis-accz {
        padding: 16rpx 20rpx;
        background: $gray-2;
        border-radius: $border-radius-md;

        .accz-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 8rpx;

          .accz-label {
            font-size: 24rpx;
            font-weight: 500;
            color: $gray-5;
          }

          .accz-status {
            padding: 4rpx 16rpx;
            font-size: 22rpx;
            font-weight: 500;
            border-radius: $border-radius-xl;

            &.accz-normal {
              color: #52c41a;
              background: #e6f7e6;
            }

            &.accz-abnormal {
              color: #ff4d4f;
              background: #fff1f0;
            }
          }
        }

        .accz-value {
          display: flex;
          gap: 16rpx;
          align-items: baseline;
          font-size: 28rpx;
          font-weight: 600;
          color: $gray-7;

          .accz-max {
            color: $danger-color;
          }

          .accz-threshold {
            font-size: 24rpx;
            font-weight: 400;
            color: $gray-5;
          }
        }

        .accz-desc {
          margin-top: 4rpx;
          font-size: 22rpx;
          color: $gray-5;
        }
      }
    }

    .diagnosis-loading {
      padding: 32rpx;
      font-size: 26rpx;
      color: $gray-5;
      text-align: center;
    }
    // 无数据样式
    .diagnosis-empty {
      padding: 48rpx 32rpx;
      margin-bottom: 24rpx;
      text-align: center;
      background: $gray-2;
      border: 1px dashed $gray-4;
      border-radius: $border-radius-md;

      .diagnosis-empty-icon {
        display: block;
        margin-bottom: 16rpx;
        font-size: 48rpx;
      }

      .diagnosis-empty-text {
        display: block;
        margin-bottom: 8rpx;
        font-size: 28rpx;
        font-weight: 500;
        color: $gray-6;
      }

      .diagnosis-empty-desc {
        display: block;
        font-size: 24rpx;
        color: $gray-5;
      }
    }

    // 已匹配模板区域样式
    .matched-result {
      padding: 8rpx 0 0;

      .result-item {
        display: flex;
        flex-wrap: wrap;
        gap: 8rpx;
        align-items: center;
        margin-bottom: 16rpx;
        font-size: 28rpx;
        color: $gray-7;

        .result-label {
          font-weight: 500;
        }

        .result-id {
          font-size: 24rpx;
          color: $primary-color;
        }

        .result-percent {
          font-size: 24rpx;
          font-weight: 600;
          color: fill-black;
        }
      }

      .result-desc {
        margin-bottom: 12rpx;
        font-size: 26rpx;
        line-height: 1.6;
        color: $gray-6;

        .desc-label {
          margin-right: 8rpx;
          font-weight: 800;
          color: $gray-7;
        }
      }
    }
  }
}
</style>
