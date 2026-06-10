package sokosafi.sokos_safi_api.service.impl;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import sokosafi.sokos_safi_api.dto.UserDto;
import sokosafi.sokos_safi_api.exception.ResourceNotFoundException;
import sokosafi.sokos_safi_api.model.entity.User;
import sokosafi.sokos_safi_api.repository.UserRepository;
import sokosafi.sokos_safi_api.service.UserService;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;

    @Override
    public UserDto create(UserDto dto) {
        sokosafi.sokos_safi_api.model.entity.Role role = dto.getRole() == null ? sokosafi.sokos_safi_api.model.entity.Role.CUSTOMER : dto.getRole();
        User u = User.builder()
            .username(dto.getUsername())
            .email(dto.getEmail())
            .password(passwordEncoder.encode(dto.getPassword()))
            .role(role)
            .build();
        u = userRepository.save(u);
        dto.setId(u.getId());
        dto.setPassword(null);
        return dto;
    }

    @Override
    public UserDto update(Long id, UserDto dto) {
        User u = userRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("User not found"));
        u.setUsername(dto.getUsername());
        u.setEmail(dto.getEmail());
        if (dto.getPassword() != null && !dto.getPassword().isBlank()) {
            u.setPassword(passwordEncoder.encode(dto.getPassword()));
        }
        u = userRepository.save(u);
        dto.setId(u.getId());
        dto.setPassword(null);
        return dto;
    }

    @Override
    public void delete(Long id) {
        if (!userRepository.existsById(id)) throw new ResourceNotFoundException("User not found");
        userRepository.deleteById(id);
    }

    @Override
    public UserDto getById(Long id) {
        User u = userRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("User not found"));
        UserDto dto = UserDto.builder().id(u.getId()).username(u.getUsername()).email(u.getEmail()).build();
        return dto;
    }

    @Override
    public List<UserDto> listAll() {
        return userRepository.findAll().stream()
                .map(u -> UserDto.builder().id(u.getId()).username(u.getUsername()).email(u.getEmail()).build())
                .collect(Collectors.toList());
    }
}
