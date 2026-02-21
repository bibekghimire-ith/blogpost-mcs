package com.newsportal.repository;

import com.newsportal.entity.Subcategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SubcategoryRepository extends JpaRepository<Subcategory, Long> {
    Optional<Subcategory> findBySlug(String slug);

    List<Subcategory> findByCategoryIdAndIsActiveTrue(Long categoryId);

    List<Subcategory> findByIsActiveTrue();
}
