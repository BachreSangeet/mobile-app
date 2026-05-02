import Appointment from '../Models/Appointment.js';

// @desc    Create a new appointment
// @route   POST /api/appointments
export const createAppointment = async (req, res) => {
  try {
    const { fullName, phone, date, reason, notes } = req.body;

    // Basic validation
    if (!fullName || !phone || !date || !reason) {
      return res.status(400).json({ message: "Please fill in all required fields" });
    }

    const newAppointment = await Appointment.create({
      fullName,
      phone,
      date,
      reason,
      notes,
    });

    res.status(201).json({
      success: true,
      data: newAppointment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};

// @desc    Get all appointments (Optional - for admin view)
export const getAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find().sort({ createdAt: -1 });
    res.status(200).json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update appointment status
// @route   PATCH /api/appointments/:id/status
export const updateAppointmentStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required',
      });
    }

    const updatedAppointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!updatedAppointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      });
    }

    res.status(200).json({
      success: true,
      data: updatedAppointment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update appointment status',
      error: error.message,
    });
  }
};
