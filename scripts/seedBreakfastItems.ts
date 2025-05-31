import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting to seed breakfast items...');

  // Find the Breakfast category
  const breakfastCategory = await prisma.category.findFirst({
    where: { name: 'Breakfast' }
  });

  if (!breakfastCategory) {
    console.error('Breakfast category not found! Please run seedCategories.ts first.');
    process.exit(1);
  }

  console.log(`Found Breakfast category with ID: ${breakfastCategory.id}`);

  // List of breakfast items
  const breakfastItems = [
    { 
      name: 'Aloo Parantha', 
      description: 'Flavorful flatbread stuffed with spiced potato filling. Served with curd and pickle.',
      price: 30,
      preparationTime: 15,
      categoryId: breakfastCategory.id
    },
    { 
      name: 'Mix Parantha', 
      description: 'Flavorful flatbread stuffed with mixed vegetable filling. Served with curd and pickle.',
      price: 30,
      preparationTime: 15,
      categoryId: breakfastCategory.id
    },
    { 
      name: 'Gobhi Parantha', 
      description: 'Flavorful flatbread stuffed with spiced cauliflower filling. Served with curd and pickle.',
      price: 30,
      preparationTime: 15,
      categoryId: breakfastCategory.id
    },
    { 
      name: 'Onion Parantha', 
      description: 'Flavorful flatbread stuffed with spiced onion filling. Served with curd and pickle.',
      price: 30,
      preparationTime: 15,
      categoryId: breakfastCategory.id
    },
    { 
      name: 'Egg Parantha', 
      description: 'Flavorful flatbread stuffed with spiced egg filling. Served with curd and pickle.',
      price: 40,
      preparationTime: 15,
      categoryId: breakfastCategory.id
    },
    { 
      name: 'Garlic Parantha', 
      description: 'Flavorful flatbread stuffed with garlic and spices. Served with curd and pickle.',
      price: 40,
      preparationTime: 15,
      categoryId: breakfastCategory.id
    },
    { 
      name: 'Paneer Parantha', 
      description: 'Flavorful flatbread stuffed with spiced cottage cheese filling. Served with curd and pickle.',
      price: 40,
      preparationTime: 15,
      categoryId: breakfastCategory.id
    },
    { 
      name: 'Methi Parantha', 
      description: 'Flavorful flatbread stuffed with fenugreek leaves and spices. Served with curd and pickle.',
      price: 40,
      preparationTime: 15,
      categoryId: breakfastCategory.id
    },
    { 
      name: 'Bread Omelette', 
      description: 'Fluffy egg omelette served with toasted bread slices.',
      price: 60,
      preparationTime: 10,
      categoryId: breakfastCategory.id
    },
    { 
      name: 'French Toast (4 Pcs)', 
      description: 'Bread slices dipped in egg batter and fried to golden perfection. Served with maple syrup.',
      price: 80,
      preparationTime: 15,
      categoryId: breakfastCategory.id
    }
  ];

  // Create breakfast items
  for (const item of breakfastItems) {
    const createdItem = await prisma.item.create({
      data: item
    });
    console.log(`Created breakfast item: ${createdItem.name} with ID: ${createdItem.id}`);
  }

  console.log('All breakfast items have been successfully created!');
}

main()
  .catch((e) => {
    console.error('Error during breakfast item seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  }); 