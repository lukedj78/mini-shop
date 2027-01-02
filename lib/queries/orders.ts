import 'server-only'
import { getLocale } from 'next-intl/server'
import { cache } from 'react'
import { getDb } from '@/lib/db'
import { getOrder, getReceipt, listBoughtProjects, listOrdersPage } from '@/lib/shop/orders'

export const getOrdersPage = cache(async (userId: string, asked?: string) => listOrdersPage(getDb(), userId, await getLocale(), asked))

export const getBoughtProjects = cache(async (userId: string) => listBoughtProjects(getDb(), userId, await getLocale()))

export const getOrderOf = cache(async (userId: string, number: string) => getOrder(getDb(), userId, number, await getLocale()))

export const getReceiptOf = cache(async (userId: string, number: string) => getReceipt(getDb(), userId, number, await getLocale()))
