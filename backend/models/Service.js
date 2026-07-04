const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  icon: {
    type: String,
    default: 'FiGlobe'
  },
  color: {
    type: String,
    default: '#6C63FF'
  },
  fields: [{
    fieldKey: { type: String, required: true }, // e.g. 'username', 'password', 'otp_mail'
    fieldLabel: { type: String, required: true }, // e.g. 'Tài khoản', 'Mật khẩu', 'Mail OTP'
    fieldType: { type: String, enum: ['text', 'password', 'email', 'textarea'], default: 'text' },
    isEnabled: { type: Boolean, default: true },
    order: { type: Number, default: 0 }
  }],
  settings: {
    smtpHost: { type: String, default: '' },
    smtpPort: { type: Number, default: 587 },
    smtpUser: { type: String, default: '' },
    smtpPass: { type: String, default: '' }, // Encrypted
    customFields: [{
      key: { type: String },
      label: { type: String },
      value: { type: String } // Encrypted
    }]
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Service', serviceSchema);
