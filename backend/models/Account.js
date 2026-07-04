const mongoose = require('mongoose');

const accountSchema = new mongoose.Schema({
  serviceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service',
    required: true
  },
  label: {
    type: String,
    required: true,
    trim: true
  },
  data: [{
    fieldKey: { type: String, required: true },
    value: { type: String, required: true } // Encrypted application level
  }],
  notes: {
    type: String, // Encrypted application level
    default: ''
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended'],
    default: 'active'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Account', accountSchema);
