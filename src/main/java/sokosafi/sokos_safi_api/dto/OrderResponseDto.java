package sokosafi.sokos_safi_api.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderResponseDto {
    private Long id;
    private Long customerId;
    private Double totalAmount;
    private String status;
    private String createdAt;
    private List<OrderItemResponseDto> items;
}
