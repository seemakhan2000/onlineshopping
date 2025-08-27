import Order from '../models/order.model.js';

// Get all orders
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().populate('userId');
    res.status(200).json(orders);
  } catch (err) {
    res.status(500).json({ error: "Server error fetching orders" });
  }
};

export  const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate("userId");
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: "Error fetching order." });
  }
};

// Place new order
export const placeOrder = async (req, res) => {
  try {
   const { userId, items, shippingAddress, billingAddress, totalAmount, paymentMethod } = req.body;

    if (!items || !items.length || !shippingAddress || !totalAmount) {
      return res.status(400).json({ error: "Missing required fields" });
    }
const newOrder = new Order({
  userId: userId || null,
  items,
  shippingAddress,
  billingAddress,
  totalAmount,
  paymentMethod
});

    const savedOrder = await newOrder.save();
    res.status(201).json({ message: "Order placed successfully", order: savedOrder });
  } catch (error) {
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// Delete order
export const deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedOrder = await Order.findByIdAndDelete(id);

    if (!deletedOrder) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.status(200).json({ message: "Order deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: "Server error while deleting order" });
  }
};

// Confirm order
export const confirmOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedOrder = await Order.findByIdAndUpdate(
      id,
      { status: "Confirmed" },
      { new: true }
    );

    if (!updatedOrder) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.status(200).json(updatedOrder);
  } catch (error) {
    res.status(500).json({ message: "Error confirming order", error });
  }
};
