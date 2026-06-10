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
public class CartResponseDto {
    private Long id;
    private Long customerId;
    private String createdAt;
    private Integer totalQuantity;
    private Double totalAmount;
    private List<CartItemResponseDto> items;
}
