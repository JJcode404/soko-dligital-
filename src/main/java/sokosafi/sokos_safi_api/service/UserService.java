package sokosafi.sokos_safi_api.service;

import sokosafi.sokos_safi_api.dto.UserDto;

import java.util.List;

public interface UserService {
    UserDto create(UserDto dto);
    UserDto update(Long id, UserDto dto);
    void delete(Long id);
    UserDto getById(Long id);
    List<UserDto> listAll();
}
