import { postMaintainerLocation } from '@/service/location/maintainer-location'

function getLocationGcJ02(): Promise<{ latitude: number; longitude: number }> {
  return new Promise((resolve, reject) => {
    uni.getLocation({
      type: 'gcj02',
      success: (res) =>
        resolve({
          latitude: res.latitude,
          longitude: res.longitude,
        }),
      fail: reject,
    })
  })
}

/** 获取实时经纬度并上报服务端（失败静默，不打断业务流程） */
export async function reportMaintainerLocationOnce(userId: number): Promise<void> {
  if (!userId || userId <= 0) return

  try {
    const { latitude, longitude } = await getLocationGcJ02()
    const lng = Number(longitude)
    const lat = Number(latitude)
    if (
      !Number.isFinite(lng) ||
      !Number.isFinite(lat) ||
      lng < -180 ||
      lng > 180 ||
      lat < -90 ||
      lat > 90
    ) {
      return
    }

    await postMaintainerLocation({
      user_id: userId,
      longitude: lng,
      latitude: lat,
    })
  } catch {
    /* 定位/网络失败时不提示，避免干扰维保使用 */
  }
}
