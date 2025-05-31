import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting to seed roll items...');

  // Find the Rolls category
  const rollsCategory = await prisma.category.findFirst({
    where: { name: 'Rolls' }
  });

  if (!rollsCategory) {
    console.error('Rolls category not found! Please run seedCategories.ts first.');
    process.exit(1);
  }

  console.log(`Found Rolls category with ID: ${rollsCategory.id}`);

  // List of roll items
  const rollItems = [
    // Vegetarian Rolls
    { 
      name: 'Cheese Roll', 
      description: 'Vegetarian. Soft roll filled with melted cheese and spices.',
      price: 50,
      preparationTime: 15,
      categoryId: rollsCategory.id
    },
    { 
      name: 'Paneer Tikka Roll', 
      description: 'Vegetarian. Roll filled with marinated and grilled paneer tikka.',
      price: 60,
      preparationTime: 15,
      categoryId: rollsCategory.id
    },
    { 
      name: 'Mushroom Onion Roll', 
      description: 'Vegetarian. Roll filled with sautéed mushrooms and onions.',
      price: 70,
      preparationTime: 15,
      categoryId: rollsCategory.id
    },
    { 
      name: 'Capsicum Corn Roll', 
      description: 'Vegetarian. Roll filled with bell peppers and sweet corn.',
      price: 70,
      preparationTime: 15,
      categoryId: rollsCategory.id
    },
    { 
      name: 'Honey Paneer Roll', 
      description: 'Vegetarian. Roll filled with paneer cubes coated in honey-based sauce.',
      price: 80,
      preparationTime: 15,
      categoryId: rollsCategory.id
    },
    { 
      name: 'Soya Tikka Roll', 
      description: 'Vegetarian. Roll filled with marinated and grilled soya chunks.',
      price: 80,
      preparationTime: 15,
      categoryId: rollsCategory.id
    },
    
    // Non-Vegetarian Rolls
    { 
      name: 'Egg Roll', 
      description: 'Non-vegetarian. Classic roll filled with scrambled eggs.',
      price: 40,
      preparationTime: 15,
      categoryId: rollsCategory.id
    },
    { 
      name: 'Egg Masala Roll', 
      description: 'Non-vegetarian. Roll filled with spiced scrambled eggs.',
      price: 45,
      preparationTime: 15,
      categoryId: rollsCategory.id
    },
    { 
      name: 'Egg Paneer Roll', 
      description: 'Non-vegetarian. Roll filled with scrambled eggs and paneer.',
      price: 60,
      preparationTime: 15,
      categoryId: rollsCategory.id
    },
    { 
      name: 'Egg Smokey Bar-B-Que Roll', 
      description: 'Non-vegetarian. Roll filled with eggs in smoky BBQ sauce.',
      price: 70,
      preparationTime: 15,
      categoryId: rollsCategory.id
    },
    { 
      name: 'Chicken Roll', 
      description: 'Non-vegetarian. Roll filled with spiced chicken pieces.',
      price: 70,
      preparationTime: 15,
      categoryId: rollsCategory.id
    },
    { 
      name: 'Chicken Tandoori Roll', 
      description: 'Non-vegetarian. Roll filled with tandoori-flavored chicken.',
      price: 80,
      preparationTime: 15,
      categoryId: rollsCategory.id
    },
    { 
      name: 'Bar-B-Que Chicken Roll', 
      description: 'Non-vegetarian. Roll filled with BBQ-flavored chicken.',
      price: 80,
      preparationTime: 15,
      categoryId: rollsCategory.id
    },
    { 
      name: 'Lemon Chicken Roll', 
      description: 'Non-vegetarian. Roll filled with lemon-flavored chicken.',
      price: 90,
      preparationTime: 15,
      categoryId: rollsCategory.id
    },
    { 
      name: 'Mutton Roll', 
      description: 'Non-vegetarian. Roll filled with spiced mutton pieces.',
      price: 90,
      preparationTime: 20,
      categoryId: rollsCategory.id
    },
    { 
      name: 'Hot n Spice Mutton Roll', 
      description: 'Non-vegetarian. Roll filled with spicy mutton.',
      price: 90,
      preparationTime: 20,
      categoryId: rollsCategory.id
    },
    { 
      name: 'Keema Roll', 
      description: 'Non-vegetarian. Roll filled with spiced minced meat.',
      price: 100,
      preparationTime: 20,
      categoryId: rollsCategory.id
    }
  ];

  // Create roll items
  for (const item of rollItems) {
    const createdItem = await prisma.item.create({
      data: item
    });
    console.log(`Created roll item: ${createdItem.name} with ID: ${createdItem.id}`);
  }

  console.log('All roll items have been successfully created!');
}

main()
  .catch((e) => {
    console.error('Error during roll item seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  }); 