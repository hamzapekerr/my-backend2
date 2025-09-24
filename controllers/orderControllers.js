import orderModel from "../models/orderModels.js"
import userModel from "../models/userModels.js"
import productModel from "../models/productModels.js"
import Stripe from "stripe"
import jwt from "jsonwebtoken"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)
const currency = 'usd'
const deliveryCharge = 12

// --- Place Order (Cash on Delivery) ---
const placeOrder = async (req, res) => {
  try {
    const { userId, amount, address } = req.body;

    const userData = await userModel.findById(userId);
    if (!userData) {
      return res.status(404).json({ success: false, message: "Kullanıcı bulunamadı" });
    }

    const items = await Promise.all(
      Object.entries(userData.cartData).map(async ([itemId, quantity]) => {
        const product = await productModel.findById(itemId);
        if (!product) throw new Error("Ürün bulunamadı");
        return {
          itemId,
          name: product.name,
          image: product.image,
          price: product.price,
          quantity
        };
      })
    );

    if (items.length === 0) {
      return res.json({ success: false, message: "Sepet boş" });
    }

    const orderData = {
      userId,
      items,
      amount,
      address,
      paymentMethod: "Kapıda Ödeme",
      payment: false,
      date: Date.now()
    };

    const newOrder = new orderModel(orderData);
    await newOrder.save();

    await userModel.findByIdAndUpdate(userId, { cartData: {} });
    res.json({ success: true, message: "Sipariş verildi" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Sipariş verilemedi" });
  }
};

// --- Place Order with Stripe ---
const placeOrderStripe = async (req, res) => {
  try {
    const { userId, amount, address } = req.body;
    const { origin } = req.headers;

    const userData = await userModel.findById(userId);
    if (!userData) return res.json({ success: false, message: "Kullanıcı bulunamadı" });

    const items = await Promise.all(
      Object.entries(userData.cartData).map(async ([itemId, quantity]) => {
        const product = await productModel.findById(itemId);
        if (!product) throw new Error("Ürün bulunamadı");
        return {
          itemId,
          name: product.name,
          image: product.image,
          price: product.price,
          quantity
        };
      })
    );

    if (items.length === 0) return res.json({ success: false, message: "Sepet boş" });

    const orderData = {
      userId,
      items,
      amount,
      address,
      paymentMethod: "Stripe",
      payment: false,
      date: Date.now()
    };

    const newOrder = new orderModel(orderData);
    await newOrder.save();

    // Stripe line_items
    const line_items = items.map(item => ({
      price_data: {
        currency,
        product_data: { name: item.name },
        unit_amount: item.price * 100
      },
      quantity: item.quantity
    }));

    // Add delivery charge
    line_items.push({
      price_data: {
        currency,
        product_data: { name: "Kargo Ücreti" },
        unit_amount: deliveryCharge * 100
      },
      quantity: 1
    });

    const session = await stripe.checkout.sessions.create({
      success_url: `${origin}/verify?success=true&orderId=${newOrder._id}`,
      cancel_url: `${origin}/verify?success=false&orderId=${newOrder._id}`,
      line_items,
      mode: "payment"
    });

    res.json({ success: true, session_url: session.url });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Stripe siparişi oluşturulamadı" });
  }
};

// --- Verify Stripe Payment ---
const verifyStripe = async (req, res) => {
  const { orderId, success, userId } = req.body;

  try {
    if (success === "true") {
      await orderModel.findByIdAndUpdate(orderId, { payment: true });
      await userModel.findByIdAndUpdate(userId, { cartData: {} });
      res.json({ success: true });
    } else {
      await orderModel.findByIdAndDelete(orderId);
      res.json({ success: false });
    }
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// --- Get All Orders (Admin) ---
const allOrder = async (req, res) => {
  try {
    const orders = await orderModel.find({});
    res.json({ success: true, orders });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// --- Get User Orders ---
const userOrder = async (req, res) => {
  try {
    const token = req.headers.token;
    if (!token) return res.json({ success: false, message: "Token yok" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.id;

    const orders = await orderModel.find({ userId }).sort({ date: -1 });
    return res.json({ success: true, orders });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Sipariş bilgileri alınamadı" });
  }
};

// --- Update Order Status (Admin) ---
const updateStatus = async (req, res) => {
  try {
    const { orderId, status } = req.body;
    const order = await orderModel.findByIdAndUpdate(orderId, { status }, { new: true });
    if (!order) return res.json({ success: false, message: "Sipariş bulunamadı" });

    res.json({ success: true, message: "Sipariş durumu güncellendi" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

export { placeOrder, verifyStripe, placeOrderStripe, allOrder, userOrder, updateStatus }
