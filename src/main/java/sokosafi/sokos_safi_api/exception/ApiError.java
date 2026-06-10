package sokosafi.sokos_safi_api.exception;

import java.time.LocalDateTime;
import java.util.List;

public record ApiError(LocalDateTime timestamp, int status, String error, List<String> messages) {

}
