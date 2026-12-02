using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Text.Json.Serialization;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Request.FareChart
{
    public class FareChartSaveRequest
    {
        public string Action { get; set; } = "SAVE";
        public int UserId { get; set; }
        public string GroupCode { get; set; } = string.Empty;
        public int? BmId { get; set; }
        public int? AsmId { get; set; }
        public int? SoId { get; set; }
        public int? IsrId { get; set; }
        public int FcId { get; set; }
        public int BikeAllowApply { get; set; }
        public List<FareChartRow> FareChart { get; set; } = new();
    }
    public class FareChartRow
    {
        [JsonPropertyName("fc_id")] public int FcId { get; set; }
        [JsonPropertyName("from_town")] public string FromTown { get; set; } = string.Empty;
        [JsonPropertyName("dest_town")] public string DestTown { get; set; } = string.Empty;
        [JsonPropertyName("dist_km")] public int DistKm { get; set; }
        [JsonPropertyName("f_taxi")] public int FTaxi { get; set; }
        [JsonPropertyName("f_train")] public int FTrain { get; set; }
        [JsonPropertyName("f_auto")] public int FAuto { get; set; }
        [JsonPropertyName("f_bus")] public int FBus { get; set; }
        [JsonPropertyName("f_air")] public int FAir { get; set; }
        [JsonPropertyName("f_oth")] public int FOth { get; set; }
        [JsonPropertyName("f_tot")] public int FTot { get; set; }
        [JsonPropertyName("hq_os")] public string HqOs { get; set; } = "N";
        [JsonPropertyName("night_halt")] public string NightHalt { get; set; } = string.Empty;
        [JsonPropertyName("time_hr")] public int TimeHr { get; set; }
        [JsonPropertyName("time_min")] public int TimeMin { get; set; }
    }
    public class FareChartApproveRequest
    {
        public int FcId { get; set; }
        public int? BmId { get; set; }
        public int? AsmId { get; set; }
        public int? SoId { get; set; }
        public int? IsrId { get; set; }
        public bool? BikeApprove { get; set; }
    }
}
