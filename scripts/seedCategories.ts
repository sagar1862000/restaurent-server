import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting to seed menu categories...');

  // List of categories with display order
  const categories = [
    { name: 'Soups' },
    { name: 'Extras' },
    { name: 'Breakfast' },
    { name: 'Beverages' },
    { name: 'Hot & Cold' },
    { name: 'Shakes' },
    { name: 'Rolls' },
    { name: 'Sandwiches' },
    { name: 'Burgers' },
    { name: 'Main Course' },
    { name: 'Dal Fry' },
    { name: 'Tandoor Se' },
    { name: 'Sizzlers' },
    { name: 'Platters' },
    { name: 'Biryani' },
    { name: 'Rice' },
    { name: 'Salad & Raita' },
    { name: 'Sprouts Salad' },
    { name: 'Chinese Snacks' },
    { name: 'Pizza' },
    { name: 'Snacks' },
    { name: 'Desserts' },
    { name: 'Breads' },
    { name: 'Thali' }
  ];

  // Create categories one by one
  for (const category of categories) {
    const createdCategory = await prisma.category.create({
      data: category
    });
    console.log(`Created category: ${createdCategory.name} with ID: ${createdCategory.id}`);
  }

  console.log('All categories have been successfully created!');
}

main()
  .catch((e) => {
    console.error('Error during category seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  }); 