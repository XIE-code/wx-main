<template>
  <div class="container">
    <div :class="['elevator', isOpen ? 'open' : '']" id="elevator">
      <div class="floor-display" id="floorDisplay">
        <span class="direction-icon">{{ directionIcon }}</span>
        <span id="floorNumber">{{ currentFloor }}</span>
      </div>
      <div class="door-box" id="doorBox">
        <!-- 直接写死图片路径 -->
        <img class="door_l" src="/static/monitor/image02.png" />
        <img class="door_r" src="/static/monitor/image02.png" />
      </div>
      <!-- 直接写死图片路径 -->
      <img class="elevator-bg" src="/static/monitor/image01.png" />
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

// 定义 props 接收父组件数据

const props = defineProps({
  elevatorData: {
    type: Object,
    required: true,
    default: () => ({
      doorStatus: '', // 电梯门的状态
      targetFloor: '1', // 电梯的目标楼层
      direction: '', // 电梯的运行方向
      isMoving: false, // 电梯是否正在移动
    }),
  },
})

// 定义 emit 事件，通知父组件更新数据
const emit = defineEmits(['updateRequest', 'floorChanged', 'directionChanged'])

// 电梯门的状态
const isOpen = ref(props.elevatorData.doorStatus === 'open')

// 当前楼层
const currentFloor = ref(props.elevatorData.targetFloor || 1)

// 电梯运行方向图标
const directionIcon = ref(
  props.elevatorData.direction === 'up' ? '↑' : props.elevatorData.direction === 'down' ? '↓' : '',
)
const isMoving = ref(props.elevatorData.isMoving)

// 逐楼层移动电梯
const moveFloorByFloor = async (targetFloor) => {
  if (isMoving.value) return
  isMoving.value = true

  // 开始移动前关闭电梯门
  isOpen.value = false
  if (targetFloor > currentFloor.value) {
    directionIcon.value = '↑'
    emit('directionChanged', 'up') // 触发新事件，传递上升方向
    for (let i = currentFloor.value; i <= targetFloor; i++) {
      await new Promise((resolve) => {
        setTimeout(() => {
          currentFloor.value = i + 1
          emit('floorChanged', currentFloor.value)
          resolve()
        }, 500)
      })
    }
  } else if (targetFloor < currentFloor.value) {
    directionIcon.value = '↓'
    emit('directionChanged', 'down')
    for (let i = currentFloor.value; i > targetFloor; i--) {
      await new Promise((resolve) => {
        setTimeout(() => {
          currentFloor.value = i
          emit('floorChanged', currentFloor.value)
          resolve()
        }, 500)
      })
    }
  }

  directionIcon.value = ''
  isMoving.value = false
  // 到达目标楼层后，通知父组件运行方向为开关门
  emit('directionChanged', '')
  // 移动完成后关门
  isOpen.value = true
  if (props.elevatorData.direction === 'close') {
    setTimeout(() => {
      isOpen.value = false
    }, 2000)
  }
  // 移动完成后通知父组件更新数据
  emit('updateRequest')
}

// 根据后端数据更新电梯状态
const updateElevatorStatus = async () => {
  if (isMoving.value) return
  const { targetFloor } = props.elevatorData
  isOpen.value = false
  if (Number(targetFloor) === Number(currentFloor.value)) {
    directionIcon.value = ''
    return
  }
  // 如果有新的目标楼层，先开门
  if (targetFloor !== currentFloor.value) {
    isOpen.value = true
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }

  // 逐楼层移动电梯
  await moveFloorByFloor(targetFloor)
}

// 监听 props 变化，更新电梯状态
watch(
  () => props.elevatorData,
  () => {
    isOpen.value = props.elevatorData.doorStatus === 'open'
    directionIcon.value =
      props.elevatorData.direction === 'up'
        ? '↑'
        : props.elevatorData.direction === 'down'
        ? '↓'
        : ''
    isMoving.value = props.elevatorData.isMoving
    updateElevatorStatus()
  },
  { deep: true },
)
</script>

<style scoped>
body {
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #222;
  font-family: system-ui, sans-serif;
}

.container {
  position: relative;
  transition: all 1s;
}
/* 当鼠标悬停在 .container 元素上时，将其放大 1.1 倍 */
.container:hover {
  transform: scale(1.1);
}

.elevator {
  width: 360rpx;
  height: 500rpx;
  position: relative;
  overflow: hidden;
  border-radius: 6rpx;
  box-shadow: 0 20rpx 40rpx rgba(0, 0, 0, 0.45);
  overflow: visible;
}

.elevator-bg {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
}

.door-box {
  position: absolute;
  left: 25%;
  bottom: calc(17% + 10rpx);
  width: 48%;
  height: 62.5%;
  cursor: pointer;
  overflow: hidden;
}

.door_l,
.door_r {
  position: absolute;
  width: 50%;
  height: 100%;
  transition: transform 0.8s ease-in-out;
  z-index: 100;
}

.door_l {
  left: 0;
}

.door_r {
  right: 0;
}

.elevator.open .door_l {
  transform: translateX(-100%);
}

.elevator.open .door_r {
  transform: translateX(100%);
}

.floor-display {
  position: absolute;
  left: 50%;
  bottom: calc(120rpx + 55.5% + 10rpx);
  transform: translateX(-50%);
  background: black;
  color: red;
  padding: 3rpx 16rpx;
  border-radius: 4rpx;
  font-size: 18rpx;
  font-weight: bold;
  display: flex;
  align-items: center;
  gap: 8rpx;
  z-index: 200;
}

.direction-icon {
  font-size: 20rpx;
}
</style>
