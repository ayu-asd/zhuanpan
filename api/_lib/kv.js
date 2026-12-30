import { Redis } from '@upstash/redis'

let client
function getRedis() {
  if (client) return client
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) {
    throw new Error('未配置 Redis：请设置 KV_REST_API_URL/KV_REST_API_TOKEN 或 UPSTASH_REDIS_REST_URL/UPSTASH_REDIS_REST_TOKEN')
  }
  client = new Redis({ url, token })
  return client
}

const USER_KEY = (ghId) => `user:${ghId}`
const WHEELS_KEY = (userId) => `wheels:${userId}`
const HISTORY_KEY = (userId) => `history:${userId}`

function makeId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

export async function getUserByGhId(ghId) {
  return await getRedis().get(USER_KEY(ghId))
}

export async function saveUser(user) {
  await getRedis().set(USER_KEY(user.github_id), user)
}

export async function getWheels(userId) {
  return (await getRedis().get(WHEELS_KEY(userId))) || []
}

export async function saveWheels(userId, wheels) {
  await getRedis().set(WHEELS_KEY(userId), wheels)
}

export async function getHistory(userId) {
  return (await getRedis().get(HISTORY_KEY(userId))) || []
}

export async function saveHistory(userId, history) {
  const clean = history.slice().reverse().map(h => ({
    id: h.id || makeId(),
    wheelId: h.wheelId || '',
    wheelName: h.wheelName || '',
    itemId: h.itemId || '',
    itemText: h.itemText || '',
    timestamp: h.timestamp || new Date().toISOString()
  }))
  await getRedis().set(HISTORY_KEY(userId), clean.slice(0, 200))
  return clean
}
