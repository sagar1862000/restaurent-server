"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateCategoryExcelTemplate = exports.importCategoriesFromExcel = exports.deleteCategory = exports.updateCategory = exports.createCategory = exports.getCategoryById = exports.getAllCategories = void 0;
const server_1 = require("../../server");
const XLSX = __importStar(require("xlsx"));
const imageUpload_1 = require("../utils/imageUpload");
// Get all categories
const getAllCategories = async (req, res) => {
    try {
        const categories = await server_1.prisma.category.findMany({
            orderBy: {
                displayOrder: 'asc'
            }
        });
        res.status(200).json(categories);
    }
    catch (error) {
        console.error('Error fetching categories:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
exports.getAllCategories = getAllCategories;
// Get category by ID
const getCategoryById = async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ message: 'Invalid category ID' });
        }
        const category = await server_1.prisma.category.findUnique({
            where: { id },
            include: { items: true }
        });
        if (!category) {
            return res.status(404).json({ message: 'Category not found' });
        }
        res.status(200).json(category);
    }
    catch (error) {
        console.error('Error fetching category:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
exports.getCategoryById = getCategoryById;
// Create a new category
const createCategory = async (req, res) => {
    try {
        const { name, displayOrder, image } = req.body;
        if (!name) {
            return res.status(400).json({ message: 'Category name is required' });
        }
        let imageUrl = null;
        if (image) {
            try {
                // Use the utility function to upload image to S3
                imageUrl = await (0, imageUpload_1.uploadImageToS3)(image, 'categories');
            }
            catch (uploadError) {
                console.error('Error uploading image:', uploadError);
                return res.status(400).json({ message: 'Failed to upload image. Please check the image format.' });
            }
        }
        const displayOrderValue = displayOrder !== undefined ? parseInt(displayOrder) : 0;
        const category = await server_1.prisma.category.create({
            data: {
                name,
                displayOrder: displayOrderValue,
                imageUrl
            }
        });
        res.status(201).json(category);
    }
    catch (error) {
        console.error('Error creating category:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
exports.createCategory = createCategory;
// Update a category
const updateCategory = async (req, res) => {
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
        const updateData = {
            name,
            displayOrder: displayOrderValue
        };
        // Handle image upload if provided
        if (image) {
            try {
                updateData.imageUrl = await (0, imageUpload_1.uploadImageToS3)(image, 'categories');
            }
            catch (uploadError) {
                console.error('Error uploading image:', uploadError);
                return res.status(400).json({ message: 'Failed to upload image. Please check the image format.' });
            }
        }
        const category = await server_1.prisma.category.update({
            where: { id },
            data: updateData
        });
        res.status(200).json(category);
    }
    catch (error) {
        console.error('Error updating category:', error);
        if (error.code === 'P2025') {
            return res.status(404).json({ message: 'Category not found' });
        }
        res.status(500).json({ message: 'Server error' });
    }
};
exports.updateCategory = updateCategory;
// Delete a category
const deleteCategory = async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ message: 'Invalid category ID' });
        }
        // Check if category exists
        const category = await server_1.prisma.category.findUnique({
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
        await server_1.prisma.category.delete({
            where: { id }
        });
        res.status(200).json({ message: 'Category deleted successfully' });
    }
    catch (error) {
        console.error('Error deleting category:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
exports.deleteCategory = deleteCategory;
// Import categories from Excel
const importCategoriesFromExcel = async (req, res) => {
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
            errors: []
        };
        // Process each row
        for (const row of data) {
            // Type the row as a record with name property
            const categoryData = row;
            // Check if the name field exists
            if (!categoryData.name) {
                results.failed++;
                results.errors.push(`Row missing required 'name' field`);
                continue;
            }
            try {
                // Check if category with same name already exists
                const existingCategory = await server_1.prisma.category.findFirst({
                    where: {
                        name: String(categoryData.name).trim()
                    }
                });
                if (existingCategory) {
                    results.duplicates++;
                    continue;
                }
                // Create the category
                await server_1.prisma.category.create({
                    data: {
                        name: String(categoryData.name).trim(),
                        displayOrder: 0 // Default display order
                    }
                });
                results.success++;
            }
            catch (error) {
                console.error('Error creating category:', error);
                results.failed++;
                results.errors.push(`Failed to create category '${categoryData.name}': ${error}`);
            }
        }
        res.status(200).json({
            message: 'Import completed',
            results
        });
    }
    catch (error) {
        console.error('Error importing categories from Excel:', error);
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.importCategoriesFromExcel = importCategoriesFromExcel;
// Generate Excel template for categories
const generateCategoryExcelTemplate = async (req, res) => {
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
    }
    catch (error) {
        console.error('Error generating Excel template:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
exports.generateCategoryExcelTemplate = generateCategoryExcelTemplate;
