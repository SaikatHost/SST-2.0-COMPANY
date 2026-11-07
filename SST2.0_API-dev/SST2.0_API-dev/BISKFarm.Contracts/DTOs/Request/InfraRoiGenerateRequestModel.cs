namespace BISKFarm.Contracts.DTOs.Request
{
    public class InfraRoiGenerateRequestModel
    {
        public string? RDS_ID { get; set; }
        public string? Month_No { get; set; }
        public string? Year_No { get; set; }
        public string? USER_CODE { get; set; }
        public string? USERTYPE { get; set; }
    }
}
