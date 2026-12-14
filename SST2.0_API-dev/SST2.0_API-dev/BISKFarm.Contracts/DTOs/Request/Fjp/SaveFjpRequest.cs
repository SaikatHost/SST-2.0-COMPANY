using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Text.Json.Serialization;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Request.Fjp
{
    // [JsonPropertyName] values must match the '$.xxx' paths in the procedure's
    // OPENJSON ... WITH (...). OPENJSON paths are case-sensitive.
    public class FjpRowDto
    {
        [JsonPropertyName("fjp_date")] public DateTime FjpDate { get; set; }
        [JsonPropertyName("particular")] public string? Particular { get; set; }
        [JsonPropertyName("from_town")] public string? FromTown { get; set; }
        [JsonPropertyName("to_town")] public string? ToTown { get; set; }
        [JsonPropertyName("rds_id")] public int? RdsId { get; set; }
        [JsonPropertyName("rds_name")] public string? RdsName { get; set; }
        [JsonPropertyName("cont_person")] public string? ContPerson { get; set; }
        [JsonPropertyName("cont_no")] public string? ContNo { get; set; }
        [JsonPropertyName("route_code")] public string? RouteCode { get; set; }
        [JsonPropertyName("route_name")] public string? RouteName { get; set; }
        [JsonPropertyName("so_id")] public int? SoId { get; set; }
        [JsonPropertyName("so_name")] public string? SoName { get; set; }
        [JsonPropertyName("night_hlt_town")] public string? NightHaltTown { get; set; }
        [JsonPropertyName("dam_des_date")] public DateTime? DamDesDate { get; set; }   // null = not given
        [JsonPropertyName("dist")] public decimal? Dist { get; set; }
        [JsonPropertyName("os")] public string? Os { get; set; }
        [JsonPropertyName("town_type")] public string? TownType { get; set; }
        [JsonPropertyName("auto_fare")] public decimal? AutoFare { get; set; }
        [JsonPropertyName("bus_fare")] public decimal? BusFare { get; set; }
        [JsonPropertyName("train_fare")] public decimal? TrainFare { get; set; }
        [JsonPropertyName("taxi_fare")] public decimal? TaxiFare { get; set; }
        [JsonPropertyName("other_fare")] public decimal? OtherFare { get; set; }
        [JsonPropertyName("air_fare")] public decimal? AirFare { get; set; }
        [JsonPropertyName("tot_fare")] public decimal? TotFare { get; set; }
        [JsonPropertyName("fare_type")] public string? FareType { get; set; }
        [JsonPropertyName("da_amt")] public decimal? DaAmt { get; set; }
    }
    public class SaveFjpRequest
    {
        public int? RsmId { get; set; }
        public int? BmId { get; set; }
        public int? AsmId { get; set; }
        public int? SoId { get; set; }
        public int? IsrId { get; set; }
        public int MonthNo { get; set; }               // 1..12
        public int YearNo { get; set; }
        public string HomeTownName { get; set; } = "";
        public string HomeTown { get; set; } = "";
        public string? ExcludeRoutes { get; set; }     // "101-R1,102-R4"
        public List<FjpRowDto> Rows { get; set; } = new();
    }
    public class SpResult
    {
        public bool Success { get; set; }
        public string Message { get; set; } = "";
    }
}
