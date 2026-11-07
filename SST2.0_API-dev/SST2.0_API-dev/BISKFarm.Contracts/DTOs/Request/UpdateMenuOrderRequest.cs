using System.Collections.Generic;

namespace BISKFarm.Contracts.DTOs.Request
{
    public class MenuOrderItemDto
    {
        public int Id { get; set; }
        public int DisplayOrder { get; set; }
    }

    public class UpdateMenuOrderRequest
    {
        public string UspUserId { get; set; } = string.Empty;
        public List<MenuOrderItemDto> MenuItems { get; set; } = new();
    }
}