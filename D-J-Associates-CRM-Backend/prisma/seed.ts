import { PrismaClient, Prisma } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const adminPermissions = {
  role: {
    create: true,
    read: true,
    update: true,
    delete: true,
  },
  user: {
    create: true,
    read: true,
    update: true,
    delete: true,
  },
  company: {
    create: true,
    read: true,
    update: true,
    delete: true,
  },
  task: {
    create: true,
    read: true,
    update: true,
    delete: true,
  },
  ledger: {
    create: true,
    read: true,
    update: true,
    delete: true,
  },
  product: {
    create: true,
    read: true,
    update: true,
    delete: true,
  },
  stockGroup: {
    create: true,
    read: true,
    update: true,
    delete: true,
  },
  group: {
    create: true,
    read: true,
    update: true,
    delete: true,
  },
  customer: {
    create: true,
    read: true,
    update: true,
    delete: true,
  },
  supplier: {
    create: true,
    read: true,
    update: true,
    delete: true,
  },
  purchase: {
    create: true,
    read: true,
    update: true,
    delete: true,
  },
  sale: {
    create: true,
    read: true,
    update: true,
    delete: true,
  },
  quotation: {
    create: true,
    read: true,
    update: true,
    delete: true,
  },
  invoice: {
    create: true,
    read: true,
    update: true,
    delete: true,
  },
  payment: {
    create: true,
    read: true,
    update: true,
    delete: true,
  },
  receipt: {
    create: true,
    read: true,
    update: true,
    delete: true,
  },
  report: {
    create: true,
    read: true,
    update: true,
    delete: true,
  },
  setting: {
    create: true,
    read: true,
    update: true,
    delete: true,
  },
};

const userPermissions = {
  role: {
    create: false,
    read: true,
    update: false,
    delete: false,
  },
  user: {
    create: false,
    read: true,
    update: false,
    delete: false,
  },
  company: {
    create: false,
    read: true,
    update: false,
    delete: false,
  },
  task: {
    create: false,
    read: true,
    update: false,
    delete: false,
  },
  ledger: {
    create: false,
    read: true,
    update: false,
    delete: false,
  },
};

async function createGroupsIfNotExist(type: string, groups: { name: string; alias: string }[], adminId: number) {
  console.log(`Checking ${type} groups...`);

  for (const group of groups) {
    // Check if group with same name exists
    const existingGroup = await prisma.group.findFirst({
      where: {
        name: group.name,
        type: type as any
      }
    });

    if (!existingGroup) {
      console.log(`Creating ${type}: ${group.name}`);
      await prisma.group.create({
        data: {
          name: group.name,
          alias: group.alias,
          type: type as any,
          updatedById: adminId,
        },
      });
      console.log(`Created ${type}: ${group.name}`);
    } else {
      console.log(`${type} already exists: ${group.name}`);
    }
  }
}

async function main() {
  try {
    console.log('Starting seed process...');

    // Check if admin role exists
    let adminRole = await prisma.role.findFirst({
      where: { name: 'Admin' }
    });

    if (!adminRole) {
      console.log('Creating Admin role...');
      adminRole = await prisma.role.create({
        data: {
          name: 'Admin',
          permissions: adminPermissions,
          isGlobalAdmin: true,
        },
      });
      console.log('Admin role created successfully');
    } else {
      // Update existing admin role with all permissions
      console.log('Updating Admin role permissions...');
      adminRole = await prisma.role.update({
        where: { id: adminRole.id },
        data: {
          permissions: adminPermissions,
          isGlobalAdmin: true,
        },
      });
      console.log('Admin role updated successfully');
    }

    // Check if user role exists
    const userRole = await prisma.role.findFirst({
      where: { name: 'User' }
    });

    if (!userRole) {
      console.log('Creating User role...');
      await prisma.role.create({
        data: {
          name: 'User',
          permissions: userPermissions,
        },
      });
      console.log('User role created successfully');
    } else {
      console.log('User role already exists');
    }

    // Check if admin user exists
    const existingAdmin = await prisma.user.findFirst({
      where: { username: 'admin' }
    });

    if (!existingAdmin) {
      console.log('Creating admin user...');
      const adminPassword = await bcrypt.hash('admin123', 10);
      const userPassword = await bcrypt.hash('rishit123', 10);

      const admin = await prisma.user.create({
        data: {
          firstName: 'Admin',
          lastName: 'User',
          username: 'admin',
          password: adminPassword,
          email: 'admin@example.com',
          roleId: adminRole.id,
        },
      });
      console.log('Admin user created successfully');

      await prisma.user.create({
        data: {
          firstName: 'Risit',
          lastName: 'Patel',
          username: 'rishit',
          password: userPassword,
          email: 'rishit@example.com',
          roleId: adminRole.id,
        },
      });
      console.log('Regular user created successfully');

      // Create company only if admin user was just created
      console.log('Creating company...');
      await prisma.company.createMany({
        data: [
          {
            name: 'DJ Associates',
            notes: '',
            address:
              'B-201, Wall Street-2, Opp. Orient Club, Nr. Gujarat Collage Rly. Crossing, Ellisbridge, Ahmedabad',
            mobile: '+91 97129 46766',
            GSTno: '',
            landlineNo: '',
            salesEmails: ['info@djassociates.net.in'],
            marketingEmails: ['info@djassociates.net.in'],
            website: 'https://www.djassociates.net.in/',
            pinCode: '380006',
            image: 'https://www.djassociates.net.in/img/logo.jpg',
            updatedById: admin.id,
          },
        ],
      });
      console.log('Company created successfully');
    } else {
      console.log('Admin user already exists');
    }

    // Define groups for each type
    const unitGroups = [
      { name: 'BOX', alias: 'BOX' },
      { name: 'COIL', alias: 'COIL' },
      { name: 'KGS', alias: 'KGS' },
      { name: 'MTR', alias: 'MTR' },
      { name: 'NOS', alias: 'NOS' },
      { name: 'PKT', alias: 'PKT' },
      { name: 'ROLL', alias: 'ROLL' },
      { name: 'SET', alias: 'SET' },
    ];

    const ledgerTypeGroups = [
      { name: 'SUNDRY DEBTORS', alias: 'SUNDRY DEBTORS' },
      { name: 'Sundry Creditor for Transport Exp', alias: 'Sundry Creditor for Transport Exp' },
      { name: 'Sundry Creditor (MSME)', alias: 'Sundry Creditor (MSME)' },
      { name: 'SUNDRY CREDITORS', alias: 'SUNDRY CREDITORS' },
      { name: 'SUNDRY CREDITORS (IMPORT)', alias: 'SUNDRY CREDITORS (IMPORT)' },
    ];

    const stateGroups = [
      { name: 'Andhra Pradesh', alias: 'AP' },
      { name: 'Arunachal Pradesh', alias: 'AR' },
      { name: 'Assam', alias: 'AS' },
      { name: 'Bihar', alias: 'BR' },
      { name: 'Chhattisgarh', alias: 'CT' },
      { name: 'Goa', alias: 'GA' },
      { name: 'Gujarat', alias: 'GJ' },
      { name: 'Haryana', alias: 'HR' },
      { name: 'Himachal Pradesh', alias: 'HP' },
      { name: 'Jharkhand', alias: 'JH' },
      { name: 'Karnataka', alias: 'KA' },
      { name: 'Kerala', alias: 'KL' },
      { name: 'Madhya Pradesh', alias: 'MP' },
      { name: 'Maharashtra', alias: 'MH' },
      { name: 'Manipur', alias: 'MN' },
      { name: 'Meghalaya', alias: 'ML' },
      { name: 'Mizoram', alias: 'MZ' },
      { name: 'Nagaland', alias: 'NL' },
      { name: 'Odisha', alias: 'OR' },
      { name: 'Punjab', alias: 'PB' },
      { name: 'Rajasthan', alias: 'RJ' },
      { name: 'Sikkim', alias: 'SK' },
      { name: 'Tamil Nadu', alias: 'TN' },
      { name: 'Telangana', alias: 'TG' },
      { name: 'Tripura', alias: 'TR' },
      { name: 'Uttar Pradesh', alias: 'UP' },
      { name: 'Uttarakhand', alias: 'UT' },
      { name: 'West Bengal', alias: 'WB' },
      { name: 'Andaman and Nicobar Islands', alias: 'AN' },
      { name: 'Chandigarh', alias: 'CH' },
      { name: 'Dadra and Nagar Haveli and Daman and Diu', alias: 'DH' },
      { name: 'Delhi', alias: 'DL' },
      { name: 'Jammu and Kashmir', alias: 'JK' },
      { name: 'Ladakh', alias: 'LA' },
      { name: 'Lakshadweep', alias: 'LD' },
      { name: 'Puducherry', alias: 'PY' }
    ];

    const countryGroups = [
      { name: 'India', alias: 'IN' },
    ];

    const industryTypeGroups = [
      { name: 'Manufacturing', alias: 'MANUFACTURING' },
      { name: 'Automotive', alias: 'AUTOMOTIVE' },
      { name: 'Electronics', alias: 'ELECTRONICS' },
      { name: 'Construction', alias: 'CONSTRUCTION' },
      { name: 'Healthcare', alias: 'HEALTHCARE' },
    ];

    const businessTypeGroups = [
      { name: 'End User', alias: 'END_USER' },
      { name: 'Machine Manufacturer', alias: 'MACHINE_MANUFACTURER' },
      { name: 'Panel Builder', alias: 'PANEL_BUILDER' },
      { name: 'Trader', alias: 'TRADER' },
      { name: 'Dealer', alias: 'DEALER' },
      { name: 'Contractor', alias: 'CONTRACTOR' },
      { name: 'Retailer', alias: 'RETAILER' },
      { name: 'Service Provider', alias: 'SERVICE_PROVIDER' },
      { name: 'Other', alias: 'OTHER' },
    ];

    // Get admin ID for group creation
    const admin = await prisma.user.findFirst({
      where: { username: 'admin' }
    });

    if (!admin) {
      throw new Error('Admin user not found');
    }

    // Create groups if they don't exist
    await createGroupsIfNotExist('UNIT', unitGroups, admin.id);
    await createGroupsIfNotExist('LEDGER_TYPE', ledgerTypeGroups, admin.id);
    await createGroupsIfNotExist('STATE', stateGroups, admin.id);
    await createGroupsIfNotExist('COUNTRY', countryGroups, admin.id);
    await createGroupsIfNotExist('INDUSTRY_TYPE', industryTypeGroups, admin.id);
    await createGroupsIfNotExist('BUSINESS_TYPE', businessTypeGroups, admin.id);

    console.log('Seed process completed successfully');
  } catch (error) {
    console.error('Error during seed process:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error('Seed process failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });


