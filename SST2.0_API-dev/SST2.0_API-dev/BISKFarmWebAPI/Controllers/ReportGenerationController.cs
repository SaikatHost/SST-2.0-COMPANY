using BISKFarm.Application.Service.Interfaces;
using BISKFarm.Contracts.DTOs.Request.Common;
using BISKFarm.Contracts.DTOs.Response.Common;
using BISKFarm.WebApi.Repository.Report;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using Microsoft.VisualBasic;

using System.Collections.Generic;
using System.Data;
using System.Globalization;

namespace BISKFarm.WebApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ReportGenerationController : ControllerBase
    {

        private readonly IConfiguration _configuration;
        private readonly IReportGenerationServices _reportGenerationServices;

        /// <summary>
        /// Initializes a new instance of the ReportGenerationController with required services.
        /// </summary>
        public ReportGenerationController(IConfiguration configuration, IReportGenerationServices reportGenerationServices)
        {
            _configuration = configuration;
            _reportGenerationServices = reportGenerationServices;
        }

        /// <summary>
        /// Retrieves all dropdown filter data required for report generation.
        /// </summary>
        /// <param name="data">SP filter request model containing dropdown request parameters.</param>
        /// <returns>HTTP 200 response with dropdown values.</returns>
        [HttpPost]
        [Route("getAllReportFilterDropdownData")]
        public IActionResult getAllReportFilterDropdownData([FromBody] SPFilterEntityModelBase data)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                List<DropDownReturnBase> dataList = _reportGenerationServices.getAllReportFilterDropdownData(data);
                result.LastCallData = dataList;
                result.IsValid = true;


                // role based access  filter //

                //var qry = "SELECT  NEW_ZONE_GRP REGION,'RSM - '+RSM_HEAD_QTR +' ('+CAST(RSM_ID AS VARCHAR(50))+')' RSM_NAME,RSM_ID," + System.Environment.NewLine +
                //"        'BM - '+ISNULL(Head_Qtr,BM_NAME) +' ('+CAST(BM_ID AS VARCHAR(50))+')' BM_NAME,BM_ID," + System.Environment.NewLine +
                //"        'ASM - '+ISNULL(Expr3,ASM_NAME) +' ('+CAST(ASM_ID AS VARCHAR(50))+')' ASM_NAME,ASM_ID," + System.Environment.NewLine +
                //"        'SO - '+ISNULL(Expr9,SO_NAME) +' ('+CAST(SO_ID AS VARCHAR(50))+')' SO_NAME,SO_ID," + System.Environment.NewLine +
                //"        RDS_NAME+' ('+CAST(RDS_ID AS VARCHAR(50))+')' RDS_NAME,RDS_ID,ZONE_STATE" + System.Environment.NewLine +
                //"FROM BM_ASM_SO_RDS_MAST VW(NOLOCK)" + System.Environment.NewLine +
                //"WHERE 1=1 ";


            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Retrieves report data for all unbilled outlets based on applied filters.
        /// Converts date formats before service execution.
        /// </summary>
        /// <param name="data">Filter model containing date range and other parameters.</param>
        /// <returns>HTTP 200 response with report data.</returns>
        [HttpPost]
        [Route("getAllReportGenerationData")]
        public IActionResult getAllReportGenerationData([FromBody] FilterUnbilledOutletsEntityModel body)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                int Month = 0;
                int Year = 0;
                if (!string.IsNullOrEmpty(body.FROM_DATE))
                {
                    body.FROM_DATE = DateTime.ParseExact(body.FROM_DATE, "dd-MM-yyyy", CultureInfo.InvariantCulture)
                       .ToString("yyyy-MM-dd");

                    body.TO_DATE = !string.IsNullOrWhiteSpace(body.TO_DATE) ? DateTime.ParseExact(body.TO_DATE, "dd-MM-yyyy", CultureInfo.InvariantCulture).ToString("yyyy-MM-dd") : null;
                    DateTime dateValue = DateTime.Parse(body.FROM_DATE);
                    Month=Convert.ToInt32(dateValue.ToString("MM"));
                    Year=Convert.ToInt32(dateValue.ToString("yyyy"));
                }
                else
                {
                    Month=(body.DATE_TYPE!="") ? Convert.ToInt16(body.DATE_TYPE) : 0;
                    Year=(body?.YEAR== null || body.YEAR==0) ? 2026 : body.YEAR;

                }
                string[] masterView = { "RDS", "ROUTE", "SUBS", "RET", "DS", "ISR", "SI", "RDS_TGT", "ISR_TGT", "ROUTE_TGT", "INF", "DS_TGT", "FC_TGT", "INF" };
                string? viewName = masterView.FirstOrDefault(x => x == body?.View_Name);
                if (viewName!="" && viewName !=null)
                {
                    Month=(body?.MONTH!=0) ? Convert.ToInt16(body?.MONTH) : 0;
                    Year=Convert.ToInt32(body?.YEAR);
                    //Year=(body.YEAR!=0) ? Convert.ToInt16(body.YEAR) : 0; ;
                    FilterMasterDataEntityModel filterObj = new FilterMasterDataEntityModel();

                    filterObj.VIEW_ID = body?.View_Name;
                    filterObj.RDS_ID = body?.RDS_ID;
                    filterObj.MONTH_NO = Month;
                    filterObj.YEAR_NO = Year;
                    //List<MasterDumpDataResponseEntity> dataList = _reportGenerationServices.getAllReportMasterData(filterObj);
                    var repo = new ReportRepository(_configuration);
                    var dataList = repo.getAllReportMasterData(filterObj);
                    result.LastCallData = dataList;
                    result.IsValid = true;

                }
                else if (body?.View_Name=="SKU")
                {
                    FilterSkuEntityModel filterObj = new FilterSkuEntityModel();

                    filterObj.REGION = body.REGION;
                    filterObj.ZONE_STATE = body.ZONE_STATE;
                    filterObj.ASM_ID = body.ASM_ID;
                    filterObj.SO_ID = body.SO_ID;
                    filterObj.RDS_ID = body.RDS_ID;
                    filterObj.FROM_DATE = body.FROM_DATE;
                    filterObj.TO_DATE = body.TO_DATE;
                    filterObj.BRAND_TYPE = body.BRAND_TYPE;
                    filterObj.CHANNEL_TYPE = body.CHANNEL_TYPE;
                    filterObj.KEY_OUTLET = body.KEY_OUTLET;
                    filterObj.IS_SKU_WISE = (body.IS_SKU_WISE) ? 1 : 0;
                    filterObj.IS_OUTLET_WISE = (body.IS_OUTLET_WISE) ? 1 : 0;
                    filterObj.ITEM_BRAND = (body.ITEM_BRAND!=null) ? body.ITEM_BRAND : "";
                    filterObj.DATE_TYPE = body.DATE_TYPE;
                    filterObj.YEAR = Year;
                    filterObj.DATA_SOURCE = body.DATA_SOURCE;
                    //filterObj.VIEW_NAME = body.View_Name;
                    //filterObj.FILTER_TYPE = body.FILTER_TYPE;
                    //filterObj.IS_ONLY_SUB = false;
                    //List<SkuDumpDataResponseEntity> dataList = _reportGenerationServices.getAllSkuReportMasterData(filterObj);
                    //List<SkuDumpDataResponseEntity> dataList = _reportGenerationServices.getAllSkuReportMasterData(filterObj);
                    //var dataList = _reportRepository.GetSkuReports(filterObj);
                    var repo = new ReportRepository(_configuration);
                    var dataList = repo.getAllSkuReportMasterData(filterObj);
                    result.LastCallData = dataList;
                    result.IsValid = true;
                }
                else
                if (body?.View_Name=="UFSO")
                {
                    Month=(body.MONTH!=0) ? Convert.ToInt16(body.MONTH) : 0;
                    Year=body.YEAR;
                    FilterFocusSkuOutletsEntityModel filterObj = new FilterFocusSkuOutletsEntityModel();

                    filterObj.REGION = body.REGION;
                    filterObj.ZONE_STATE = body.ZONE_STATE;
                    filterObj.RSM_ID = body.RSM_ID;
                    filterObj.BM_ID = body.BM_ID;
                    filterObj.ASM_ID = body.ASM_ID;
                    filterObj.SO_ID = body.SO_ID;
                    filterObj.RDS_ID = body.RDS_ID;
                    filterObj.MON_NO = Month;
                    filterObj.YEAR_NO = Year;
                    //filterObj.TO_DATE = "2025-08-31";
                    filterObj.FILTER_TYPE = body.FILTER_TYPE;
                    filterObj.DATE_TYPE = body.DATE_TYPE;
                    filterObj.IS_KEY_OUTLET = false;
                    filterObj.DATA_SOURCE = body.DATA_SOURCE;


                    //List<FocusSkuOutletDumpDataResponseEntity> dataList = _reportGenerationServices.getAllReportFocusSkuGenerationData(filterObj);

                    var repo = new ReportRepository(_configuration);
                    var dataList = repo.getAllReportFocusSkuGenerationData(filterObj);
                    result.LastCallData = dataList;
                    result.IsValid = true;
                }
                else if (body?.View_Name=="SFA")
                {
                    FilterSfaUsageEntityModel filterObj = new FilterSfaUsageEntityModel();

                    filterObj.REGION = body.REGION;
                    filterObj.ZONE_STATE = body.ZONE_STATE;
                    filterObj.ASM_ID = body.ASM_ID;
                    filterObj.SO_ID = body.SO_ID;
                    filterObj.RDS_ID = body.RDS_ID;
                    filterObj.FROM_DATE = body.FROM_DATE;
                    filterObj.TO_DATE = body.TO_DATE;
                    filterObj.DATE_TYPE = body.DATE_TYPE;
                    filterObj.DATA_SOURCE = body.DATA_SOURCE;
                    filterObj.DATA_TYPE = body.DATA_TYPE;


                    //List<SfaUsageDumpDataResponseEntity> dataList = _reportGenerationServices.getAllSfaUsageReportMasterData(filterObj);
                    var repo = new ReportRepository(_configuration);
                    var dataList = repo.getAllSfaUsageReportMasterData(filterObj);
                    result.LastCallData = dataList;
                    result.IsValid = true;
                }
                else if (body?.View_Name=="UOL")
                {
                    FilterUnbilledOutletsWiseEntityModel filterObj = new FilterUnbilledOutletsWiseEntityModel();

                    filterObj.REGION = body.REGION;
                    filterObj.ZONE_STATE = body.ZONE_STATE;
                    filterObj.RDS_ID = body.RDS_ID;
                    filterObj.FROM_DATE = body.FROM_DATE;
                    filterObj.TO_DATE = body.TO_DATE;
                    filterObj.FILTER_TYPE = body.FILTER_TYPE;
                    filterObj.DATE_TYPE = body.DATE_TYPE;
                    filterObj.DATA_SOURCE = body.DATA_SOURCE;
                    filterObj.IS_ONLY_SUB = false;
                    //List<UnbilledDumpDataOutletWiseResponseEntity> dataList = _reportGenerationServices.getAllReportUnbilledOutletWiseGenerationData(filterObj);
                    var repo = new ReportRepository(_configuration);
                    var dataList = repo.getAllReportUnbilledOutletWiseGenerationData(filterObj);
                    result.LastCallData = dataList;
                    result.IsValid = true;
                }
                else if (body.View_Name=="RDSO")
                {
                    FilterRdsOnboardingEntityModel filterObj = new FilterRdsOnboardingEntityModel();

                    filterObj.REGION = body.REGION;
                    filterObj.ZONE_STATE = body.ZONE_STATE;
                    filterObj.ASM_ID = body.ASM_ID;
                    filterObj.SO_ID = body.SO_ID;
                    //List<RdsOnboardingDataResponseEntity> dataList = _reportGenerationServices.getAllRdsOnboardingReportMasterData(filterObj);
                    var repo = new ReportRepository(_configuration);
                    var dataList = repo.getAllRdsOnboardingReportMasterData(filterObj);
                    result.LastCallData = dataList;
                    result.IsValid = true;
                }
                else if (body.View_Name == "SKUM")
                {
                        FilterSkuEntityModel filterObj = new FilterSkuEntityModel();

                        filterObj.REGION = body.REGION;
                        filterObj.ZONE_STATE = body.ZONE_STATE;
                        filterObj.ASM_ID = body.ASM_ID;
                        filterObj.SO_ID = body.SO_ID;
                        filterObj.RDS_ID = body.RDS_ID;
                        filterObj.FROM_DATE = body.FROM_DATE;
                        filterObj.TO_DATE = body.TO_DATE;
                        filterObj.DATE_TYPE = body.DATE_TYPE;
                        filterObj.BRAND_TYPE = body.BRAND_TYPE;
                        filterObj.CHANNEL_TYPE = body.CHANNEL_TYPE;
                        filterObj.KEY_OUTLET = body.KEY_OUTLET;
                        filterObj.YEAR = Year;
                        filterObj.DATA_SOURCE = body.DATA_SOURCE;
                        filterObj.ITEM_BRAND = (body.ITEM_BRAND != null) ? body.ITEM_BRAND : "";
                        filterObj.IS_SKU_WISE = (body.IS_SKU_WISE) ? 1 : 0;
                        filterObj.IS_OUTLET_WISE = (body.IS_OUTLET_WISE) ? 1 : 0;
                       
                        
                        
                      
                        //filterObj.VIEW_NAME = body.View_Name;
                        //filterObj.FILTER_TYPE = body.FILTER_TYPE;
                        //filterObj.IS_ONLY_SUB = false;
                        //List<SkuDumpDataResponseEntity> dataList = _reportGenerationServices.getAllSkuReportMasterData(filterObj);
                        //List<SkuDumpDataResponseEntity> dataList = _reportGenerationServices.getAllSkuReportMasterData(filterObj);
                        //var dataList = _reportRepository.GetSkuReports(filterObj);
                        var repo = new ReportRepository(_configuration);
                        var dataList = repo.getAllSkuReportMT(filterObj);
                        result.LastCallData = dataList;
                        result.IsValid = true;
                    }
                else if (body.View_Name == "CLO")
                   {
                        //ClosingStockSalesFilterModel

                        ClosingStockSalesFilterModel filterObj = new ClosingStockSalesFilterModel();

                        filterObj.View_ID = body.View_Name;
                        filterObj.RDS_ID = body.RDS_ID;
                        filterObj.MONTH_NO = body.MONTH;
                        filterObj.YEAR_NO = body.YEAR;
                        filterObj.WEEK_NO = body.WEEK;
                        



                        //filterObj.VIEW_NAME = body.View_Name;
                        //filterObj.FILTER_TYPE = body.FILTER_TYPE;
                        //filterObj.IS_ONLY_SUB = false;
                        //List<SkuDumpDataResponseEntity> dataList = _reportGenerationServices.getAllSkuReportMasterData(filterObj);
                        //List<SkuDumpDataResponseEntity> dataList = _reportGenerationServices.getAllSkuReportMasterData(filterObj);
                        //var dataList = _reportRepository.GetSkuReports(filterObj);
                        var repo = new ReportRepository(_configuration);
                        var dataList = repo.getClosingStockSalseReport(filterObj);
                        result.LastCallData = dataList;
                        result.IsValid = true;


                    } 
                    
               else
                {
                    //List<UnbilledDumpDataResponseEntity> dataList = _reportGenerationServices.getAllReportGenerationData(body);
                    var repo = new ReportRepository(_configuration);
                    var dataList = repo.getAllReportGenerationData(body);
                    result.LastCallData = dataList;
                    result.IsValid = true;
                }


            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }



    }


}
