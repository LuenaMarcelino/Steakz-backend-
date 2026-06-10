import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Branches
  const [london, manchester, leeds, birmingham] = await Promise.all([
    prisma.branch.upsert({ where: { id: 1 }, update: {}, create: { name: 'Steakz London', city: 'London', address: '10 Oxford Street, London', phone: '020-1234-5678' } }),
    prisma.branch.upsert({ where: { id: 2 }, update: {}, create: { name: 'Steakz Manchester', city: 'Manchester', address: '5 Deansgate, Manchester', phone: '0161-234-5678' } }),
    prisma.branch.upsert({ where: { id: 3 }, update: {}, create: { name: 'Steakz Leeds', city: 'Leeds', address: '22 The Headrow, Leeds', phone: '0113-234-5678' } }),
    prisma.branch.upsert({ where: { id: 4 }, update: {}, create: { name: 'Steakz Birmingham', city: 'Birmingham', address: '8 Broad Street, Birmingham', phone: '0121-234-5678' } }),
  ]);

  console.log('Branches seeded:', london.city, manchester.city, leeds.city, birmingham.city);

  // Menu items — upsert by position; always update to keep names/prices correct
  const menuItems = [
    // Mains
    { name: 'Ribeye Steak',    description: '300g ribeye with chips and salad',               price: 28.99, category: 'Mains' },
    { name: 'Sirloin Steak',   description: '250g sirloin with peppercorn sauce',              price: 24.99, category: 'Mains' },
    { name: 'Chicken Burger',  description: 'Crispy chicken in brioche bun',                  price: 13.99, category: 'Mains' },
    { name: 'Steakz Burger',   description: '6oz beef patty with cheese and relish',           price: 14.99, category: 'Mains' },
    // Starters
    { name: 'Caesar Salad',    description: 'Romaine, parmesan, croutons',                    price: 9.99,  category: 'Starters' },
    { name: 'Prawn Cocktail',  description: 'King prawns, Marie Rose sauce, iceberg lettuce', price: 8.99,  category: 'Starters' },
    { name: 'Garlic Bread',    description: 'Toasted sourdough with garlic butter',           price: 4.99,  category: 'Starters' },
    // Sides
    { name: 'Loaded Fries',    description: 'Fries with cheese sauce and bacon bits',         price: 6.99,  category: 'Sides' },
    { name: 'Onion Rings',     description: 'Beer-battered onion rings',                      price: 4.99,  category: 'Sides' },
    { name: 'French Fries',    description: 'Classic crispy salted fries',                    price: 3.99,  category: 'Sides' },
    { name: 'Sweet Potato Fries', description: 'Crispy fried sweet potato fries',             price: 4.49,  category: 'Sides' },
    // Desserts
    { name: 'Chocolate Brownie', description: 'Warm brownie with vanilla ice cream',          price: 7.99,  category: 'Desserts' },
    { name: 'Cheesecake',      description: 'New York style cheesecake',                      price: 6.99,  category: 'Desserts' },
    // Drinks
    { name: 'Sparkling Water', description: '500ml bottle',                                   price: 2.50,  category: 'Drinks' },
    { name: 'Coke',            description: '330ml can',                                      price: 2.99,  category: 'Drinks' },
    { name: 'House Red Wine',  description: '175ml glass',                                    price: 5.99,  category: 'Drinks' },
  ];

  // Only create missing menu items — never overwrite or delete existing ones
  for (const item of menuItems) {
    const exists = await prisma.menuItem.findFirst({ where: { name: item.name } });
    if (!exists) await prisma.menuItem.create({ data: item });
  }
  console.log('Menu items seeded:', menuItems.length, 'items');

  // Users — all roles + all branches
  const hash = (p: string) => bcrypt.hash(p, 10);
  const users = [
    // Global roles
    { name: 'Alice Admin',       email: 'admin@steakz.com',             password: 'Admin123!',   role: 'ADMIN' as const,          branchId: null },
    { name: 'Harry HQ',          email: 'hq@steakz.com',                password: 'HQ1234!',     role: 'HQ_MANAGER' as const,     branchId: null },
    { name: 'Carlos Customer',   email: 'customer@example.com',         password: 'Customer1!',  role: 'CUSTOMER' as const,       branchId: null },
    // London
    { name: 'Ben Manager',       email: 'manager.london@steakz.com',    password: 'Branch123!',  role: 'BRANCH_MANAGER' as const, branchId: london.id },
    { name: 'Charlie Chef',      email: 'chef.london@steakz.com',       password: 'Chef1234!',   role: 'CHEF' as const,           branchId: london.id },
    { name: 'Wendy Waiter',      email: 'cashier.london@steakz.com',    password: 'Cash1234!',   role: 'CASHIER_WAITER' as const, branchId: london.id },
    // Manchester
    { name: 'Mia Manager',       email: 'manager.manchester@steakz.com', password: 'Branch123!', role: 'BRANCH_MANAGER' as const, branchId: manchester.id },
    { name: 'Chris Chef',        email: 'chef.manchester@steakz.com',   password: 'Chef1234!',   role: 'CHEF' as const,           branchId: manchester.id },
    { name: 'Will Waiter',       email: 'cashier.manchester@steakz.com', password: 'Cash1234!',  role: 'CASHIER_WAITER' as const, branchId: manchester.id },
    // Leeds
    { name: 'Leo Manager',       email: 'manager.leeds@steakz.com',     password: 'Branch123!',  role: 'BRANCH_MANAGER' as const, branchId: leeds.id },
    { name: 'Lucy Chef',         email: 'chef.leeds@steakz.com',        password: 'Chef1234!',   role: 'CHEF' as const,           branchId: leeds.id },
    { name: 'Sam Waiter',        email: 'cashier.leeds@steakz.com',     password: 'Cash1234!',   role: 'CASHIER_WAITER' as const, branchId: leeds.id },
    // Birmingham
    { name: 'Beth Manager',      email: 'manager.birmingham@steakz.com', password: 'Branch123!', role: 'BRANCH_MANAGER' as const, branchId: birmingham.id },
    { name: 'Dan Chef',          email: 'chef.birmingham@steakz.com',   password: 'Chef1234!',   role: 'CHEF' as const,           branchId: birmingham.id },
    { name: 'Faye Waiter',       email: 'cashier.birmingham@steakz.com', password: 'Cash1234!',  role: 'CASHIER_WAITER' as const, branchId: birmingham.id },
  ];

  for (const u of users) {
    const passwordHash = await hash(u.password);
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: { name: u.name, email: u.email, passwordHash, role: u.role, branchId: u.branchId },
    });
    console.log(`  Seeded: ${u.role} — ${u.email} / ${u.password}`);
  }

  // Clear existing inventory before reseeding to avoid duplicates
  await prisma.inventory.deleteMany({});

  // Inventory for all 4 branches — aligned with menu items
  const inv = (branchId: number, breadItem: string) => [
    // Mains
    { branchId, itemName: 'Ribeye Steak',        category: 'Mains',       quantity: 50,  unit: 'portions', lowStockThreshold: 15 },
    { branchId, itemName: 'Sirloin Steak',        category: 'Mains',       quantity: 40,  unit: 'portions', lowStockThreshold: 15 },
    { branchId, itemName: 'Chicken Burger',       category: 'Mains',       quantity: 8,   unit: 'portions', lowStockThreshold: 20 },
    { branchId, itemName: 'Steakz Burger',        category: 'Mains',       quantity: 55,  unit: 'portions', lowStockThreshold: 20 },
    // Starters
    { branchId, itemName: 'Caesar Salad',         category: 'Starters',    quantity: 30,  unit: 'portions', lowStockThreshold: 10 },
    { branchId, itemName: 'Prawn Cocktail',        category: 'Starters',    quantity: 7,   unit: 'portions', lowStockThreshold: 10 },
    { branchId, itemName: 'Garlic Bread',          category: 'Starters',    quantity: 40,  unit: 'portions', lowStockThreshold: 15 },
    // Sides
    { branchId, itemName: 'Loaded Fries',         category: 'Sides',       quantity: 70,  unit: 'portions', lowStockThreshold: 20 },
    { branchId, itemName: 'Onion Rings',          category: 'Sides',       quantity: 60,  unit: 'portions', lowStockThreshold: 20 },
    { branchId, itemName: 'French Fries',         category: 'Sides',       quantity: 80,  unit: 'portions', lowStockThreshold: 25 },
    { branchId, itemName: 'Sweet Potato Fries',   category: 'Sides',       quantity: 50,  unit: 'portions', lowStockThreshold: 15 },
    // Bread (varies per branch)
    { branchId, itemName: breadItem,              category: 'Bread',       quantity: 5,   unit: 'packs',    lowStockThreshold: 10 },
    // Desserts
    { branchId, itemName: 'Chocolate Brownie',    category: 'Desserts',    quantity: 25,  unit: 'portions', lowStockThreshold: 8  },
    { branchId, itemName: 'Cheesecake',           category: 'Desserts',    quantity: 2,   unit: 'whole',    lowStockThreshold: 4  },
    { branchId, itemName: 'Vanilla Ice Cream',    category: 'Desserts',    quantity: 8,   unit: 'tubs',     lowStockThreshold: 3  },
    // Drinks
    { branchId, itemName: 'Coke',                 category: 'Drinks',      quantity: 200, unit: 'cans',     lowStockThreshold: 40 },
    { branchId, itemName: 'Sparkling Water',      category: 'Drinks',      quantity: 60,  unit: 'bottles',  lowStockThreshold: 20 },
    { branchId, itemName: 'House Red Wine',       category: 'Drinks',      quantity: 18,  unit: 'bottles',  lowStockThreshold: 6  },
    { branchId, itemName: 'House White Wine',     category: 'Drinks',      quantity: 3,   unit: 'bottles',  lowStockThreshold: 6  },
    // Condiments
    { branchId, itemName: 'Peppercorn Sauce',     category: 'Condiments',  quantity: 20,  unit: 'portions', lowStockThreshold: 8  },
    { branchId, itemName: 'Ketchup',              category: 'Condiments',  quantity: 6,   unit: 'bottles',  lowStockThreshold: 4  },
    { branchId, itemName: 'Mayonnaise',           category: 'Condiments',  quantity: 6,   unit: 'bottles',  lowStockThreshold: 4  },
  ];

  await prisma.inventory.createMany({
    data: [
      ...inv(london.id,     'Brioche Buns'),
      ...inv(manchester.id, 'Burger Buns'),
      ...inv(leeds.id,      'Sourdough Rolls'),
      ...inv(birmingham.id, 'Ciabatta Rolls'),
    ],
  });
  console.log('Inventory seeded for all 4 branches (22 items each, several low-stock)');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
