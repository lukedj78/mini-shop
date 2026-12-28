import 'server-only'
import { getLocale } from 'next-intl/server'
import { cache } from 'react'
import { getDb } from '@/lib/db'
import { getOrder, listOrders } from '@/lib/shop/orders'

export const getOrders = cache(async (userId: string) => listOrders(getDb(), userId, await getLocale()))

export const getOrderOf = cache(async (userId: string, number: string) => getOrder(getDb(), userId, number, await getLocale()))
