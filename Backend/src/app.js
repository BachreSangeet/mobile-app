import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import connectDB from './Config/db.js';
import appointmentRoutes from './Routers/appointmentRoutes.js'
import medicineRoutes from './Routers/medicineRoutes.js'
import doctorRoutes from './Routers/doctorRoutes.js';
import addressRoutes from './Routers/addressRoutes.js';
import cartRoutes from './Routers/cartRoutes.js';
import orderRoutes from './Routers/orderRoutes.js';
const app = express();
const PORT = process.env.PORT || 5008;

app.use(cors());
app.use(express.json());

app.use("/api/appointments", appointmentRoutes);
app.use("/api/medicines", medicineRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/addresses", addressRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);


const startServer = async () => {
  try {
    await connectDB();
    console.log('Connected to MongoDB');
    
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to connect to MongoDB', err);
    process.exit(1);
  }
};

startServer();
