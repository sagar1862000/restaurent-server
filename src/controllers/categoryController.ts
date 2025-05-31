import { Request, Response } from 'express';
import { prisma } from '../../server';
import * as XLSX from 'xlsx';
import { uploadImageToS3 } from '../utils/imageUpload';

// Get all categories
export const getAllCategories = async (req: Request, res: Response) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: {
        displayOrder: 'asc'
      }
    });
    
    res.status(200).json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get category by ID
export const getCategoryById = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
      return res.status(400).json({ message: 'Invalid category ID' });
    }
    
    const category = await prisma.category.findUnique({
      where: { id },
      include: { items: true }
    });
    
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }
    
    res.status(200).json(category);
  } catch (error) {
    console.error('Error fetching category:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create a new category
export const createCategory = async (req: Request, res: Response) => {
  try {
    const { name, displayOrder, image } = req.body;
    
    if (!name) {
      return res.status(400).json({ message: 'Category name is required' });
    }
    
    let imageUrl = null;
    
    if (image) {
      try {
        // Use the utility function to upload image to S3
        imageUrl = await uploadImageToS3(image, 'categories');
      } catch (uploadError) {
        console.error('Error uploading image:', uploadError);
        return res.status(400).json({ message: 'Failed to upload image. Please check the image format.' });
      }
    }

    const displayOrderValue = displayOrder !== undefined ? parseInt(displayOrder) : 0;
    
    const category = await prisma.category.create({
      data: {
        name,
        displayOrder: displayOrderValue,
        imageUrl
      }
    });
    
    res.status(201).json(category);
  } catch (error) {
    console.error('Error creating category:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update a category
export const updateCategory = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const { name, displayOrder, image } = req.body;
    
    if (isNaN(id)) {
      return res.status(400).json({ message: 'Invalid category ID' });
    }
    
    if (!name) {
      return res.status(400).json({ message: 'Category name is required' });
    }
    
    const displayOrderValue = displayOrder !== undefined ? parseInt(displayOrder) : undefined;
    
    // Prepare update data
    const updateData: any = {
      name,
      displayOrder: displayOrderValue
    };
    
    // Handle image upload if provided
    if (image) {
      try {
        updateData.imageUrl = await uploadImageToS3(image, 'categories');
      } catch (uploadError) {
        console.error('Error uploading image:', uploadError);
        return res.status(400).json({ message: 'Failed to upload image. Please check the image format.' });
      }
    }
    
    const category = await prisma.category.update({
      where: { id },
      data: updateData
    });
    
    res.status(200).json(category);
  } catch (error: any) {
    console.error('Error updating category:', error);
    
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'Category not found' });
    }
    
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete a category
export const deleteCategory = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
      return res.status(400).json({ message: 'Invalid category ID' });
    }
    
    // Check if category exists
    const category = await prisma.category.findUnique({
      where: { id },
      include: { items: true }
    });
    
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }
    
    // Check if category has items
    if (category.items.length > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete category with items. Please delete or move the items first.' 
      });
    }
    
    await prisma.category.delete({
      where: { id }
    });
    
    res.status(200).json({ message: 'Category deleted successfully' });
  } catch (error) {
    console.error('Error deleting category:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Import categories from Excel
export const importCategoriesFromExcel = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Excel file is required' });
    }

    // Read the Excel file from buffer
    const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
    
    // Get the first worksheet
    const worksheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[worksheetName];
    
    // Convert the worksheet to JSON
    const data = XLSX.utils.sheet_to_json(worksheet);

    if (!data || data.length === 0) {
      return res.status(400).json({ message: 'Excel file contains no data' });
    }

    const results = {
      success: 0,
      failed: 0,
      duplicates: 0,
      errors: [] as string[]
    };

    // Process each row
    for (const row of data) {
      // Type the row as a record with name property
      const categoryData = row as Record<string, any>;
      
      // Check if the name field exists
      if (!categoryData.name) {
        results.failed++;
        results.errors.push(`Row missing required 'name' field`);
        continue;
      }

      try {
        // Check if category with same name already exists
        const existingCategory = await prisma.category.findFirst({
          where: { 
            name: String(categoryData.name).trim()
          }
        });

        if (existingCategory) {
          results.duplicates++;
          continue;
        }

        // Create the category
        await prisma.category.create({
          data: {
            name: String(categoryData.name).trim(),
            displayOrder: 0 // Default display order
          }
        });

        results.success++;
      } catch (error) {
        console.error('Error creating category:', error);
        results.failed++;
        results.errors.push(`Failed to create category '${categoryData.name}': ${error}`);
      }
    }

    res.status(200).json({
      message: 'Import completed',
      results
    });
  } catch (error) {
    console.error('Error importing categories from Excel:', error);
    res.status(500).json({ message: 'Server error', error });
  }
};

// Generate Excel template for categories
export const generateCategoryExcelTemplate = async (req: Request, res: Response) => {
  try {
    // Create a new workbook
    const workbook = XLSX.utils.book_new();
    
    // Create a worksheet with sample data
    const wsData = [
      { name: "Sample Category 1" },
      { name: "Sample Category 2" },
      { name: "Sample Category 3" }
    ];
    
    const worksheet = XLSX.utils.json_to_sheet(wsData);
    
    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Categories');
    
    // Generate buffer
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });
    
    // Set headers for file download
    res.setHeader('Content-Disposition', 'attachment; filename=category_template.xlsx');
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    
    // Send the file
    res.send(excelBuffer);
  } catch (error) {
    console.error('Error generating Excel template:', error);
    res.status(500).json({ message: 'Server error' });
  }
}; 