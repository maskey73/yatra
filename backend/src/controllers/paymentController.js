const crypto = require('crypto');
const axios = require('axios');
const Booking = require('../models/Booking');
const User = require('../models/User');
const { sendEmail } = require('../utils/email');
const { paymentInvoiceTemplate } = require('../utils/emailTemplates');
const { createAndEmit } = require('../utils/notificationService');

const ESEWA_SECRET_KEY = process.env.ESEWA_SECRET_KEY || '8gBm/:&EnhH.1/q';
const ESEWA_PRODUCT_CODE = process.env.ESEWA_PRODUCT_CODE || 'EPAYTEST';
const ESEWA_PAYMENT_URL = process.env.ESEWA_PAYMENT_URL || 'https://rc-epay.esewa.com.np/api/epay/main/v2/form';
const ESEWA_STATUS_URL = process.env.ESEWA_STATUS_URL || 'https://rc.esewa.com.np/api/epay/transaction/status/';

// Generate HMAC-SHA256 signature for eSewa
const generateEsewaSignature = (message) => {
  const hmac = crypto.createHmac('sha256', ESEWA_SECRET_KEY);
  hmac.update(message);
  return hmac.digest('base64');
};

// @desc    Initiate eSewa payment
// @route   POST /api/payments/initiate
// @access  Private (Tourist)
exports.initiatePayment = async (req, res) => {
  try {
    const { bookingId } = req.body;

    const booking = await Booking.findById(bookingId)
      .populate('guide', 'name email')
      .populate('tourist', 'name email');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.tourist._id.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to pay for this booking' });
    }

    if (booking.status !== 'confirmed') {
      return res.status(400).json({ success: false, message: 'Booking must be confirmed before payment' });
    }

    if (booking.paymentStatus === 'paid') {
      return res.status(400).json({ success: false, message: 'This booking has already been paid' });
    }

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    // UUID: short alphanumeric, eSewa-friendly
    const transaction_uuid = `yatra${booking._id.toString().slice(-8)}${Date.now().toString(36)}`;
    // Ensure integer amount (eSewa doesn't accept decimals)
    const total_amount = Math.round(booking.totalPrice);

    // Signature message: total_amount,transaction_uuid,product_code
    const signedFieldNames = 'total_amount,transaction_uuid,product_code';
    const signatureMessage = `total_amount=${total_amount},transaction_uuid=${transaction_uuid},product_code=${ESEWA_PRODUCT_CODE}`;
    const signature = generateEsewaSignature(signatureMessage);

    console.log('eSewa payment initiated:', { transaction_uuid, total_amount, signature: signature.substring(0, 10) + '...' });

    // Save transaction UUID for later verification
    booking.paymentPidx = transaction_uuid;
    booking.paymentMethod = 'esewa';
    await booking.save();

    // Return form data for frontend to submit
    res.status(200).json({
      success: true,
      data: {
        payment_url: ESEWA_PAYMENT_URL,
        formData: {
          amount: total_amount,
          tax_amount: 0,
          total_amount: total_amount,
          transaction_uuid: transaction_uuid,
          product_code: ESEWA_PRODUCT_CODE,
          product_service_charge: 0,
          product_delivery_charge: 0,
          success_url: `${frontendUrl}/user/bookings/payment-success`,
          failure_url: `${frontendUrl}/user/bookings/payment-failure`,
          signed_field_names: signedFieldNames,
          signature: signature,
        }
      }
    });
  } catch (error) {
    console.error('Payment initiation error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to initiate payment', error: error.message });
  }
};

// @desc    Verify eSewa payment (called after redirect back)
// @route   POST /api/payments/verify
// @access  Private (Tourist)
exports.verifyPayment = async (req, res) => {
  try {
    const { encodedData } = req.body;

    if (!encodedData) {
      return res.status(400).json({ success: false, message: 'Payment data is required' });
    }

    // Decode base64 response from eSewa
    let paymentData;
    try {
      const decodedStr = Buffer.from(encodedData, 'base64').toString('utf-8');
      paymentData = JSON.parse(decodedStr);
    } catch (parseErr) {
      return res.status(400).json({ success: false, message: 'Invalid payment data format' });
    }

    const { transaction_uuid, transaction_code, status, total_amount, product_code, signed_field_names, signature } = paymentData;

    // Verify signature
    if (signed_field_names && signature) {
      const fields = signed_field_names.split(',');
      const signatureMessage = fields.map(f => `${f}=${paymentData[f]}`).join(',');
      const expectedSignature = generateEsewaSignature(signatureMessage);

      if (expectedSignature !== signature) {
        return res.status(400).json({ success: false, message: 'Payment signature verification failed' });
      }
    }

    // Find booking by transaction_uuid
    const booking = await Booking.findOne({ paymentPidx: transaction_uuid });

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found for this payment' });
    }

    // Also verify with eSewa's status API
    try {
      const statusResponse = await axios.get(ESEWA_STATUS_URL, {
        params: {
          product_code: ESEWA_PRODUCT_CODE,
          total_amount: total_amount,
          transaction_uuid: transaction_uuid,
        },
        headers: { 'Accept': 'application/json' }
      });

      if (statusResponse.data.status !== 'COMPLETE') {
        return res.status(400).json({
          success: false,
          message: `Payment not completed. Status: ${statusResponse.data.status}`,
          data: { status: statusResponse.data.status, bookingId: booking._id }
        });
      }
    } catch (statusErr) {
      console.error('eSewa status check error:', statusErr.message);
      // If status API fails but we have COMPLETE from redirect, still proceed
      if (status !== 'COMPLETE') {
        return res.status(400).json({ success: false, message: 'Payment verification failed' });
      }
    }

    // Mark as paid
    booking.paymentStatus = 'paid';
    booking.paymentTransactionId = transaction_code || transaction_uuid;
    booking.paymentDate = new Date();
    booking.paymentDetails = paymentData;
    await booking.save();

    // Send invoice email
    const tourist = await User.findById(booking.tourist);
    const guide = await User.findById(booking.guide);

    if (tourist && guide) {
      try {
        const invoiceHtml = paymentInvoiceTemplate(booking, tourist, guide);
        await sendEmail(tourist.email, 'Payment Invoice - Yatra Nepal', invoiceHtml);
        booking.invoiceSent = true;
        await booking.save();
      } catch (emailErr) {
        console.error('Failed to send invoice email:', emailErr.message);
      }

      try {
        await createAndEmit(
          guide._id.toString(),
          'payment_received',
          'Payment Received',
          `${tourist.name} has paid Rs. ${booking.totalPrice.toLocaleString()} via eSewa`,
          { bookingId: booking._id }
        );
      } catch (notifErr) {
        console.error('Notification error (payment):', notifErr.message);
      }
    }

    res.status(200).json({
      success: true,
      message: 'Payment verified successfully',
      data: {
        bookingId: booking._id,
        paymentStatus: 'paid',
        transactionId: transaction_code || transaction_uuid,
        amount: total_amount,
      }
    });
  } catch (error) {
    console.error('Payment verification error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to verify payment', error: error.message });
  }
};

// @desc    Select cash payment (Tourist marks as pay-by-cash)
// @route   POST /api/payments/cash
// @access  Private (Tourist)
exports.selectCashPayment = async (req, res) => {
  try {
    const { bookingId } = req.body;

    const booking = await Booking.findById(bookingId)
      .populate('guide', 'name email')
      .populate('tourist', 'name email');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.tourist._id.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (booking.status !== 'confirmed') {
      return res.status(400).json({ success: false, message: 'Booking must be confirmed before payment' });
    }

    if (booking.paymentStatus === 'paid') {
      return res.status(400).json({ success: false, message: 'Already paid' });
    }

    booking.paymentMethod = 'cash';
    booking.paymentStatus = 'pending';
    await booking.save();

    try {
      await createAndEmit(
        booking.guide._id.toString(),
        'payment_received',
        'Cash Payment Selected',
        `${req.user.name} selected cash payment for Rs. ${booking.totalPrice.toLocaleString()}. Collect payment and confirm.`,
        { bookingId: booking._id }
      );
    } catch (notifErr) {
      console.error('Notification error (cash payment):', notifErr.message);
    }

    res.status(200).json({
      success: true,
      message: 'Cash payment selected. Please pay the guide directly.',
      data: { bookingId: booking._id, paymentMethod: 'cash', amount: booking.totalPrice }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// @desc    Confirm cash payment received (Guide confirms)
// @route   POST /api/payments/confirm-cash
// @access  Private (Guide)
exports.confirmCashPayment = async (req, res) => {
  try {
    const { bookingId } = req.body;

    const booking = await Booking.findById(bookingId)
      .populate('tourist', 'name email');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.guide.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (booking.paymentStatus === 'paid') {
      return res.status(400).json({ success: false, message: 'Already marked as paid' });
    }

    booking.paymentStatus = 'paid';
    booking.paymentMethod = 'cash';
    booking.paymentDate = new Date();
    booking.paymentTransactionId = `CASH-${Date.now()}`;
    await booking.save();

    try {
      await createAndEmit(
        booking.tourist._id.toString(),
        'payment_received',
        'Payment Confirmed',
        `${req.user.name} confirmed receiving your cash payment of Rs. ${booking.totalPrice.toLocaleString()}`,
        { bookingId: booking._id }
      );
    } catch (notifErr) {
      console.error('Notification error (confirm cash):', notifErr.message);
    }

    res.status(200).json({
      success: true,
      message: 'Cash payment confirmed',
      data: { bookingId: booking._id, paymentStatus: 'paid' }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// @desc    Get payment status for a booking
// @route   GET /api/payments/:bookingId/status
// @access  Private
exports.getPaymentStatus = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.bookingId)
      .select('paymentStatus paymentMethod paymentTransactionId paymentDate totalPrice');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    res.status(200).json({
      success: true,
      data: {
        paymentStatus: booking.paymentStatus,
        paymentMethod: booking.paymentMethod,
        transactionId: booking.paymentTransactionId,
        paymentDate: booking.paymentDate,
        amount: booking.totalPrice
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};
