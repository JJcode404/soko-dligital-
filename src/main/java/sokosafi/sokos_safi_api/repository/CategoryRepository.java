package sokosafi.sokos_safi_api.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import sokosafi.sokos_safi_api.model.entity.Category;

import java.util.Optional;
import java.util.List;

public interface CategoryRepository extends JpaRepository<Category, Long> {
    Optional<Category> findByName(String name);
    List<Category> findByVendorId(Long vendorId);
    Optional<Category> findByNameAndVendorId(String name, Long vendorId);
    Optional<Category> findByIdAndVendorId(Long id, Long vendorId);
}
