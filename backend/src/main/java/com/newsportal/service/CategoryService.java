package com.newsportal.service;

import com.newsportal.dto.CategoryDTO;
import com.newsportal.dto.SubcategoryDTO;
import com.newsportal.entity.Category;
import com.newsportal.entity.Subcategory;
import com.newsportal.repository.CategoryRepository;
import com.newsportal.repository.SubcategoryRepository;
import com.newsportal.util.SlugUtil;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class CategoryService {

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private SubcategoryRepository subcategoryRepository;

    @Autowired
    private ModelMapper modelMapper;

    public CategoryDTO createCategory(CategoryDTO request) {
        Category category = new Category();
        category.setName(request.getName());
        category.setSlug(SlugUtil.generateSlug(request.getName()));
        category.setDescription(request.getDescription());
        category.setIsActive(request.getIsActive() != null ? request.getIsActive() : true);

        Category savedCategory = categoryRepository.save(category);
        return modelMapper.map(savedCategory, CategoryDTO.class);
    }

    public List<CategoryDTO> getAllCategories() {
        return categoryRepository.findByIsActiveTrue().stream()
                .map(category -> {
                    CategoryDTO dto = modelMapper.map(category, CategoryDTO.class);
                    dto.setIsActive(category.getIsActive());
                    return dto;
                })
                .collect(Collectors.toList());
    }

    public CategoryDTO getCategoryBySlug(String slug) {
        Category category = categoryRepository.findBySlug(slug)
                .orElseThrow(() -> new RuntimeException("Category not found"));
        return modelMapper.map(category, CategoryDTO.class);
    }

    public SubcategoryDTO createSubcategory(Long categoryId, SubcategoryDTO request) {
        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new RuntimeException("Category not found"));

        Subcategory subcategory = new Subcategory();
        subcategory.setName(request.getName());
        subcategory.setSlug(SlugUtil.generateSlug(request.getName()));
        subcategory.setDescription(request.getDescription());
        subcategory.setCategory(category);
        subcategory.setIsActive(request.getIsActive() != null ? request.getIsActive() : true);

        Subcategory savedSubcategory = subcategoryRepository.save(subcategory);
        return modelMapper.map(savedSubcategory, SubcategoryDTO.class);
    }

    public List<SubcategoryDTO> getSubcategoriesByCategory(Long categoryId) {
        return subcategoryRepository.findByCategoryIdAndIsActiveTrue(categoryId).stream()
                .map(subcategory -> modelMapper.map(subcategory, SubcategoryDTO.class))
                .collect(Collectors.toList());
    }

    public CategoryDTO updateCategory(Long id, CategoryDTO request) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found"));

        category.setName(request.getName());
        category.setSlug(SlugUtil.generateSlug(request.getName()));
        category.setDescription(request.getDescription());
        if (request.getIsActive() != null) {
            category.setIsActive(request.getIsActive());
        }

        Category updatedCategory = categoryRepository.save(category);
        return modelMapper.map(updatedCategory, CategoryDTO.class);
    }

    public void deleteCategory(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found"));

        // Check if category has subcategories or posts before deletion
        if (!category.getSubcategories().isEmpty() || !category.getPosts().isEmpty()) {
            // Optional: instead of hard delete, maybe just deactivate or throw error
            throw new RuntimeException("Cannot delete category with associated posts or subcategories");
        }

        categoryRepository.delete(category);
    }
}
