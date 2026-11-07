namespace BISKFarm.Contracts.DTOs.Common
{
    public class DataTableFilterRequest
    {
        public int Draw { get; set; }
        public int Start { get; set; } = 0;
        public int Length { get; set; } = 10;
        public string? SearchValue { get; set; }
        public bool? IsActive { get; set; }
    }

    public class DataTableResponse<T>
    {
        public int Draw { get; set; }
        public int RecordsTotal { get; set; }
        public int RecordsFiltered { get; set; }
        public List<T> Data { get; set; } = new List<T>();
    }
}