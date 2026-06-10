package sokosafi.sokos_safi_api.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import sokosafi.sokos_safi_api.model.entity.Product;

import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {
    Page<Product> findByNameContainingIgnoreCase(String name, Pageable pageable);

    Page<Product> findByVendorId(Long vendorId, Pageable pageable);

    Page<Product> findByVendorIdAndNameContainingIgnoreCase(Long vendorId, String name, Pageable pageable);

    Optional<Product> findByIdAndVendorId(Long id, Long vendorId);
}
