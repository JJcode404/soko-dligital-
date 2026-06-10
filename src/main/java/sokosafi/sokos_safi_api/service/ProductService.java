package sokosafi.sokos_safi_api.service;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import sokosafi.sokos_safi_api.dto.ProductDto;

public interface ProductService {
    ProductDto create(ProductDto dto);
    ProductDto update(Long id, ProductDto dto);
    void delete(Long id);
    ProductDto getById(Long id);
    Page<ProductDto> listAll(Pageable pageable);
    Page<ProductDto> searchByName(String name, Pageable pageable);
}
