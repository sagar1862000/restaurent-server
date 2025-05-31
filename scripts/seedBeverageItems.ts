import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting to seed beverage items...');

  // Find the Beverages category
  const beveragesCategory = await prisma.category.findFirst({
    where: { name: 'Beverages' }
  });

  if (!beveragesCategory) {
    console.error('Beverages category not found! Please run seedCategories.ts first.');
    process.exit(1);
  }

  console.log(`Found Beverages category with ID: ${beveragesCategory.id}`);

  // List of beverage items
  const beverageItems = [
    { 
      name: 'Mineral Water', 
      description: 'Bottled mineral water.',
      price: 25,
      preparationTime: 1,
      categoryId: beveragesCategory.id
    },
    { 
      name: 'Cold Drink', 
      description: 'Assorted bottled soft drinks and sodas.',
      price: 40, // Estimated price since not listed
      preparationTime: 1,
      categoryId: beveragesCategory.id
    },
    { 
      name: 'Plain Tea', 
      description: 'Traditional Indian tea.',
      price: 20,
      preparationTime: 5,
      categoryId: beveragesCategory.id
    },
    { 
      name: 'Masala Tea', 
      description: 'Traditional Indian tea with aromatic spices.',
      price: 25,
      preparationTime: 5,
      categoryId: beveragesCategory.id
    },
    { 
      name: 'Hot Coffee', 
      description: 'Freshly brewed hot coffee.',
      price: 40,
      preparationTime: 5,
      categoryId: beveragesCategory.id
    },
    { 
      name: 'Hot Cream Coffee', 
      description: 'Freshly brewed hot coffee with cream.',
      price: 30,
      preparationTime: 5,
      categoryId: beveragesCategory.id
    },
    { 
      name: 'Cold Coffee', 
      description: 'Refreshing cold coffee.',
      price: 50,
      preparationTime: 10,
      categoryId: beveragesCategory.id
    },
    { 
      name: 'Cold Coffee with Ice Cream', 
      description: 'Refreshing cold coffee topped with ice cream.',
      price: 40,
      preparationTime: 10,
      categoryId: beveragesCategory.id
    },
    { 
      name: 'Milk (Plain/Flavoured)', 
      description: 'Choice of plain or flavored milk.',
      price: 40,
      preparationTime: 5,
      categoryId: beveragesCategory.id
    },
    { 
      name: 'Masala Yaa\'vda', 
      description: 'Traditional spiced drink.',
      price: 30,
      preparationTime: 10,
      categoryId: beveragesCategory.id
    },
    { 
      name: 'Hot Coffee (with Ice Cream)', 
      description: 'Hot coffee served with a scoop of ice cream.',
      price: 40,
      preparationTime: 10,
      categoryId: beveragesCategory.id
    },
    { 
      name: 'Cold Coffee (with Ice Cream)', 
      description: 'Premium cold coffee with ice cream.',
      price: 40,
      preparationTime: 10,
      categoryId: beveragesCategory.id
    },
    { 
      name: 'Fresh Lime Soda', 
      description: 'Refreshing soda with fresh lime juice. Choose sweet or salty.',
      price: 35,
      preparationTime: 5,
      categoryId: beveragesCategory.id
    },
    { 
      name: 'Lime Water', 
      description: 'Simple refreshing lime water.',
      price: 35,
      preparationTime: 5,
      categoryId: beveragesCategory.id
    },
    { 
      name: 'Lassi (Sweet/Salted)', 
      description: 'Traditional yogurt-based drink. Available in sweet or salted flavors.',
      price: 35,
      preparationTime: 10,
      categoryId: beveragesCategory.id
    },
    { 
      name: 'Mint Mojito', 
      description: 'Refreshing mint-flavored mocktail with lime and soda.',
      price: 50,
      preparationTime: 10,
      categoryId: beveragesCategory.id
    }
  ];

  // Create beverage items
  for (const item of beverageItems) {
    const createdItem = await prisma.item.create({
      data: item
    });
    console.log(`Created beverage item: ${createdItem.name} with ID: ${createdItem.id}`);
  }

  console.log('All beverage items have been successfully created!');
}

main()
  .catch((e) => {
    console.error('Error during beverage item seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  }); 