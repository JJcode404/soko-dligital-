package sokosafi.sokos_safi_api.service.impl;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.security.core.context.SecurityContextHolder;
import sokosafi.sokos_safi_api.dto.ProductDto;
import sokosafi.sokos_safi_api.exception.ResourceNotFoundException;
import sokosafi.sokos_safi_api.model.entity.Category;
import sokosafi.sokos_safi_api.model.entity.Product;
import sokosafi.sokos_safi_api.model.entity.User;
import sokosafi.sokos_safi_api.repository.CategoryRepository;
import sokosafi.sokos_safi_api.repository.ProductRepository;
import sokosafi.sokos_safi_api.repository.UserRepository;
import sokosafi.sokos_safi_api.service.ProductService;

import java.time.format.DateTimeFormatter;

@Service
@RequiredArgsConstructor
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ISO_LOCAL_DATE_TIME;

    @Override
    public ProductDto create(ProductDto dto) {
        User vendor = getCurrentUser();
        Category cat = categoryRepository.findByIdAndVendorId(dto.getCategoryId(), vendor.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Category not found or not owned by user"));
        Double price = null;
        if (dto.getPriceDouble() != null) {
            price = dto.getPriceDouble();
        } else if (dto.getPrice() != null) {
            price = dto.getPrice().doubleValue();
        }
        Product p = Product.builder()
            .name(dto.getName())
            .description(dto.getDescription())
            .price(price)
            .stockQuantity(dto.getQuantity())
            .category(cat)
            .vendor(vendor)
            .build();
        p = productRepository.save(p);
        dto.setId(p.getId());
        dto.setCreatedAt(p.getCreatedAt() == null ? null : p.getCreatedAt().format(FORMATTER));
        dto.setVendorId(vendor.getId());
        return dto;
    }

    @Override
    public ProductDto update(Long id, ProductDto dto) {
        User vendor = getCurrentUser();
        Product p = productRepository.findByIdAndVendorId(id, vendor.getId()).orElseThrow(() -> new ResourceNotFoundException("Product not found or not owned by user"));
        Category cat = categoryRepository.findByIdAndVendorId(dto.getCategoryId(), vendor.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Category not found or not owned by user"));
        Double price = null;
        if (dto.getPriceDouble() != null) {
            price = dto.getPriceDouble();
        } else if (dto.getPrice() != null) {
            price = dto.getPrice().doubleValue();
        }
        p.setName(dto.getName());
        p.setDescription(dto.getDescription());
        p.setPrice(price);
        p.setStockQuantity(dto.getQuantity());
        p.setCategory(cat);
        p = productRepository.save(p);
        dto.setId(p.getId());
        dto.setCreatedAt(p.getCreatedAt() == null ? null : p.getCreatedAt().format(FORMATTER));
        dto.setVendorId(vendor.getId());
        return dto;
    }

    @Override
    public void delete(Long id) {
        User vendor = getCurrentUser();
        Product p = productRepository.findByIdAndVendorId(id, vendor.getId()).orElseThrow(() -> new ResourceNotFoundException("Product not found or not owned by user"));
        productRepository.delete(p);
    }

    @Override
    public ProductDto getById(Long id) {
        Product p = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        return mapToDto(p);
    }

    @Override
    public Page<ProductDto> listAll(Pageable pageable) {
        // public listing for browsing: return all products
        return productRepository.findAll(pageable).map(this::mapToDto);
    }

    @Override
    public Page<ProductDto> searchByName(String name, Pageable pageable) {
        // public search across all vendors
        return productRepository.findByNameContainingIgnoreCase(name, pageable).map(this::mapToDto);
    }

    private User getCurrentUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByUsername(username).orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private ProductDto mapToDto(Product p) {
        return ProductDto.builder()
                .id(p.getId())
                .name(p.getName())
                .description(p.getDescription())
                .priceDouble(p.getPrice())
                .quantity(p.getStockQuantity())
                .categoryId(p.getCategory() == null ? null : p.getCategory().getId())
                .vendorId(p.getVendor() == null ? null : p.getVendor().getId())
                .createdAt(p.getCreatedAt() == null ? null : p.getCreatedAt().format(FORMATTER))
                .build();
    }
}
