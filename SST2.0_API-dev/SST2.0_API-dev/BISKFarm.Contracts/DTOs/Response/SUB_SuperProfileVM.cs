using System;
using System.Collections.Generic;

namespace BISKFarm.Contracts.DTOs.Response
{
    public class SUB_SuperProfileVM
    {
        public int subProfileId { get; set; }
        public int rdsSuperProfileId { get; set; }
        public string? soId { get; set; }

        public int? depot_id { get; set; }
        public DateTime? start_date { get; set; }
        public string? region { get; set; }
        public int? price_list_id { get; set; }
        public string? tax_category_list { get; set; }
        public string? so_head_qtr { get; set; }

        public string? rdsSuperName { get; set; }
        public string? principalCo { get; set; }
        public string? nameOfProp1 { get; set; }
        public string? nameOfProp2 { get; set; }
        public string? residenceAddress1 { get; set; }
        public string? residenceAddress2 { get; set; }
        public string? contactNo1 { get; set; }
        public string? contactNo2 { get; set; }
        public string? emailAddress { get; set; }
        public string? closingDayId { get; set; }
        public string? officeAddress { get; set; }
        public string? pinCode { get; set; }
        public string? town { get; set; }
        public string? district { get; set; }
        public string? state { get; set; }
        public string? townCode { get; set; }
        public string? soName { get; set; }
        public string? populationOfTown { get; set; }
        public string? expectedMonthlyBusiness { get; set; }

        public string? nofMarketsLocalTown { get; set; }
        public string? nofExTown { get; set; }
        public string? nofRoutesLocalTown { get; set; }
        public string? nofRoutesExTown { get; set; }

        public string? totNofRoutes { get; set; }
        public string? totNofMarkets { get; set; }
        public string? godownAddress { get; set; }
        public string? nofDeliveryUnit { get; set; }
        public string? secondaryOrderBillingSytem { get; set; }
        public string? areaOfGodown { get; set; }
        public string? dms { get; set; }
        public string? nonDms { get; set; }
        public string? scheduleDayOfPrimaryInvoicing { get; set; }
        public string? expectedNofInvoices { get; set; }
        public string? valuePerOrder { get; set; }
        public string? cbbPerOrder { get; set; }
        public string? areaOfOp { get; set; }
        public string? inventoryNormPlan { get; set; }
        public string? marketCreditPlan { get; set; }

        public bool? rdIvst { get; set; }
        public string? nofDSIRSPlanned { get; set; }
        public string? nofMandays { get; set; }
        public string? asmComment { get; set; }
        public string? bmFeedback { get; set; }
        public string? yearOfEstablishment { get; set; }
        public string? gst { get; set; }
        public int? woGST { get; set; }
        public string? panCard { get; set; }
        public string? fssai { get; set; }
        public string? bankName { get; set; }
        public string? branchName { get; set; }
        public string? accNo { get; set; }
        public string? ifsc { get; set; }
        public string? typeOfAC { get; set; }
        public string? paymentMode { get; set; }
        public string? transitDay { get; set; }
        public string? typeOfOwnership { get; set; }
        public string? personIncharge { get; set; }
        public string? mobileNofPersonIncharge { get; set; }
        public string? sourceOfFund { get; set; }
        public string? branchAddress { get; set; }
        public string? unitDetails { get; set; }
        public string? townClass { get; set; }
        public string? distanceFromSuper { get; set; }
        public int? replacementType { get; set; }
        public int? replacementRDS { get; set; }
        public int? sub_id { get; set; }
        public DateTime? dateOfEntry { get; set; }
        public bool? rdApproved { get; set; }
        public int? channel_Type { get; set; }
        public string? SUBCHANNELTYPE { get; set; }

        public string? SEC_USER_CODE { get; set; }
        public string? SEC_USER_GROUP_CODE { get; set; }
        public bool? SEC_USER_ENTRY_STATUS { get; set; }
        public DateTime? SEC_USER_ENTRY_DATETIME { get; set; }
        public string? SEC_USER_REMARKS { get; set; }

        public string? THRD_USER_CODE { get; set; }
        public string? THRD_USER_GROUP_CODE { get; set; }
        public bool? THRD_USER_ENTRY_STATUS { get; set; }
        public DateTime? THRD_USER_ENTRY_DATETIME { get; set; }
        public string? THRD_USER_REMARKS { get; set; }

        public string? img_PAN { get; set; }
        public string? img_FSSAI { get; set; }
        public string? img_BANK { get; set; }
        public string? img_GST { get; set; }

        public List<DistributorViewDto> distributorsList { get; set; } = new List<DistributorViewDto>();
        public List<SubStockistViewDto> SubStockist { get; set; } = new List<SubStockistViewDto>();
        public List<CensusTownViewDto> census_Towns { get; set; } = new List<CensusTownViewDto>();
        public List<SubStockistSysMasterViewDto> StockistSys_Masters { get; set; } = new List<SubStockistSysMasterViewDto>();
        public List<RsdVmViewDto> RSDVMs { get; set; } = new List<RsdVmViewDto>();
        public List<SuperSubDetailsViewDto> superSubDetails { get; set; } = new List<SuperSubDetailsViewDto>();
        public string? UserCode { get; set; } = string.Empty;
    }

    public class DistributorViewDto
    {
        public string? distributorForCompany { get; set; }
        public DateTime? dateOfAppointment { get; set; }
        public decimal? currentAvgMonthlyBusiness { get; set; }
        public string? paymentTerm { get; set; }
        public string? nofRoutes { get; set; }
        public string? nofOutlets { get; set; }
    }

    public class SubStockistViewDto
    {
        public int? RDS_ID { get; set; }
        public int? SUB_ID { get; set; }
        public long? ROUTE_ID { get; set; }
        public string? nameOfRouteSubStockist { get; set; }
        public int? freqOfVisit { get; set; }
        public string? distanceFromRDS { get; set; }
        public string? expectedBusiness { get; set; }
        public string? outlets { get; set; }
        public string? routeType { get; set; }
    }

    public class CensusTownViewDto
    {
        public string? town_name { get; set; }
    }

    public class SubStockistSysMasterViewDto
    {
        public int rds_id { get; set; }
        public string? rds_name { get; set; }
        public DateTime start_date { get; set; }
        public string? region { get; set; }
        public int depot_id { get; set; }
        public int? price_list_id { get; set; }
        public string? tax_category_list { get; set; }
        public string? so_head_qtr { get; set; }
    }

    public class RsdVmViewDto
    {
        public int RSD_ID { get; set; }
        public string? RSD_NAME { get; set; }
        public string? SUPER_TAG { get; set; }
    }

    public class SuperSubDetailsViewDto
    {
        public int SO_ID { get; set; }
        public int RDS_ID { get; set; }
        public int RDS_IDSUB { get; set; }
        public string? RDS_NAMESUB { get; set; }
        public string? NAMEOFPROP1 { get; set; }
        public string? NAMEOFPROP2 { get; set; }
        public string? RDS_ADDR1 { get; set; }
        public string? ADDRESS { get; set; }
        public string? CONTACTNO1 { get; set; }
        public string? CONTACTNO2 { get; set; }
        public DateTime CREATION_DATE { get; set; }
        public decimal DISTANCEFROMSUPER { get; set; }
        public string? OFFICEADDRESS { get; set; }
        public string? PIN_CODE { get; set; }
        public string? DISTRICT { get; set; }
        public string? TOWN { get; set; }
        public string? STATE { get; set; }
        public string? TOWNCODE { get; set; }
    }
}