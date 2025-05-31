import { Request, Response } from 'express';
import { prisma } from '../../server';
import * as XLSX from 'xlsx';
import { uploadImageToS3 } from '../utils/imageUpload';

// Get all items
export const getAllItems = async (req: Request, res: Response) => {
  try {
    const items = await prisma.item.findMany({
      include: {
        category: true
      }
    });

    res.status(200).json(items);
  } catch (error) {
    console.error('Error fetching items:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get items by category ID
export const getItemsByCategory = async (req: Request, res: Response) => {
  try {
    const categoryId = parseInt(req.params.categoryId);

    if (isNaN(categoryId)) {
      return res.status(400).json({ message: 'Invalid category ID' });
    }

    const items = await prisma.item.findMany({
      where: {
        categoryId
      },
      include: {
        category: true
      }
    });

    res.status(200).json(items);
  } catch (error) {
    console.error('Error fetching items by category:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get item by ID
export const getItemById = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({ message: 'Invalid item ID' });
    }

    const item = await prisma.item.findUnique({
      where: { id },
      include: {
        category: true
      }
    });

    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    res.status(200).json(item);
  } catch (error) {
    console.error('Error fetching item:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create a new item
export const createItem = async (req: Request, res: Response) => {
  try {
    const { 
      name, 
      description, 
      fullPrice, 
      halfPrice, 
      preparationTime, 
      isAvailable, 
      categoryId,
      subcategory,
      tags,
      image
    } = req.body;

    console.log('Create item request received:', { 
      name,
      hasImage: !!image,
      hasFile: !!req.file,
      bodyKeys: Object.keys(req.body)
    });

    // Validate required fields
    if (!name || !fullPrice || !categoryId) {
      return res.status(400).json({ message: 'Name, fullPrice, and categoryId are required' });
    }

    // Check if an item with the same name already exists
    const existingItem = await prisma.item.findFirst({
      where: {
        name: {
          equals: name,
          mode: 'insensitive' // Case insensitive search
        }
      }
    });

    if (existingItem) {
      return res.status(409).json({ message: `Item with name "${name}" already exists` });
    }

    // Process image upload - upload to S3 if image is provided
    let imageUrl = null;
    if (image) {
      try {
        console.log('Attempting to upload image to S3 from base64');
        // Use the utility function to upload image to S3
        imageUrl = await uploadImageToS3(image, 'items');
        console.log('Image uploaded successfully, URL:', imageUrl);
      } catch (uploadError) {
        console.error('Error uploading image:', uploadError);
        return res.status(400).json({ message: 'Failed to upload image. Please check the image format.' });
      }
    } else if (req.file) {
      // For backward compatibility with FormData uploads
      try {
        console.log('Attempting to upload image to S3 from file');
        // Convert buffer to Base64 string
        const base64Image = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
        imageUrl = await uploadImageToS3(base64Image, 'items');
        console.log('Image uploaded successfully from file, URL:', imageUrl);
      } catch (uploadError) {
        console.error('Error uploading image from file:', uploadError);
        return res.status(400).json({ message: 'Failed to upload image. Please check the image format.' });
      }
    }

    // Parse values to ensure correct types
    const parsedFullPrice = parseFloat(fullPrice);
    const parsedHalfPrice = halfPrice ? parseFloat(halfPrice) : null;
    const parsedCategoryId = parseInt(categoryId);
    const parsedPrepTime = parseInt(preparationTime) || 0;
    const parsedTags = tags ? (Array.isArray(tags) ? tags : JSON.parse(tags)) : [];

    if (isNaN(parsedFullPrice) || isNaN(parsedCategoryId)) {
      return res.status(400).json({ message: 'Invalid price or categoryId format' });
    }

    if (halfPrice !== undefined && halfPrice !== null && parsedHalfPrice !== null && isNaN(parsedHalfPrice)) {
      return res.status(400).json({ message: 'Invalid halfPrice format' });
    }

    // Validate category exists
    const category = await prisma.category.findUnique({
      where: { id: parsedCategoryId }
    });

    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    // Create the item with the image URL
    const itemData = {
      name,
      description,
      fullPrice: parsedFullPrice,
      halfPrice: parsedHalfPrice,
      preparationTime: parsedPrepTime,
      imageUrl,  // This is the S3 URL or null
      isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : true,
      categoryId: parsedCategoryId,
      subcategory,
      tags: parsedTags
    };

    console.log('Creating item with data:', {
      ...itemData,
      hasImageUrl: !!itemData.imageUrl
    });

    const item = await prisma.item.create({
      data: itemData,
      include: {
        category: true
      }
    });

    console.log('Item created successfully:', {
      id: item.id,
      name: item.name,
      hasImage: !!item.imageUrl,
      imageUrl: item.imageUrl
    });

    res.status(201).json(item);
  } catch (error) {
    console.error('Error creating item:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update an item
export const updateItem = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const { 
      name, 
      description, 
      fullPrice, 
      halfPrice, 
      preparationTime, 
      isAvailable, 
      categoryId,
      subcategory,
      tags,
      image
    } = req.body;

    console.log('Update item request received:', { 
      id,
      name,
      hasImage: !!image,
      hasFile: !!req.file,
      bodyKeys: Object.keys(req.body)
    });

    if (isNaN(id)) {
      return res.status(400).json({ message: 'Invalid item ID' });
    }

    // Validate item exists
    const existingItem = await prisma.item.findUnique({
      where: { id }
    });

    if (!existingItem) {
      return res.status(404).json({ message: 'Item not found' });
    }

    // Prepare data for update
    const updateData: any = {};

    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (isAvailable !== undefined) updateData.isAvailable = Boolean(isAvailable);
    if (subcategory !== undefined) updateData.subcategory = subcategory;

    // Handle tags
    if (tags !== undefined) {
      updateData.tags = Array.isArray(tags) ? tags : JSON.parse(tags);
    }

    // Handle image upload - upload to S3 if image is provided
    if (image) {
      try {
        console.log('Attempting to upload image to S3 from base64');
        // Use the utility function to upload image to S3
        updateData.imageUrl = await uploadImageToS3(image, 'items');
        console.log('Image uploaded successfully, URL:', updateData.imageUrl);
      } catch (uploadError) {
        console.error('Error uploading image:', uploadError);
        return res.status(400).json({ message: 'Failed to upload image. Please check the image format.' });
      }
    } else if (req.file) {
      // For backward compatibility with FormData uploads
      try {
        console.log('Attempting to upload image to S3 from file');
        // Convert buffer to Base64 string
        const base64Image = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
        updateData.imageUrl = await uploadImageToS3(base64Image, 'items');
        console.log('Image uploaded successfully from file, URL:', updateData.imageUrl);
      } catch (uploadError) {
        console.error('Error uploading image from file:', uploadError);
        return res.status(400).json({ message: 'Failed to upload image. Please check the image format.' });
      }
    }

    if (fullPrice !== undefined) {
      const parsedFullPrice = parseFloat(fullPrice);
      if (isNaN(parsedFullPrice)) {
        return res.status(400).json({ message: 'Invalid fullPrice format' });
      }
      updateData.fullPrice = parsedFullPrice;
    }

    if (halfPrice !== undefined) {
      if (halfPrice === null) {
        updateData.halfPrice = null;
      } else {
        const parsedHalfPrice = parseFloat(halfPrice);
        if (isNaN(parsedHalfPrice)) {
          return res.status(400).json({ message: 'Invalid halfPrice format' });
        }
        updateData.halfPrice = parsedHalfPrice;
      }
    }

    if (preparationTime !== undefined) {
      const parsedPrepTime = parseInt(preparationTime);
      if (isNaN(parsedPrepTime)) {
        return res.status(400).json({ message: 'Invalid preparation time format' });
      }
      updateData.preparationTime = parsedPrepTime;
    }

    if (categoryId !== undefined) {
      const parsedCategoryId = parseInt(categoryId);
      if (isNaN(parsedCategoryId)) {
        return res.status(400).json({ message: 'Invalid category ID format' });
      }

      // Validate category exists
      const category = await prisma.category.findUnique({
        where: { id: parsedCategoryId }
      });

      if (!category) {
        return res.status(404).json({ message: 'Category not found' });
      }

      updateData.categoryId = parsedCategoryId;
    }

    console.log('Updating item with data:', {
      ...updateData,
      hasImageUrl: !!updateData.imageUrl
    });

    const item = await prisma.item.update({
      where: { id },
      data: updateData,
      include: {
        category: true
      }
    });

    console.log('Item updated successfully:', {
      id: item.id,
      name: item.name,
      hasImage: !!item.imageUrl,
      imageUrl: item.imageUrl
    });

    res.status(200).json(item);
  } catch (error: any) {
    console.error('Error updating item:', error);

    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'Item not found' });
    }

    res.status(500).json({ message: 'Server error' });
  }
};

// Delete an item
export const deleteItem = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({ message: 'Invalid item ID' });
    }

    // Check if item exists
    const item = await prisma.item.findUnique({
      where: { id },
      include: {
        orderItems: true
      }
    });

    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    // Check if item is used in orders
    if (item.orderItems.length > 0) {
      return res.status(400).json({
        message: 'Cannot delete item that is used in orders. Consider marking it as unavailable instead.'
      });
    }

    // Delete associated special offers first
    await prisma.specialOffer.deleteMany({
      where: { itemId: id }
    });

    // Delete associated real-time updates
    await prisma.realTimeUpdate.deleteMany({
      where: { itemId: id }
    });

    // Delete the item
    await prisma.item.delete({
      where: { id }
    });

    res.status(200).json({ message: 'Item deleted successfully' });
  } catch (error) {
    console.error('Error deleting item:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Import items from Excel
export const importItemsFromExcel = async (req: Request, res: Response) => {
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
      skipped: 0, // Added counter for skipped items (duplicates)
      errors: [] as { row: number; message: string }[]
    };

    // Get all categories to match by name
    const categories = await prisma.category.findMany();
    
    // Get all existing items for duplicate checking
    const existingItems = await prisma.item.findMany({
      select: { name: true }
    });
    
    // Create a Set of existing item names (case insensitive)
    const existingItemNames = new Set(
      existingItems.map(item => item.name.toLowerCase())
    );

    // Process each row
    for (let i = 0; i < data.length; i++) {
      const rowNumber = i + 2; // Excel row number (accounting for header row and 1-indexing)
      const row = data[i] as Record<string, any>;
      
      // Validate required fields
      if (!row.name) {
        results.failed++;
        results.errors.push({ 
          row: rowNumber, 
          message: `Missing required field: name` 
        });
        continue;
      }

      if (!row.fullPrice && row.fullPrice !== 0) {
        results.failed++;
        results.errors.push({ 
          row: rowNumber, 
          message: `Missing required field: fullPrice` 
        });
        continue;
      }

      if (!row.category) {
        results.failed++;
        results.errors.push({ 
          row: rowNumber, 
          message: `Missing required field: category` 
        });
        continue;
      }

      // Parse numeric values
      const fullPrice = parseFloat(row.fullPrice);
      if (isNaN(fullPrice)) {
        results.failed++;
        results.errors.push({ 
          row: rowNumber, 
          message: `Invalid fullPrice: ${row.fullPrice}` 
        });
        continue;
      }

      let halfPrice = null;
      if (row.halfPrice !== undefined && row.halfPrice !== null && row.halfPrice !== '') {
        halfPrice = parseFloat(row.halfPrice);
        if (isNaN(halfPrice)) {
          results.failed++;
          results.errors.push({ 
            row: rowNumber, 
            message: `Invalid halfPrice: ${row.halfPrice}` 
          });
          continue;
        }
      }

      let preparationTime = 0;
      if (row.preparationTime !== undefined && row.preparationTime !== null && row.preparationTime !== '') {
        preparationTime = parseInt(row.preparationTime);
        if (isNaN(preparationTime)) {
          results.failed++;
          results.errors.push({ 
            row: rowNumber, 
            message: `Invalid preparationTime: ${row.preparationTime}` 
          });
          continue;
        }
      }

      // Find matching category (case insensitive)
      const categoryName = String(row.category).trim();
      const matchingCategory = categories.find(
        cat => cat.name.toLowerCase() === categoryName.toLowerCase()
      );

      if (!matchingCategory) {
        results.failed++;
        results.errors.push({ 
          row: rowNumber, 
          message: `Category not found: "${categoryName}"` 
        });
        continue;
      }

      // Parse tags if provided
      let tags: string[] = [];
      if (row.tags) {
        try {
          if (typeof row.tags === 'string') {
            // Try to parse if it's a JSON string
            if (row.tags.startsWith('[') && row.tags.endsWith(']')) {
              tags = JSON.parse(row.tags);
            } else {
              // Otherwise split by comma
              tags = row.tags.split(',').map((tag: string) => tag.trim());
            }
          } else if (Array.isArray(row.tags)) {
            tags = row.tags;
          }
        } catch (error) {
          console.warn(`Could not parse tags: ${row.tags}`, error);
          // Non-critical error, continue with empty tags
          tags = [];
        }
      }

      // Check for duplicates
      const itemName = String(row.name).trim();
      if (existingItemNames.has(itemName.toLowerCase())) {
        results.skipped++;
        results.errors.push({ 
          row: rowNumber, 
          message: `Skipped: Item with name "${itemName}" already exists` 
        });
        continue;
      }

      try {
        // Create the item
        const newItem = await prisma.item.create({
          data: {
            name: itemName,
            description: row.description ? String(row.description) : null,
            fullPrice,
            halfPrice,
            preparationTime,
            imageUrl: row.imageUrl ? String(row.imageUrl) : null,
            isAvailable: true, // Default to available
            categoryId: matchingCategory.id,
            subcategory: row.subcategory ? String(row.subcategory) : null,
            tags
          }
        });

        // Add new item name to the Set to catch duplicates within the file
        existingItemNames.add(itemName.toLowerCase());
        results.success++;
      } catch (error) {
        console.error('Error creating item:', error);
        results.failed++;
        results.errors.push({ 
          row: rowNumber, 
          message: `Failed to create item: ${error instanceof Error ? error.message : String(error)}` 
        });
      }
    }

    res.status(200).json({
      message: 'Import completed',
      results: {
        ...results,
        summary: `Successfully imported ${results.success} items, skipped ${results.skipped} duplicates, failed to import ${results.failed} items.`
      }
    });
  } catch (error) {
    console.error('Error importing items from Excel:', error);
    res.status(500).json({ message: 'Server error', error });
  }
};

// Generate Excel template for items
export const generateItemExcelTemplate = async (req: Request, res: Response) => {
  try {
    // Get all categories for the template's category column
    const categories = await prisma.category.findMany({
      orderBy: {
        name: 'asc'
      },
      select: {
        name: true
      }
    });

    const categoryNames = categories.map(cat => cat.name);
    
    // Create a new workbook
    const workbook = XLSX.utils.book_new();
    
    // Create a worksheet with sample data and all required columns
    const wsData = [
      { 
        name: "Sample Item 1", 
        fullPrice: 9.99,
        halfPrice: 5.99,
        preparationTime: 15,
        imageUrl: "https://example.com/image1.jpg",
        category: categoryNames.length > 0 ? categoryNames[0] : "Category Name",
        subcategory: "Subcategory 1",
        tags: JSON.stringify(["tag1", "tag2"]),
        description: "Sample item description"
      },
      { 
        name: "Sample Item 2", 
        fullPrice: 12.99,
        halfPrice: null,
        preparationTime: 20,
        imageUrl: "",
        category: categoryNames.length > 1 ? categoryNames[1] : "Category Name",
        subcategory: "",
        tags: JSON.stringify(["tag3"]),
        description: "Another sample description"
      }
    ];
    
    const worksheet = XLSX.utils.json_to_sheet(wsData);
    
    // Add a note about required fields
    const note = {
      '!ref': 'A1:I3',
      A1: { 
        t: 's',
        v: 'Required fields: name, fullPrice, category' 
      }
    };
    
    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Items');
    
    // Generate buffer
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });
    
    // Set headers for file download
    res.setHeader('Content-Disposition', 'attachment; filename=item_template.xlsx');
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    
    // Send the file
    res.send(excelBuffer);
  } catch (error) {
    console.error('Error generating Excel template:', error);
    res.status(500).json({ message: 'Server error' });
  }
}; 