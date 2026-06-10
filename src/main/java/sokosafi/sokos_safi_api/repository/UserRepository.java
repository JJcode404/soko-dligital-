package sokosafi.sokos_safi_api.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import sokosafi.sokos_safi_api.model.entity.User;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);
    Optional<User> findByEmail(String email);
}
