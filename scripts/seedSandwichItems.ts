import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting to seed sandwich items...');

  // Find the Sandwiches category
  const sandwichesCategory = await prisma.category.findFirst({
    where: { name: 'Sandwiches' }
  });

  if (!sandwichesCategory) {
    console.error('Sandwiches category not found! Please run seedCategories.ts first.');
    process.exit(1);
  }

  console.log(`Found Sandwiches category with ID: ${sandwichesCategory.id}`);

  // List of sandwich items
  const sandwichItems = [
    // Vegetarian Sandwiches
    { 
      name: 'Veg. Grilled Sandwich', 
      description: 'Vegetarian. Classic grilled sandwich with assorted vegetables and cheese.',
      price: 70,
      preparationTime: 15,
      categoryId: sandwichesCategory.id
    },
    { 
      name: 'Corn and Paneer Sandwich', 
      description: 'Vegetarian. Grilled sandwich with sweet corn and cottage cheese filling.',
      price: 80,
      preparationTime: 15,
      categoryId: sandwichesCategory.id
    },
    { 
      name: 'Bar-B-Que Grilled Sandwich', 
      description: 'Vegetarian. Grilled sandwich with vegetables in BBQ sauce.',
      price: 80,
      preparationTime: 15,
      categoryId: sandwichesCategory.id
    },
    { 
      name: 'Mushroom Onion Grilled Sandwich', 
      description: 'Vegetarian. Grilled sandwich with sautéed mushrooms and caramelized onions.',
      price: 90,
      preparationTime: 15,
      categoryId: sandwichesCategory.id
    },
    { 
      name: 'Tandoori Paneer Tikka Grilled Sandwich', 
      description: 'Vegetarian. Grilled sandwich with marinated tandoori paneer tikka filling.',
      price: 100,
      preparationTime: 15,
      categoryId: sandwichesCategory.id
    },
    { 
      name: 'Eatos Special Grilled Sandwich', 
      description: 'Vegetarian. Our signature grilled sandwich with premium vegetables and special sauce.',
      price: 120,
      preparationTime: 20,
      categoryId: sandwichesCategory.id
    },
    
    // Non-Vegetarian Sandwiches
    { 
      name: 'Chicken Grilled Sandwich', 
      description: 'Non-vegetarian. Grilled sandwich with spiced chicken filling.',
      price: 80,
      preparationTime: 15,
      categoryId: sandwichesCategory.id
    },
    { 
      name: 'Spicy Chicken Sandwich', 
      description: 'Non-vegetarian. Grilled sandwich with spicy chicken filling and bell peppers.',
      price: 90,
      preparationTime: 15,
      categoryId: sandwichesCategory.id
    },
    { 
      name: 'Chicken Corn Grilled Sandwich', 
      description: 'Non-vegetarian. Grilled sandwich with chicken and sweet corn filling.',
      price: 100,
      preparationTime: 15,
      categoryId: sandwichesCategory.id
    },
    { 
      name: 'Bar-B-Que Chicken Sandwich', 
      description: 'Non-vegetarian. Grilled sandwich with BBQ-flavored chicken filling.',
      price: 100,
      preparationTime: 15,
      categoryId: sandwichesCategory.id
    },
    { 
      name: 'Tandoori Chicken Grilled Sandwich', 
      description: 'Non-vegetarian. Grilled sandwich with marinated tandoori chicken filling.',
      price: 120,
      preparationTime: 20,
      categoryId: sandwichesCategory.id
    },
    { 
      name: 'Eatos Special Chicken Grilled Sandwich', 
      description: 'Non-vegetarian. Our signature grilled sandwich with premium chicken and special sauce.',
      price: 130,
      preparationTime: 20,
      categoryId: sandwichesCategory.id
    }
  ];

  // Create sandwich items
  for (const item of sandwichItems) {
    const createdItem = await prisma.item.create({
      data: item
    });
    console.log(`Created sandwich item: ${createdItem.name} with ID: ${createdItem.id}`);
  }

  console.log('All sandwich items have been successfully created!');
}

main()
  .catch((e) => {
    console.error('Error during sandwich item seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  }); 