import express from 'express'
import adminAuth from '../middleware/adminAuth.js'
import authUser from '../middleware/auth.js'
import {
  placeOrder,
  verifyStripe,
  placeOrderStripe,
  allOrder,
  userOrder,
  updateStatus
} from '../controllers/orderControllers.js'

const orderRouter = express.Router()

// Admin routes
orderRouter.post('/list', adminAuth, allOrder)
orderRouter.post('/status', adminAuth, updateStatus)

// User routes
orderRouter.post('/place', authUser, placeOrder)
orderRouter.post('/stripe', authUser, placeOrderStripe)
orderRouter.post('/verifyStripe', authUser, verifyStripe)
orderRouter.post('/userorders', authUser, userOrder)

export default orderRouter
