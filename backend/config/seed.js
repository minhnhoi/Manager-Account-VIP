const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('../models/User');
const Service = require('../models/Service');
const Account = require('../models/Account');
const { encrypt } = require('../utils/encryption');

/**
 * Seed the database with initial admin user and sample data
 * Only seeds if no admin user exists
 * @returns {Promise<void>}
 */
const seedDatabase = async () => {
  try {
    // Check if admin already exists
    const adminExists = await User.findOne({ role: 'admin' });
    if (adminExists) {
      console.log('ℹ️  Admin user already exists. Skipping seed.');
      return;
    }

    console.log('🌱 Seeding database...');

    // Create admin user
    const hashedPassword = await bcrypt.hash(
      process.env.ADMIN_PASSWORD || 'Admin@123456',
      12
    );

    const admin = await User.create({
      email: process.env.ADMIN_EMAIL || 'admin@example.com',
      password: hashedPassword,
      displayName: process.env.ADMIN_NAME || 'Administrator',
      role: 'admin',
      isActive: true,
    });

    console.log(`✅ Admin user created: ${admin.email}`);

    // Create sample services
    const gmailService = await Service.create({
      name: 'Gmail',
      description: 'Google email service accounts',
      icon: 'FiMail',
      color: '#EA4335',
      fields: [
        { fieldKey: 'email', fieldLabel: 'Email Address', fieldType: 'email', isEnabled: true, order: 1 },
        { fieldKey: 'password', fieldLabel: 'Password', fieldType: 'password', isEnabled: true, order: 2 },
        { fieldKey: 'recoveryEmail', fieldLabel: 'Recovery Email', fieldType: 'email', isEnabled: true, order: 3 },
        { fieldKey: 'phone', fieldLabel: 'Phone Number', fieldType: 'text', isEnabled: true, order: 4 },
      ],
      createdBy: admin._id,
    });

    const facebookService = await Service.create({
      name: 'Facebook',
      description: 'Facebook social media accounts',
      icon: 'FiFacebook',
      color: '#1877F2',
      fields: [
        { fieldKey: 'email', fieldLabel: 'Email / Phone', fieldType: 'text', isEnabled: true, order: 1 },
        { fieldKey: 'password', fieldLabel: 'Password', fieldType: 'password', isEnabled: true, order: 2 },
        { fieldKey: 'twoFACode', fieldLabel: '2FA Code', fieldType: 'password', isEnabled: true, order: 3 },
      ],
      createdBy: admin._id,
    });

    const discordService = await Service.create({
      name: 'Discord',
      description: 'Discord communication accounts',
      icon: 'FiMessageCircle',
      color: '#5865F2',
      fields: [
        { fieldKey: 'email', fieldLabel: 'Email', fieldType: 'email', isEnabled: true, order: 1 },
        { fieldKey: 'password', fieldLabel: 'Password', fieldType: 'password', isEnabled: true, order: 2 },
        { fieldKey: 'token', fieldLabel: 'Bot Token', fieldType: 'password', isEnabled: false, order: 3 },
      ],
      createdBy: admin._id,
    });

    // Create sample accounts
    await Account.create({
      serviceId: gmailService._id,
      label: 'Main Work Email',
      data: [
        { fieldKey: 'email', value: encrypt('workuser@gmail.com') },
        { fieldKey: 'password', value: encrypt('SuperSecure123!') },
        { fieldKey: 'recoveryEmail', value: encrypt('backup@outlook.com') },
        { fieldKey: 'phone', value: encrypt('+1234567890') },
      ],
      notes: encrypt('Primary work email account'),
      status: 'active',
      createdBy: admin._id,
    });

    await Account.create({
      serviceId: facebookService._id,
      label: 'Company Page Admin',
      data: [
        { fieldKey: 'email', value: encrypt('admin@company.com') },
        { fieldKey: 'password', value: encrypt('FbPass456!') },
        { fieldKey: 'twoFACode', value: encrypt('JBSWY3DPEHPK3PXP') },
      ],
      notes: encrypt('Facebook page admin account'),
      status: 'active',
      createdBy: admin._id,
    });

    console.log('✅ Sample services and accounts created');
    console.log('🌱 Database seeding completed!');
  } catch (error) {
    console.error(`❌ Seeding error: ${error.message}`);
  }
};

module.exports = seedDatabase;
