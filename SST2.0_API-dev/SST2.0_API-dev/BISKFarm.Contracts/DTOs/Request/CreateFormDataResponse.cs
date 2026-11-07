namespace BISKFarm.Contracts.DTOs.Response
{
    public class CreateFormDataResponse
    {
        public List<SubStockistSysMasterDto> StockistSys_Masters { get; set; } = new List<SubStockistSysMasterDto>();
        public List<CensusTownDto> Census_Towns { get; set; } = new List<CensusTownDto>();
        public List<RsdVmDto> RSDVMs { get; set; }= new List<RsdVmDto>();  
    }

    public class SubStockistSysMasterDto
    {
        public int rds_id { get; set; }
        public string? rds_name { get; set; }
        public DateTime? start_date { get; set; }
        public string? region { get; set; }
        public int depot_id { get; set; }
        public int price_list_id { get; set; }
        public string? tax_category_list { get; set; }
        public string? so_head_qtr { get; set; }
    }

    public class CensusTownDto
    {
        public string? town_name { get; set; }
    }

    public class RsdVmDto
    {
        public int RSD_ID { get; set; }
        public string? RSD_NAME { get; set; }
        public string? SUPER_TAG { get; set; }
    }
}