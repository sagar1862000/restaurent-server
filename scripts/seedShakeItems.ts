import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting to seed shake items...');

  // Find the Shakes category
  const shakesCategory = await prisma.category.findFirst({
    where: { name: 'Shakes' }
  });

  if (!shakesCategory) {
    console.error('Shakes category not found! Please run seedCategories.ts first.');
    process.exit(1);
  }

  console.log(`Found Shakes category with ID: ${shakesCategory.id}`);

  // List of shake items
  const shakeItems = [
    { 
      name: 'Vanilla Shake', 
      description: 'Creamy milkshake with smooth vanilla flavor.',
      price: 70,
      preparationTime: 10,
      categoryId: shakesCategory.id
    },
    { 
      name: 'Butter Scotch Shake', 
      description: 'Creamy milkshake with rich butterscotch flavor.',
      price: 70,
      preparationTime: 10,
      categoryId: shakesCategory.id
    },
    { 
      name: 'Strawberry Shake', 
      description: 'Creamy milkshake with sweet strawberry flavor.',
      price: 70,
      preparationTime: 10,
      categoryId: shakesCategory.id
    },
    { 
      name: 'Kit Kat Shake', 
      description: 'Creamy milkshake blended with Kit Kat chocolate wafers.',
      price: 70,
      preparationTime: 10,
      categoryId: shakesCategory.id
    },
    { 
      name: 'Chocossise Blast Shake', 
      description: 'Intense chocolate milkshake with a special choco twist.',
      price: 80,
      preparationTime: 10,
      categoryId: shakesCategory.id
    },
    { 
      name: 'Chocolate Blast Shake', 
      description: 'Rich and creamy chocolate milkshake with extra chocolate flavor.',
      price: 80,
      preparationTime: 10,
      categoryId: shakesCategory.id
    },
    { 
      name: 'Black Current Shake', 
      description: 'Refreshing milkshake with black currant flavor.',
      price: 80,
      preparationTime: 10,
      categoryId: shakesCategory.id
    },
    { 
      name: 'Oreo Shake', 
      description: 'Creamy milkshake blended with Oreo cookies.',
      price: 90,
      preparationTime: 10,
      categoryId: shakesCategory.id
    },
    { 
      name: 'Brownie Shake', 
      description: 'Rich chocolate milkshake blended with brownie pieces.',
      price: 90,
      preparationTime: 10,
      categoryId: shakesCategory.id
    },
    { 
      name: 'Cookie & Cream Shake', 
      description: 'Classic cookies and cream milkshake.',
      price: 90,
      preparationTime: 10,
      categoryId: shakesCategory.id
    },
    { 
      name: 'Chocolate with Almond Shake', 
      description: 'Chocolate milkshake with crunchy almond pieces.',
      price: 100,
      preparationTime: 10,
      categoryId: shakesCategory.id
    },
    { 
      name: 'Ultimate Nutella Shake', 
      description: 'Premium milkshake made with Nutella hazelnut spread.',
      price: 100,
      preparationTime: 10,
      categoryId: shakesCategory.id
    }
  ];

  // Create shake items
  for (const item of shakeItems) {
    const createdItem = await prisma.item.create({
      data: item
    });
    console.log(`Created shake item: ${createdItem.name} with ID: ${createdItem.id}`);
  }

  console.log('All shake items have been successfully created!');
}

main()
  .catch((e) => {
    console.error('Error during shake item seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  }); 