using BISKFarm.Application.Service.Interfaces.Core;
using BISKFarm.Contracts.Constants;
using BISKFarm.Contracts.DTOs.Common;
using BISKFarm.Contracts.DTOs.Request.Common;
using BISKFarm.Contracts.DTOs.Request.Subsidy;
using BISKFarm.Contracts.DTOs.Response.Common;
using BISKFarm.Contracts.DTOs.Response.Subsidy;
using BISKFarm.Domain.Interfaces.DataAccess;
using BISKFarm.Domain.Interfaces.Repositories.Subsidey;
using BISKFarm.Infrastructure.DataAccess;
using Dapper;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using static System.Runtime.InteropServices.JavaScript.JSType;

namespace BISKFarm.Infrastructure.Repository.Implementation.Subsidy
{
    public class SubsidyRepository : ISubsidyRepository
    {
        private readonly AppDbContext _context;
        private readonly IStoredProcedureExecutor _spExecutor;
        private readonly IEmailService _iEmailService;
        private readonly string _connectionString;
        public SubsidyRepository(AppDbContext context, IStoredProcedureExecutor spExecutor, IEmailService iEmailService, IConfiguration configuration)
        {
            _context = context;
            _spExecutor = spExecutor;
            _iEmailService = iEmailService;
            _connectionString = configuration.GetConnectionString("DefaultConnection");
        }

        public List<SubsidyResponseModel> GetSubsidies(SubsidyRequest model)
        {
            object data = new { 
            USERTYPE=model.USERTYPE,
            USER_CODE=model.USER_CODE,
            ID=model.ID
            };

            var (list, outputParams) = _spExecutor.ExecuteStoredProcedure<SubsidyResponseModel, SPOutputParamsEntity>(
            StoredProceduresName.SST2_GET_DATA_VIEW_RDS_SUBSIDY_MANAGEMENT, data, false);
            return list;
        }

        

        public string? ApproveRejectData(ApproveRejectRequest request)
        {
            try
            {
                object data = new
                {
                    USP_USER_ID = request.USER_CODE,
                    USP_USER_IDN = request.USER_CODE,
                    APPROVED = request._approved,
                    REMARKS = request._remarks ?? "",
                    ID = request._id,

                    APPROVER_LEVEL = request.APPROVER_LEVEL,

                    APPROVEAMOUNT = request._approveAmount,
                    USERTYPE= request.USERTYPE
                };


                var (list, outputParams) = _spExecutor.ExecuteStoredProcedure<SubsidyResponseModel, SPOutputParamsEntity>(
                "SST2_APPROVE_REJECT_RDS_SUBSIDY_MANAGEMENT",
                data,
                true);

                var rdsNotificationRequest = new RdsNotificationRequest()
                {
                    Configuration = "",
                    User_Group_ID = request.USERTYPE == "VP" ? "SYSADMIN" : request.USERTYPE,
                    UserID = request.USER_CODE,
                    PageType = "SubsidyManagement",
                    Action = request._approved == 0 ? "Reject" : "Approve",
                    RDS_Super_ID = request._id.ToString(),
                    New_RDS_Mail_ID = "",

                };

                _iEmailService.SendMailNotificationAsync(rdsNotificationRequest);


                return outputParams?.ERROR ?? "SUCCESS";
            }
            catch (Exception ex)
            {
                return ex.Message;
            }
        }

        public string? SaveData(SubsidyResponseModel business)
        {
            try
            {
                string? changeMode = (business.rdsBusinessProposalId > 0) ? "Update" : "Insert";
                long proposalId = (business.rdsBusinessProposalId > 0) ? business.rdsBusinessProposalId : 0;

                object data = new
                {

                    ChangeMode = changeMode,
                    rdsBusinessProposalId = proposalId,
                    rds_id = business.rds_id,
                    start_date = business.start_date ?? "",
                    appointment_mnyr = business.appointment_mnyr ?? "",
                    town = business.town ?? "",
                    district = business.district ?? "",
                    state = business.state ?? "",
                    salesGenRetail = business.salesGenRetail,
                    salesKeyOutlet = business.salesKeyOutlet,
                    salesWholesale = business.salesWholesale,
                    salesOther = business.salesOther,
                    stockDayNormTotal = business.stockDayNormTotal,
                    stockValueNormTotal = business.stockValueNormTotal,
                    marketDiscCatGenRetail = business.marketDiscCatGenRetail,
                    marketDiscCatKeyOutlet = business.marketDiscCatKeyOutlet,
                    marketDiscCatWholesale = business.marketDiscCatWholesale,
                    marketDiscCatOther = business.marketDiscCatOther,
                    outletsGR = business.outletsGR,
                    outletsKO = business.outletsKO,
                    outletsW = business.outletsW,
                    outletsO = business.outletsO,
                    cdNormGR = business.cdNormGR,
                    cdNormKO = business.cdNormKO,
                    cdNormW = business.cdNormW,
                    cdNormO = business.cdNormO,
                    cvNormGR = business.cvNormGR,
                    cvNormKO = business.cvNormKO,
                    cvNormW = business.cvNormW,
                    cvNormO = business.cvNormO,
                    com1Tot = business.com1Tot,
                    com2Tot = business.com2Tot,
                    othersTot = business.othersTot,
                    routesWeekly = business.routesWeekly ?? "0",
                    routesFortNight = business.routesFortNight ?? "0",
                    outletsWeekly = business.outletsWeekly ?? "0",
                    outletsFortNight = business.outletsFortNight ?? "0",
                    salesWeekly = business.salesWeekly ?? "0",
                    salesFortNight = business.salesFortNight ?? "0",
                    ourShareOfBusiness = business.ourShareOfBusiness ?? "0",
                    nofUnits = business.nofUnits ?? "0",
                    nofAutomated = business.nofAutomated ?? "0",
                    nofManual = business.nofManual ?? "0",
                    nofExclusive = business.nofExclusive ?? "0",
                    nofShared = business.nofShared ?? "0",
                    unitShareAutomated = business.unitShareAutomated ?? "0",
                    unitShareManual = business.unitShareManual ?? "0",
                    driverAutomated = business.driverAutomated ?? "0",
                    driverManual = business.driverManual ?? "0",
                    helperAutomated = business.helperAutomated ?? "0",
                    helperManual = business.helperManual ?? "0",
                    unitRunningCostAutomated = business.unitRunningCostAutomated ?? "0",
                    unitRunningCostManual = business.unitRunningCostManual ?? "0",
                    salesmanSalary = business.salesmanSalary,
                    salesmanTA = business.salesmanTA,
                    godownAmount = business.godownAmount,
                    godownRemarks = business.godownRemarks ?? "",
                    computerAmount = business.computerAmount,
                    computerRemarks = business.computerRemarks ?? "",
                    officeAmount = business.officeAmount,
                    officeRemarks = business.officeRemarks ?? "",
                    overheadAmount = business.overheadAmount,
                    overheadRemarks = business.overheadRemarks ?? "",
                    accountingAmount = business.accountingAmount,
                    accountingRemarks = business.accountingRemarks ?? "",
                    sundryAmount = business.sundryAmount,
                    sundryRemarks = business.sundryRemarks ?? "",
                    siVal = business.siVal,
                    siDays = business.siDays ?? "0",
                    siNorm = business.siNorm ?? "0",
                    moVal = business.moVal,
                    moDays = business.moDays ?? "0",
                    moNorm = business.moNorm ?? "0",
                    claimsVal = business.claimsVal,
                    claimsDays = business.claimsDays ?? "0",
                    claimsNorm = business.claimsNorm ?? "0",
                    comCreditVal = business.comCreditVal,
                    roiPlanPercent = business.roiPlanPercent ?? "0",
                    rdsSubsidyApproved = business.rdsSubsidyApproved,
                    recommended = business.recommended,
                    accepted = business.accepted,
                    approved = business.approved,
                    rdsSubsidyProposed = business.rdsSubsidyProposed,
                    salesTot = business.salesTot,
                    outletsTot = business.outletsTot,
                    cdNormTot = business.cdNormTot,
                    cvNormTot = business.cvNormTot,
                    comTot = business.comTot,
                    routesTot = business.routesTot,
                    outletsTotal = business.outletsTotal,
                    salesTotal = business.salesTotal,
                    totRedAuto = business.totRedAuto,
                    totRedManual = business.totRedManual,
                    totUnit = business.totUnit,
                    dsCost = business.dsCost,
                    totExpenditure = business.totExpenditure,
                    indirectCost = business.indirectCost,
                    giVal = business.giVal,
                    niVal = business.niVal,
                    arVal = business.arVal,
                    giDays = business.giDays,
                    giNorm = business.giNorm,
                    tmsOut = business.tmsOut,
                    marginPercent = business.marginPercent,
                    giOut = business.giOut,
                    tmDiscount = business.tmDiscount,
                    geOut = business.geOut,
                    reExpense = business.reExpense,
                    salesmanExpense = business.salesmanExpense,
                    indirectExpense = business.indirectExpense,
                    grossExpenditure = business.grossExpenditure,
                    netMargin = business.netMargin,
                    netMarginPercent = business.netMarginPercent,
                    roiCalculation = business.roiCalculation,
                    rdsSubsidyEstimated = business.rdsSubsidyEstimated,
                    tmsRemarks = business.tmsRemarks ?? "",
                    marginRemarks = business.marginRemarks ?? "",
                    giRemarks = business.giRemarks ?? "",
                    tmRemarks = business.tmRemarks ?? "",
                    replacementRDSId = business.replacementRDSId ?? "",
                    soId = business.soId ?? "",
                    rdApproved = business.rdApproved,
                    replacementRDSNameId = business.replacementRDSNameId ?? "",
                    pinCode = business.pinCode ?? "",
                    FST_USER_ENTRY_DATETIME = business.FST_USER_ENTRY_DATETIME ?? DateTime.Now,
                    SEC_USER_GROUP_CODE = business.SEC_USER_GROUP_CODE ?? "",
                    SEC_USER_CODE = business.SEC_USER_CODE ?? "",
                    SEC_USER_ENTRY_DATETIME = business.SEC_USER_ENTRY_DATETIME ?? DateTime.Now,
                    SEC_USER_ENTRY_STATUS = business.SEC_USER_ENTRY_STATUS,
                    SEC_USER_REMARKS = business.SEC_USER_REMARKS ?? "",
                    THRD_USER_GROUP_CODE = business.THRD_USER_GROUP_CODE ?? "",
                    THRD_USER_CODE = business.THRD_USER_CODE ?? "",
                    THRD_USER_ENTRY_DATETIME = business.THRD_USER_ENTRY_DATETIME ?? DateTime.Now,
                    THRD_USER_ENTRY_STATUS = business.THRD_USER_ENTRY_STATUS,
                    THRD_USER_REMARKS = business.THRD_USER_REMARKS ?? "",
                    UserCode = business.UserCode ?? "",
                    town_Population = (long)business.town_Population,
                    town_classification = business.town_classification ?? "",
                    pop_group = business.pop_group ?? ""
                };


                //var (list, outputParams) = _spExecutor.ExecuteStoredProcedure<SubsidyResponseModel, SPOutputParamsEntity>(
                //     "",
                //     data,
                //     true);

                var (list, outputParams) = _spExecutor.ExecuteStoredProcedure<SubsidyResponseModel, SPOutputParamsEntity>(
                     StoredProceduresName.INSERT_UPDATE_RDS_SUBSIDY_MANAGEMENT,
                     data,
                     true);

                var rdsNotificationRequest = new RdsNotificationRequest()
                {
                    Configuration = "",
                    User_Group_ID = business.UserCode,
                    UserID = business.UserCode,
                    PageType = "SubsidyManagement",
                    Action = business.rdsBusinessProposalId > 0 ? "Edit" : "Create",
                    RDS_Super_ID = business.rds_id.ToString(),
                    New_RDS_Mail_ID = "",

                };

               
                if (business.rds_id > 0)
                {

                    _iEmailService.SendMailNotificationAsync(rdsNotificationRequest);
                }
                



                return outputParams.ERROR ?? "SUCESS";
            }
            catch (Exception ex)
            {
                return ex.Message;
            }
        }


        public List<RtmResponse> GetRtmData(RtmRequest request)
        {
            try
            {
                object data = new
                {
                    VIEW_TYPE = request.VIEW_TYPE,
                    POPULATION = request.POPULATION,
                    REGION = request.REGION,
                    SALESMAN_TYPE = request.SALESMAN_TYPE,
                    RDS_ID = request.RDS_ID,
                    SO_ID = request.SO_ID
                };

                var (list, outputParams) = _spExecutor.ExecuteStoredProcedure<RtmResponse, SPOutputParamsEntity>(
                    "SST2_GET_RTM_DATA",
                    data,
                    false); 

                return list;
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                return new List<RtmResponse>();
            }
        }


        public List<RdsDropdownResponse> GetRdsDropdownList(string? soId, int rdsId)
        {
            try
            {
                object data = new { RDS_ID = rdsId, SO_ID = soId };

                var (list, outputParams) = _spExecutor.ExecuteStoredProcedure<RdsDropdownResponse, SPOutputParamsEntity>(
                    "SST2_SMS_RDS_DETAILS",
                    data,
                    false
                );

                return list ?? new List<RdsDropdownResponse>();
            }
            catch (Exception)
            {
                return new List<RdsDropdownResponse>();
            }
        }

        public List<RdsDetailsDto> GetRdsDetails(string? soId, int rdsId)
        {
            try
            {
                object data = new { RDS_ID = rdsId, SO_ID = soId };

                var (list, outputParams) = _spExecutor.ExecuteStoredProcedure<RdsDetailsDto, SPOutputParamsEntity>(
                    "SST2_SMS_RDS_DETAILS",
                    data,
                    false
                );

                return list ?? new List<RdsDetailsDto>();
            }
            catch (Exception ex)
            {
                System.Diagnostics.Debug.WriteLine($"❌ Error: {ex.Message}");
                return new List<RdsDetailsDto>();
            }
        }
    }
}
