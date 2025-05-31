import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting to seed soup items...');

  // First, find the Soups category
  const soupsCategory = await prisma.category.findFirst({
    where: { name: 'Soups' }
  });

  if (!soupsCategory) {
    console.error('Soups category not found! Please run seedCategories.ts first.');
    process.exit(1);
  }

  console.log(`Found Soups category with ID: ${soupsCategory.id}`);

  // List of soup items
  const soupItems = [
    // Veg Soups
    { 
      name: 'Cream of Tomato Soup', 
      description: 'Vegetarian. Rich and creamy tomato soup.',
      price: 60,
      preparationTime: 15,
      categoryId: soupsCategory.id
    },
    { 
      name: 'Vegetable Soup', 
      description: 'Vegetarian. Healthy mixed vegetable soup.',
      price: 60,
      preparationTime: 15,
      categoryId: soupsCategory.id
    },
    { 
      name: 'Sweet Corn Soup', 
      description: 'Vegetarian. Creamy soup made with sweet corn.',
      price: 60,
      preparationTime: 15,
      categoryId: soupsCategory.id
    },
    { 
      name: 'Lemon Coriander Soup', 
      description: 'Vegetarian. Refreshing soup with lemon and coriander flavors.',
      price: 60,
      preparationTime: 15,
      categoryId: soupsCategory.id
    },
    { 
      name: 'Mushroom Soup', 
      description: 'Vegetarian. Creamy soup made with fresh mushrooms.',
      price: 70,
      preparationTime: 15,
      categoryId: soupsCategory.id
    },
    { 
      name: 'Manchow Soup', 
      description: 'Vegetarian. Spicy Indo-Chinese soup with vegetables and fried noodles.',
      price: 70,
      preparationTime: 15,
      categoryId: soupsCategory.id
    },
    { 
      name: 'Veg Hot & Sour', 
      description: 'Vegetarian. Tangy and spicy soup with mixed vegetables.',
      price: 70,
      preparationTime: 15,
      categoryId: soupsCategory.id
    },
    { 
      name: 'Veg Talumein', 
      description: 'Vegetarian. Clear soup with vegetables and noodles.',
      price: 70,
      preparationTime: 15,
      categoryId: soupsCategory.id
    },
    
    // Non-Veg Soups
    { 
      name: 'Chicken Soup', 
      description: 'Non-vegetarian. Classic chicken soup with tender chicken pieces.',
      price: 70,
      preparationTime: 20,
      categoryId: soupsCategory.id
    },
    { 
      name: 'Chicken Lemon Coriander Soup', 
      description: 'Non-vegetarian. Refreshing chicken soup with lemon and coriander flavors.',
      price: 80,
      preparationTime: 20,
      categoryId: soupsCategory.id
    },
    { 
      name: 'Chicken Manchow', 
      description: 'Non-vegetarian. Spicy Indo-Chinese soup with chicken and fried noodles.',
      price: 80,
      preparationTime: 20,
      categoryId: soupsCategory.id
    },
    { 
      name: 'Chicken Hot n Sour', 
      description: 'Non-vegetarian. Tangy and spicy soup with chicken.',
      price: 80,
      preparationTime: 20,
      categoryId: soupsCategory.id
    },
    { 
      name: 'Chicken Tandoori Soup', 
      description: 'Non-vegetarian. Flavorful soup with tandoori-spiced chicken.',
      price: 80,
      preparationTime: 20,
      categoryId: soupsCategory.id
    },
    { 
      name: 'Chicken Talumein Soup', 
      description: 'Non-vegetarian. Clear soup with chicken and noodles.',
      price: 80,
      preparationTime: 20,
      categoryId: soupsCategory.id
    },
  ];

  // Find the Extras category for the extra items
  const extrasCategory = await prisma.category.findFirst({
    where: { name: 'Extras' }
  });

  if (!extrasCategory) {
    console.error('Extras category not found! Please run seedCategories.ts first.');
    process.exit(1);
  }

  console.log(`Found Extras category with ID: ${extrasCategory.id}`);

  // Extra items
  const extraItems = [
    { 
      name: 'Extra Bread Crumbs', 
      description: 'Additional bread crumbs for soups.',
      price: 10,
      preparationTime: 5,
      categoryId: extrasCategory.id
    },
    { 
      name: 'Extra Chicken', 
      description: 'Additional chicken portion for soups.',
      price: 20,
      preparationTime: 5,
      categoryId: extrasCategory.id
    },
  ];

  // Create soup items
  for (const item of soupItems) {
    const createdItem = await prisma.item.create({
      data: item
    });
    console.log(`Created soup item: ${createdItem.name} with ID: ${createdItem.id}`);
  }

  // Create extra items
  for (const item of extraItems) {
    const createdItem = await prisma.item.create({
      data: item
    });
    console.log(`Created extra item: ${createdItem.name} with ID: ${createdItem.id}`);
  }

  console.log('All soup and extra items have been successfully created!');
}

main()
  .catch((e) => {
    console.error('Error during soup item seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  }); 