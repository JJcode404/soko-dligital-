package sokosafi.sokos_safi_api.service.impl;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.security.core.context.SecurityContextHolder;
import sokosafi.sokos_safi_api.dto.CategoryDto;
import sokosafi.sokos_safi_api.exception.ResourceNotFoundException;
import sokosafi.sokos_safi_api.model.entity.Category;
import sokosafi.sokos_safi_api.model.entity.User;
import sokosafi.sokos_safi_api.repository.CategoryRepository;
import sokosafi.sokos_safi_api.repository.UserRepository;
import sokosafi.sokos_safi_api.service.CategoryService;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

    @Override
    public CategoryDto create(CategoryDto dto) {
        User vendor = getCurrentUser();
        Category cat = Category.builder().name(dto.getName()).vendor(vendor).build();
        cat = categoryRepository.save(cat);
        return mapToDto(cat);
    }

    @Override
    public CategoryDto update(Long id, CategoryDto dto) {
        User vendor = getCurrentUser();
        Category cat = categoryRepository.findByIdAndVendorId(id, vendor.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Category not found or not owned by user"));
        cat.setName(dto.getName());
        cat = categoryRepository.save(cat);
        return mapToDto(cat);
    }

    @Override
    public void delete(Long id) {
        User vendor = getCurrentUser();
        Category cat = categoryRepository.findByIdAndVendorId(id, vendor.getId()).orElseThrow(() -> new ResourceNotFoundException("Category not found or not owned by user"));
        categoryRepository.delete(cat);
    }

    @Override
    public CategoryDto getById(Long id) {
        Category cat = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        return mapToDto(cat);
    }

    @Override
    public List<CategoryDto> listAll() {
        // public listing of categories
        return categoryRepository.findAll().stream()
            .map(this::mapToDto)
            .collect(Collectors.toList());
    }

    private User getCurrentUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByUsername(username).orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private CategoryDto mapToDto(Category cat) {
        return CategoryDto.builder()
                .id(cat.getId())
                .name(cat.getName())
                .vendorId(cat.getVendor() == null ? null : cat.getVendor().getId())
                .build();
    }
}
