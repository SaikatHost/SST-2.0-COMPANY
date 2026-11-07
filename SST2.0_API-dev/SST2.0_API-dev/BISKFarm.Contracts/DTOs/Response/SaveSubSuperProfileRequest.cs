using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;

namespace BISKFarm.Contracts.DTOs.Response
{
    public class SaveSubSuperProfileRequest
    {
        public int subProfileId { get; set; }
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

        public string? unitDetailsMechanical { get; set; }
        public string? unitDetailsManual { get; set; }
        public string? scheduleDayOfPrimaryInvoicing { get; set; }
        public string? expectedNofInvoices { get; set; }
        public string? valuePerOrder { get; set; }
        public string? cbbPerOrder { get; set; }
        public string? areaOfOp { get; set; }
        public string? inventoryNormPlan { get; set; }
        public string? marketCreditPlan { get; set; }
        public bool rdIvst { get; set; }
        public string? nofDSIRSPlanned { get; set; }
        public string? nofMandays { get; set; }
        public string? asmComment { get; set; }
        public string? bmFeedback { get; set; }
        public string? yearOfEstablishment { get; set; }
        public string? gst { get; set; }
        public int woGST { get; set; }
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
        public string? recommendedBy { get; set; }
        public string? approvedBy { get; set; }
        public string? acceptedBy { get; set; }
        public string? unitDetails { get; set; }
        public int? depot_id { get; set; }
        public DateTime? start_date { get; set; }
        public string? region { get; set; }
        public int? price_list_id { get; set; }
        public string? tax_category_list { get; set; }
        public string? so_head_qtr { get; set; } 
        public string? distanceFromSuper { get; set; }
        public int channel_Type { get; set; }
        public DateTime dateOfEntry { get; set; }
        public bool rdApproved { get; set; }
        public string? townClass { get; set; }
        public int replacementType { get; set; }
        public string? SUBCHANNELTYPE { get; set; }
        public int sub_id { get; set; }
        public int? replacementRDS { get; set; } = 0;
        public List<DistributorDto>? distributorsList { get; set; }
        public List<SubStockistDto>? SubStockist { get; set; }

        public string? soId { get; set; }
        public string? userGroupCode { get; set; }
        public IFormFile? upldGST { get; set; }
        public IFormFile? upldBANK { get; set; }
        public IFormFile? upldFSSAI { get; set; }
        public IFormFile? upldPAN { get; set; }
    }

    public class DistributorDto
    {
        public string? distributorForCompany { get; set; }
        public DateTime? dateOfAppointment { get; set; }
        public string? currentAvgMonthlyBusiness { get; set; }
        public string? paymentTerm { get; set; }
        public string? nofRoutes { get; set; }
        public string? nofOutlets { get; set; }
    }

    public class SubStockistDto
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

    public class ApproveRejectDataRequest
    {
        public string USP_USER_ID { get; set; }
        public Int32 USP_USER_IDN { get; set; }
        public Int32 _approved { get; set; }
        public string USP_GROUP_CODE { get; set; }
        public string _remarks { get; set; }
        public Int32 _id { get; set; }
        public decimal _approveAmount { get; set; }
        public string _channel_Type { get; set; }
    }
}