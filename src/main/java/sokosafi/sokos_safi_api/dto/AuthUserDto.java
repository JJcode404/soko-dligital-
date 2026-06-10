package sokosafi.sokos_safi_api.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import sokosafi.sokos_safi_api.model.entity.Role;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuthUserDto {
    private Long id;
    private String username;
    private String email;
    private Role role;
}
