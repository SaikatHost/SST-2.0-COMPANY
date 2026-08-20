using System;
using System.Collections.Generic;

namespace BISKFarm.Contracts.DTOs.Response
{
    public class SUB_SuperProfileResponseDto
    {
        public int subProfileId { get; set; }
        public int rdsSuperProfileId { get; set; }
        public string? soId { get; set; }
        public string? rdsSuperName { get; set; }
        public string? principalCo { get; set; }
        public string? nameOfProp1 { get; set; }
        public string? nameOfProp2 { get; set; }
        public string? residenceAddress1 { get; set; }
        public string? contactNo1 { get; set; }
        public string? contactNo2 { get; set; }
        public string? emailAddress { get; set; }
        public string? pinCode { get; set; }
        public string? town { get; set; }
        public string? district { get; set; }
        public string? state { get; set; }
        public string? gst { get; set; }
        public string? panCard { get; set; }
        public string? fssai { get; set; }
        public string? bankName { get; set; }
        public string? accNo { get; set; }
        public string? ifsc { get; set; }
        public string? channel_Type { get; set; }
        public string? dateOfEntry { get; set; }
        public string? townClass { get; set; }
        public string? replacementType { get; set; }
        public string? sub_id { get; set; }

        // Documents
        public string? img_PAN { get; set; }
        public string? img_FSSAI { get; set; }
        public string? img_BANK { get; set; }
        public string? img_GST { get; set; }

        // Child Lists (Simple DTOs)
        public List<DistributorResponseDto> distributorsList { get; set; } = new();
        public List<RouteSubStockistResponseDto> SubStockist { get; set; } = new();

        // Masters for Dropdowns
        public List<SimpleKeyValueDto> census_Towns { get; set; } = new();
        public List<SimpleKeyValueDto> StockistSys_Masters { get; set; } = new();
        public List<SimpleKeyValueDto> RSDVMs { get; set; } = new();
    }

    // Simple nested DTOs to avoid missing class errors
    public class DistributorResponseDto
    {
        public string? distributorForCompany { get; set; }
        public string? dateOfAppointment { get; set; }
        public string? currentAvgMonthlyBusiness { get; set; }
        public string? paymentTerm { get; set; }
        public string? nofRoutes { get; set; }
        public string? nofOutlets { get; set; }
    }

    public class RouteSubStockistResponseDto
    {
        public string? RDS_ID { get; set; }
        public string? SUB_ID { get; set; }
        public string? ROUTE_ID { get; set; }
        public string? nameOfRouteSubStockist { get; set; }
        public string? freqOfVisit { get; set; }
        public string? distanceFromRDS { get; set; }
        public string? expectedBusiness { get; set; }
        public string? outlets { get; set; }
        public string? routeType { get; set; }
    }

    public class SimpleKeyValueDto
    {
        public string? Key { get; set; }
        public string? Value { get; set; }
    }
}