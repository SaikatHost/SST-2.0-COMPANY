using BISKFarm.Application.Service.Interfaces;
using BISKFarm.Application.Service.Interfaces.Core;
using BISKFarm.Contracts.Constants;
using BISKFarm.Contracts.DTOs.Common;
using BISKFarm.Contracts.DTOs.Request;
using BISKFarm.Contracts.DTOs.Request.Common;
using BISKFarm.Contracts.DTOs.Response;
using BISKFarm.Contracts.DTOs.Response.Common;
using BISKFarm.Contracts.DTOs.Response.DSOnboarding;
using BISKFarm.Contracts.Services;
using BISKFarm.Domain.Entities;
using BISKFarm.Domain.Entities.RDSOnboarding;
using BISKFarm.Domain.Interfaces.Repositories;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using OfficeOpenXml;
using OfficeOpenXml.DataValidation;
using OfficeOpenXml.FormulaParsing.Excel.Functions.DateTime;
using OfficeOpenXml.Style;
using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using System.Data;
using System.Drawing;
using System.Globalization;
using System.Globalization;
using System.Text;
                                    
using static System.Runtime.InteropServices.JavaScript.JSType;


namespace BISKFarm.Application.Service.Implementation
{
   
    public class RDSOnboardingService : IRDSOnboardingService
    {
        private readonly IRDSOnboardingRepository _iRDSOnboardingRepository;
        private readonly IEmailTeplateRepository _iEmailTemplate;
        private readonly IEmailService _iEmailService;
        public RDSOnboardingService(
             IRDSOnboardingRepository iRDSOnboardingRepository,
             IEmailTeplateRepository iEmailTemplate,
             IEmailService iEmailService)
        {
            _iRDSOnboardingRepository = iRDSOnboardingRepository;
            _iEmailTemplate = iEmailTemplate;
            _iEmailService = iEmailService;
        }
        public ResponseEntityModel DeleteExitFormData(int rdsSuperProfileId)
        {
            ResponseEntityModel responseData = new ResponseEntityModel();
            bool IsDeleted = _iRDSOnboardingRepository.DeleteExitFormData(rdsSuperProfileId);
            if (IsDeleted)
            {
                responseData.SuccessMsg = SysMessage.recordDeletionMessage;
            }
            responseData.IsValid = IsDeleted;
            return responseData;
        }

        public ResponseEntityModel SaveExitFormData(RDSSuperExitFormRequest Data)
        {
            ResponseEntityModel responseData = new ResponseEntityModel();
            RDS_Super_ExitForm exitFormData = new RDS_Super_ExitForm();
            exitFormData = ObjectMapper.MapProperties(Data, exitFormData);

            var IsSaved = _iRDSOnboardingRepository.SaveExitFormData(exitFormData);
            if (IsSaved)
            {
                responseData.SuccessMsg = SysMessage.UserSavedMessage;
            }
            responseData.IsValid = IsSaved;
            return responseData;
        }
        public SST2RdsExitFormResponseModel getRDSSuperExitFormByRdsId(int rdsID)
        {
            var rDSSuperExitForm = _iRDSOnboardingRepository.getRDSSuperExitFormByRdsId(rdsID);

            return rDSSuperExitForm;
        }
        public SST2RdsExitFormResponseModel getRDSSuperExitFormByrdsSuperProfileId(int rdsSuperProfileId)
        {
            return _iRDSOnboardingRepository.getRDSSuperExitFormByrdsSuperProfileId(rdsSuperProfileId);
        }

        public SUB_SuperProfileVM GetProfileById(int id, string? soId, string? userName, string? zoneState)
        {
            return _iRDSOnboardingRepository.GetProfileById(id, soId, userName, zoneState);

        }

        private void MergeObjectProperties<TSource, TDest>(TSource source, TDest dest)
        {
            if (source == null || dest == null) return;

            foreach (var sourceProp in typeof(TSource).GetProperties())
            {
                var destProp = typeof(TDest).GetProperty(sourceProp.Name);
                if (destProp != null && destProp.CanWrite)
                {
                    var value = sourceProp.GetValue(source);

                    if (value != null && !(value is string str && string.IsNullOrWhiteSpace(str)))
                    {
                        destProp.SetValue(dest, value);
                    }
                }
            }
        }

        public ResponseEntityModel SaveRDSSuperProfileFormRequestData(RDSSuperProfileFormRequest Data, List<RDSSUPER_PROFILE_DOC> rDSSUPER_PROFILE_DOCList)
        {

            
            ResponseEntityModel responseData = new ResponseEntityModel();
            RDS_SuperProfile RDS_SuperProfileFormData = new RDS_SuperProfile();
            int rdsSuperProfileId = 0;
            bool IsSaved = false;



            if (Data.rDSSuperProfileForm_1 != null)
                MergeObjectProperties(Data.rDSSuperProfileForm_1, RDS_SuperProfileFormData);

            if (Data.rDSSuperProfileForm_2 != null)
                MergeObjectProperties(Data.rDSSuperProfileForm_2, RDS_SuperProfileFormData);

            if (Data.rDSSuperProfileForm_3 != null)
                MergeObjectProperties(Data.rDSSuperProfileForm_3, RDS_SuperProfileFormData);

            if (Data.rDSSuperProfileForm_5 != null)
                MergeObjectProperties(Data.rDSSuperProfileForm_5, RDS_SuperProfileFormData);

            if (Data.rDSSuperProfileForm_6 != null)
                MergeObjectProperties(Data.rDSSuperProfileForm_6, RDS_SuperProfileFormData);

            if (Data.rDSSuperProfileForm_7 != null)
                MergeObjectProperties(Data.rDSSuperProfileForm_7, RDS_SuperProfileFormData);

            if (Data.rDSSuperProfileForm_1?.rdsSuperProfileId > 0)
                RDS_SuperProfileFormData.rdsSuperProfileId = Data.rDSSuperProfileForm_1.rdsSuperProfileId;

            RDS_SuperProfileFormData.FST_USER_ENTRY_DATETIME = DateTime.Now;
            RDS_SuperProfileFormData.rdApproved = true;


            RDS_SuperProfileFormData.SEC_USER_GROUP_CODE = null;
            RDS_SuperProfileFormData.SEC_USER_ENTRY_STATUS = null;
            RDS_SuperProfileFormData.SEC_USER_CODE = null;
            RDS_SuperProfileFormData.SEC_USER_REMARKS = null;
            RDS_SuperProfileFormData.SEC_USER_ENTRY_DATETIME = null;




            RDS_SuperProfileFormData.THRD_USER_GROUP_CODE = null;
            RDS_SuperProfileFormData.THRD_USER_ENTRY_STATUS = null;
            RDS_SuperProfileFormData.THRD_USER_CODE = null;
            RDS_SuperProfileFormData.THRD_USER_REMARKS = null;
            RDS_SuperProfileFormData.THRD_USER_ENTRY_DATETIME = null;

            if (Data.formStatus == 1)
            {
                RDS_SuperProfileFormData.isFormSubmited = 1;
            }
            else
            {
                RDS_SuperProfileFormData.isFormSubmited = 0;
            }

            RDS_SuperProfileFormData.CurrentStep = Data.currentStep;

            rdsSuperProfileId = _iRDSOnboardingRepository.SaveRDSSuperProfileFormData(RDS_SuperProfileFormData);

            if (Data.rDS_SuperProfile_CurrentBusinessDetailsList != null && Data.rDS_SuperProfile_CurrentBusinessDetailsList.Count > 0)
            {
                List<RDS_SuperProfile_CurrentBusinessDetails> CurrentBusinessDetailsList =
                 Data.rDS_SuperProfile_CurrentBusinessDetailsList
                .Select(item => new RDS_SuperProfile_CurrentBusinessDetails
                {
                    rdsBusinessDetailsId = item.rdsBusinessDetailsId,
                    rdsSuperProfileId = rdsSuperProfileId,
                    dateOfAppointment = item.dateOfAppointment,
                    currentAvgMonthlyBusiness = item.currentAvgMonthlyBusiness,
                    paymentTerm = item.paymentTerm,
                    nofRoutes = item.nofRoutes,
                    nofOutlets = item.nofOutlets,
                    distributorForCompany = item.distributorForCompany
                })
                .ToList();
                IsSaved = _iRDSOnboardingRepository.SaveRDSSuperProfileCurrentBusinessDetailsFormData(CurrentBusinessDetailsList);
            }

            if (Data.rDS_SuperProfile_RouteSubStockistList != null && Data.rDS_SuperProfile_RouteSubStockistList.Count > 0)
            {
                List<RDS_SuperProfile_RouteSubStockist> RDS_SuperProfile_RouteSubStockistList =
                        Data.rDS_SuperProfile_RouteSubStockistList
                        .Select(item => new RDS_SuperProfile_RouteSubStockist
                        {
                            rdsSuperProfileSubStockistId = item.rdsSuperProfileSubStockistId,
                            RDS_ID = item.RDS_ID ?? 0,
                            ROUTE_ID = item.RDS_ID ?? 0,
                            rdsSuperProfileId = rdsSuperProfileId,
                            nameOfRouteSubStockist = item.nameOfRouteSubStockist,
                            freqOfVisit = item.freqOfVisit,
                            distanceFromRDS = item.distanceFromRDS,
                            expectedBusiness = item.expectedBusiness,
                            outlets = item.outlets,
                            routeType = item.routeType
                        }).ToList();
                IsSaved = _iRDSOnboardingRepository.SaveRDSSuperProfileRouteSubStockistFormData(RDS_SuperProfile_RouteSubStockistList);
            }

            if (rDSSUPER_PROFILE_DOCList != null && rDSSUPER_PROFILE_DOCList.Count > 0)
            {
                foreach (var rDSSUPER_PROFILE_DOC in rDSSUPER_PROFILE_DOCList)
                {
                    RDS_SUPER_PROFILE_DOC rDSSUPER_PROFILE_DOC1 = new RDS_SUPER_PROFILE_DOC();
                    rDSSUPER_PROFILE_DOC.RDSSUPERPROFILEID = rdsSuperProfileId;
                    rDSSUPER_PROFILE_DOC1 = ObjectMapper.MapProperties(rDSSUPER_PROFILE_DOC, rDSSUPER_PROFILE_DOC1);
                    IsSaved = _iRDSOnboardingRepository.SaveRDSSUPERPROFILEDOCFormData(rDSSUPER_PROFILE_DOC1);
                    if (!IsSaved) break;
                }
            }

            var channel_type = "";

            if (Data.rDSSuperProfileForm_1.channel_Type == 1) { channel_type = "Super-Stockist"; }
            else if (Data.rDSSuperProfileForm_1.channel_Type == 2) { channel_type = "RDS"; }
            else if (Data.rDSSuperProfileForm_1.channel_Type == 3) { channel_type = "MT"; }


            if (Data.formStatus == 1 && rdsSuperProfileId > 0)
            {
                //Saikat Mondal start 
                var rdsNotificationRequest = new RdsNotificationRequest() {
                  Configuration="",
                    User_Group_ID= Data.rDSSuperProfileForm_1.UserCode,
                    UserID=Data.rDSSuperProfileForm_1.soId,
                    PageType= "RDSuperProfile",
                    Action= Data.rDSSuperProfileForm_1?.rdsSuperProfileId > 0 ? "Edit":"Create",
                    RDS_Super_ID= rdsSuperProfileId.ToString(),
                    New_RDS_Mail_ID="",
                    _channel_Type = channel_type,
                    RDS_Name =Data.rDSSuperProfileForm_1.rdsSuperName

                };

                try
                {
                    if (rdsSuperProfileId>0) {

                        _iEmailService.SendMailNotificationAsync(rdsNotificationRequest);
                    }
                }
                catch (Exception exc){ 
                
                }
                
                //Saikat Mondal end

                //
                //Task.Run(async () =>
                //{
                //    FilterSST2ApproveRejectRdsSuperProfile filterSST2ApproveRejectRdsSuperProfile = new FilterSST2ApproveRejectRdsSuperProfile();
                //    filterSST2ApproveRejectRdsSuperProfile.ID = rdsSuperProfileId;
                //    filterSST2ApproveRejectRdsSuperProfile.USP_USER_ID = RDS_SuperProfileFormData.soId ?? string.Empty;
                //    filterSST2ApproveRejectRdsSuperProfile.USP_USER_IDN = RDS_SuperProfileFormData.soId ?? string.Empty;
                //    filterSST2ApproveRejectRdsSuperProfile.APPROVER_LEVEL = 0;
                //    filterSST2ApproveRejectRdsSuperProfile.APPROVED = true;
                //    filterSST2ApproveRejectRdsSuperProfile.REMARKS = "Submitted";
                //    await sendSuperProfileApprovalNotification(filterSST2ApproveRejectRdsSuperProfile, 0);
                //});
            }

            if (rdsSuperProfileId > 0)
            {
                responseData.SuccessMsg = SysMessage.RecordSavedMessage;
                IsSaved = true;
            }

            responseData.LastCallData = rdsSuperProfileId;
            responseData.IsValid = IsSaved;
            return responseData;
        }
        public List<SST2GetDataViewRdsSuperProfileListResponseModel> getAllRDSSuperProfileList(FilterSST2GetDataViewRdsSuperProfileEntityModel data)
        {
            var RdsSuperProfileResponseModelList = _iRDSOnboardingRepository.getAllRDSSuperProfileList(data);
            return RdsSuperProfileResponseModelList.GroupBy(u => u.rdsSuperProfileId).Select(g => g.First()).ToList();
        }
        


        public RDSSuperProfileFormRequest getRDSSuperProfileByrdsSuperProfileId(int rdsSuperProfileId)
        {
            var data = _iRDSOnboardingRepository.getRDSSuperProfileByrdsSuperProfileId(rdsSuperProfileId);
            var dataRDSSuperProfileForm = new RDSSuperProfileFormRequest();
            if (data != null && data.rdsSuperProfileId > 0)
            {
                dataRDSSuperProfileForm.currentStep = (data.CurrentStep.HasValue && data.CurrentStep.Value > 0) ? data.CurrentStep.Value : 1;
                dataRDSSuperProfileForm.formStatus = data.FormStatus ?? 0;

                dataRDSSuperProfileForm.rDSSuperProfileForm_1 = GetForm1(data);
                dataRDSSuperProfileForm.rDSSuperProfileForm_2 = GetForm2(data);
                dataRDSSuperProfileForm.rDSSuperProfileForm_3 = GetForm3(data);
                var rDSSuperProfile_CurrentBusinessDetailsList = _iRDSOnboardingRepository.getRDSSuperProfileCurrentBusinessDetailsListByrdsSuperProfileId(rdsSuperProfileId);
                dataRDSSuperProfileForm.rDS_SuperProfile_CurrentBusinessDetailsList = GetCurrentBusinessDetailsList(rDSSuperProfile_CurrentBusinessDetailsList);
                dataRDSSuperProfileForm.rDSSuperProfileForm_5 = GetForm5(data);
                List<RDS_SUPER_PROFILE_DOC> docList = _iRDSOnboardingRepository.getBusinessProposalDOCById(rdsSuperProfileId);
                dataRDSSuperProfileForm.rDSSuperProfileForm_6 = GetForm6(data, docList);
                dataRDSSuperProfileForm.rDSSuperProfileForm_7 = GetForm7(data);
                var soid = !string.IsNullOrEmpty(data.soId) ? Convert.ToInt64(data.soId) : 0;




                FilterRDSRouteSubStockistInfoEntityModel para = new FilterRDSRouteSubStockistInfoEntityModel
                {
                    SO_ID = (int?)soid,
                    RDS_ID = data.replacementRDSId
                };
                var RDSRouteSubStockistList = getRDSRouteSubStockistList(rdsSuperProfileId);
                if (RDSRouteSubStockistList != null && RDSRouteSubStockistList.Count > 0 && RDSRouteSubStockistList.Select(m => m.rdsSuperProfileId).FirstOrDefault() != null)
                {
                    dataRDSSuperProfileForm.rDS_SuperProfile_RouteSubStockistList = RDSRouteSubStockistList;
                }
                else
                {
                    dataRDSSuperProfileForm.rDS_SuperProfile_RouteSubStockistList = getRDSRouteSubStockistListBySO_IDAndRDS_ID(para);
                }
            }
            return dataRDSSuperProfileForm;
        }

        private RDSSuperProfileForm_1 GetForm1(RDS_SuperProfile entity)
        {
            return new RDSSuperProfileForm_1
            {
                rdsSuperProfileId = entity.rdsSuperProfileId,
                principalCo = entity.principalCo,
                rdsSuperName = entity.rdsSuperName,
                dateOfEntry = entity.dateOfEntry ?? DateTime.Now,
                nameOfProp1 = entity.nameOfProp1,
                nameOfProp2 = entity.nameOfProp2,
                residenceAddress1 = entity.residenceAddress1,
                residenceAddress2 = entity.residenceAddress2,
                contactNo1 = entity.contactNo1,
                contactNo2 = entity.contactNo2,
                emailAddress = entity.emailAddress,
                closingDayId = entity.closingDayId ?? 0,
                officeAddress = entity.officeAddress,
                pinCode = entity.pinCode,
                town = entity.town,
                townCode = entity.townCode,
                district = entity.district,
                state = entity.state,
                region = "",
                soHeadQuarterId = entity.soHeadQuarterId ?? 0,
                channel_Type = entity.channel_Type ?? 0,
                THRD_USER_REMARKS = entity.THRD_USER_REMARKS,
                THRD_USER_CODE = entity.THRD_USER_REMARKS,
                THRD_USER_GROUP_CODE = entity.THRD_USER_GROUP_CODE,
                SEC_USER_REMARKS = entity.SEC_USER_REMARKS,
                SEC_USER_CODE = entity.SEC_USER_CODE,
                SEC_USER_ENTRY_STATUS = entity.SEC_USER_ENTRY_STATUS,
                THRD_USER_ENTRY_STATUS = entity.THRD_USER_ENTRY_STATUS,
                SEC_USER_GROUP_CODE = entity.SEC_USER_GROUP_CODE,
                UserCode = entity.UserCode,
                soId = entity.soId,
                isFormSubmited = entity.isFormSubmited,
                rdApproved=entity.rdApproved
            };
        }

        private RDSSuperProfileForm_2 GetForm2(RDS_SuperProfile entity)
        {
            return new RDSSuperProfileForm_2
            {
                rdsSuperProfileId = entity.rdsSuperProfileId,
                reasonForAppointment = entity.reasonForAppointment,
                replacementRDSId = entity.replacementRDSId,
                populationOfTown = entity.populationOfTown,
                townClass = entity.townClass,
                expectedMonthlyBusiness = entity.expectedMonthlyBusiness,
                nofMarketsLocalTown = entity.nofMarketsLocalTown,
                nofExTown = entity.nofExTown,
                totNofRoutes = entity.totNofRoutes,
                nofRoutesLocalTown = entity.nofRoutesLocalTown,
                nofRoutesExTown = entity.nofRoutesExTown,
                totNofMarkets = entity.totNofMarkets
            };
        }

        private RDSSuperProfileForm_3 GetForm3(RDS_SuperProfile entity)
        {
            return new RDSSuperProfileForm_3
            {
                rdsSuperProfileId = entity.rdsSuperProfileId,
                godownAddress = entity.godownAddress,
                areaOfGodown = entity.areaOfGodown,
                nofDeliveryUnit = entity.nofDeliveryUnit,
                unitDetails = entity.unitDetails,
                secondaryOrderBillingSytem = entity.secondaryOrderBillingSytem,
                dms = entity.dms
            };
        }

        private List<RDSSuperProfile_CurrentBusinessDetails> GetCurrentBusinessDetailsList(List<RDS_SuperProfile_CurrentBusinessDetails> rDSSuperProfile_CurrentBusinessDetailsList)
        {
            var list = new List<RDSSuperProfile_CurrentBusinessDetails>();
            foreach (var item in rDSSuperProfile_CurrentBusinessDetailsList)
            {
                list.Add(new RDSSuperProfile_CurrentBusinessDetails
                {
                    rdsBusinessDetailsId = item.rdsBusinessDetailsId,
                    rdsSuperProfileId = item.rdsSuperProfileId,
                    dateOfAppointment = item.dateOfAppointment,
                    currentAvgMonthlyBusiness = item.currentAvgMonthlyBusiness,
                    paymentTerm = item.paymentTerm,
                    nofRoutes = item.nofRoutes,
                    nofOutlets = item.nofOutlets,
                    distributorForCompany = item.distributorForCompany
                });
            }
            return list;
        }

        private RDSSuperProfileForm_5 GetForm5(RDS_SuperProfile entity)
        {
            return new RDSSuperProfileForm_5
            {
                rdsSuperProfileId = entity.rdsSuperProfileId,
                scheduleDayOfPrimaryInvoicing = entity.scheduleDayOfPrimaryInvoicing,
                expectedNofInvoices = entity.expectedNofInvoices,
                valuePerOrder = entity.valuePerOrder,
                cbbPerOrder = entity.cbbPerOrder,
                inventoryNormPlan = entity.inventoryNormPlan,
                marketCreditPlan = entity.marketCreditPlan,
                areaOfOp = entity.areaOfOp,
                rdIvst = entity.rdIvst,
                rdsSubsidyReq = entity.rdsSubsidyReq,
                nofDSIRSPlanned = entity.nofDSIRSPlanned,
                nofMandays = entity.nofMandays,
                asmComment = entity.asmComment,
                bmFeedback = entity.bmFeedback
            };
        }

        private RDSSuperProfileForm_6 GetForm6(RDS_SuperProfile entity, List<RDS_SUPER_PROFILE_DOC> docList)
        {
            var form6Data = new RDSSuperProfileForm_6
            {
                rdsSuperProfileId = entity.rdsSuperProfileId,
                yearOfEstablishment = entity.yearOfEstablishment,
                typeOfOwnership = entity.typeOfOwnership,
                gst = entity.gst,
                personIncharge = entity.personIncharge,
                panCard = entity.panCard,
                mobileNofPersonIncharge = entity.mobileNofPersonIncharge,
                fssai = entity.fssai,
                sourceOfFund = entity.sourceOfFund,
                bankName = entity.bankName,
                accNo = entity.accNo,
                branchName = entity.branchName,
                ifsc = entity.ifsc,
                branchAddress = entity.branchAddress,
                typeOfAC = entity.typeOfAC,
                paymentMode = entity.paymentMode,
                transitDay = entity.transitDay
            };

            if (docList != null && docList.Count > 0)
            {
                var panDoc = docList.FirstOrDefault(imagepath => imagepath.IMAGETYPE == "PAN");
                form6Data.ImagePath_PAN = panDoc != null ? panDoc.IMAGEPATH : string.Empty;

                var fssaiDoc = docList.FirstOrDefault(imagepath => imagepath.IMAGETYPE == "FSSAI");
                form6Data.ImagePath_FSSAI = fssaiDoc != null ? fssaiDoc.IMAGEPATH : string.Empty;

                var gstDoc = docList.FirstOrDefault(imagepath => imagepath.IMAGETYPE == "GST");
                form6Data.ImagePath_GST = gstDoc != null ? gstDoc.IMAGEPATH : string.Empty;

                var bankDoc = docList.FirstOrDefault(imagepath => imagepath.IMAGETYPE == "BANK");
                form6Data.ImagePath_BANK = bankDoc != null ? bankDoc.IMAGEPATH : string.Empty;

                var otherDoc = docList.FirstOrDefault(imagepath => imagepath.IMAGETYPE == "DOC");
                form6Data.ImagePath_DOC = otherDoc != null ? otherDoc.IMAGEPATH : string.Empty;
            }
            else
            {
                form6Data.ImagePath_PAN = string.Empty;
                form6Data.ImagePath_FSSAI = string.Empty;
                form6Data.ImagePath_GST = string.Empty;
                form6Data.ImagePath_BANK = string.Empty;
                form6Data.ImagePath_DOC = string.Empty;
            }
            return form6Data;
        }

        private RDSSuperProfileForm_7 GetForm7(RDS_SuperProfile entity)
        {
            return new RDSSuperProfileForm_7
            {
                rdsSuperProfileId = entity.rdsSuperProfileId,
            };
        }

        private List<RDSSuperProfile_RouteSubStockist> GetRouteSubStockistList(List<RDSRouteSubStockistInfoResponseEntity> RDSRouteSubStockistList)
        {
            var subStockists = new List<RDSSuperProfile_RouteSubStockist>();
            foreach (var item in RDSRouteSubStockistList)
            {
                subStockists.Add(new RDSSuperProfile_RouteSubStockist
                {
                    RDS_ID = item.RDS_ID,
                    ROUTE_ID = item.RDS_ID,
                    nameOfRouteSubStockist = item.ROUTE_NAME,
                    freqOfVisit = item.FREQ_OF_VISIT,
                    distanceFromRDS = item.DISTANCE_FROM_RDS,
                    expectedBusiness = item.EXPECTED_BUSINESS,
                    outlets = item.NO_OF_OUTLETS,
                });
            }
            return subStockists;
        }

        private List<RDSSuperProfile_RouteSubStockist> GetRouteSubStockistList(List<RDS_SuperProfile_RouteSubStockist> RDSRouteSubStockistList)
        {
            var subStockists = new List<RDSSuperProfile_RouteSubStockist>();
            foreach (var item in RDSRouteSubStockistList)
            {
                subStockists.Add(new RDSSuperProfile_RouteSubStockist
                {
                    rdsSuperProfileSubStockistId = item.rdsSuperProfileSubStockistId,
                    rdsSuperProfileId = item.rdsSuperProfileId,
                    RDS_ID = item.RDS_ID,
                    ROUTE_ID = item.ROUTE_ID,
                    nameOfRouteSubStockist = item.nameOfRouteSubStockist,
                    freqOfVisit = item.freqOfVisit,
                    distanceFromRDS = item.distanceFromRDS,
                    expectedBusiness = item.expectedBusiness,
                    outlets = item.outlets,
                    routeType = item.routeType
                });
            }
            return subStockists;
        }

        public List<RDSSuperProfile_RouteSubStockist> getRDSRouteSubStockistListBySO_IDAndRDS_ID(FilterRDSRouteSubStockistInfoEntityModel data)
        {
            var rDSRouteSubStockistList = _iRDSOnboardingRepository.getRDSRouteSubStockistListBySO_IDAndRDS_ID(data);
            var routeSubStockistList = GetRouteSubStockistList(rDSRouteSubStockistList);
            return routeSubStockistList;
        }

        public List<RDSSuperProfile_RouteSubStockist> getRDSRouteSubStockistList(int id)
        {
            var rDSRouteSubStockistList = _iRDSOnboardingRepository.getRDSRouteSubStockistList(id);
            var routeSubStockistList = GetRouteSubStockistList(rDSRouteSubStockistList);
            return routeSubStockistList;
        }

        public List<DropDownReturnBase> GetAllCensusTown(string ?state)
        {
            var data = _iRDSOnboardingRepository.GetAllCensusTown(state);
            return data;
        }

        public List<DropDownReturnBase> GetSOHeadQuarterListBySO_ID(int SO_ID)
        {
            var data = _iRDSOnboardingRepository.GetSOHeadQuarterListBySO_ID(SO_ID);
            return data;
        }

        public List<SST2ReplacedRDSListResponseEntity> getRDSListBySO_ID(FilterSST2ReplacedRDSEntityModel data)
        {
            var replacedRDSList = _iRDSOnboardingRepository.getRDSListBySO_ID(data);
            return replacedRDSList;
        }

        public List<SST2GetRTMDataResponseModel> getTownClassificationBySO_IDAndSalesmanType(FilterSST2GetRTMDataEntityModel data)
        {
            var RTMData = _iRDSOnboardingRepository.getTownClassificationBySO_IDAndSalesmanType(data);
            return RTMData;
        }

        public ResponseEntityModel SaveBusinessProposalData(RdsBussinessProposalForm data)
        {
            ResponseEntityModel responseData = new ResponseEntityModel();
            RDS_BUSINESS_PROPOSAL proposal = new RDS_BUSINESS_PROPOSAL();
            bool isSaved = false;
            switch (data.formNo)
            {
                case 1:
                    proposal = ObjectMapper.MapProperties(data.step1_RdsBussinessProposalForm, proposal);
                    proposal.rdApproved = false;
                    break;
                case 2:
                    proposal = ObjectMapper.MapProperties(data.step2_RdsBussinessProposalForm, proposal);
                    proposal.rdApproved = false;
                    break;
                case 3:
                    proposal = ObjectMapper.MapProperties(data.step3_RdsBussinessProposalForm, proposal);
                    proposal.rdApproved = false;
                    break;
                case 4:
                    proposal = ObjectMapper.MapProperties(data.step4_RdsBussinessProposalForm, proposal);
                    proposal.rdApproved = false;
                    break;
                case 5:
                    proposal = ObjectMapper.MapProperties(data.step5_RdsBussinessProposalForm, proposal);
                    proposal.rdApproved = false;
                    break;
                case 6:
                    proposal = ObjectMapper.MapProperties(data.step6_RdsBussinessProposalForm, proposal);
                    proposal.rdApproved = false;
                    break;
                case 7:
                    proposal = ObjectMapper.MapProperties(data.step7_RdsBussinessProposalForm, proposal);
                    proposal.isFormSubmited = 1;
                    proposal.rdApproved = true;
                    break;
                default:
                    break;
            }
            if (data != null && data.rdsBusinessProposalId > 0)
            {
                proposal.rdsBusinessProposalId = data.rdsBusinessProposalId;
                if (data?.step1_RdsBussinessProposalForm?.Usercode?.ToLower() == "SO".ToLower())
                {
                    proposal.UserCode = data.step1_RdsBussinessProposalForm.Usercode;
                    proposal.soId = data.step1_RdsBussinessProposalForm.UserId;
                }
                proposal.rdsBusinessProposalId = Convert.ToInt32(data?.rdsBusinessProposalId);
            }
            isSaved = _iRDSOnboardingRepository.SaveBusinessProposalData(proposal);
            if (isSaved)
            {
                responseData.SuccessMsg = SysMessage.RecordSavedMessage;
                if (data?.formNo == 7)
                {
                    Task.Run(async () =>
                    {
                        //Saikat Mondal start 

                        var channel_type = "";
                       
                        var rdsNotificationRequest = new RdsNotificationRequest()
                        {
                            Configuration = "",
                            User_Group_ID = data.step1_RdsBussinessProposalForm.Usercode,
                            UserID = data.step1_RdsBussinessProposalForm.UserId,
                            PageType = "RDSBusinessProposal",
                            Action = data?.step7_RdsBussinessProposalForm.isFormSubmited == 1 ? "Edit" : "Create",
                            RDS_Super_ID = data ?.rdsBusinessProposalId.ToString(),
                            New_RDS_Mail_ID = "",
                           
                            RDS_Name = data.step1_RdsBussinessProposalForm.nameOfRDSSuperStockist

                        };

                        try
                        {
                            if (Convert.ToInt32( data.step1_RdsBussinessProposalForm.UserId) > 0)
                            {
                                _iEmailService.SendMailNotificationAsync(rdsNotificationRequest);
                            }
                        }
                        catch (Exception exc)
                        {

                        }

                        //Saikat Mondal end
                    });
                }
            }
            responseData.IsValid = isSaved;
            return responseData;
        }

        public RDSBusinessProposalResponse GetBusinessProposalById(int id)
        {
            var entity = _iRDSOnboardingRepository.GetBusinessProposalById(id);
            if (entity == null) { return new RDSBusinessProposalResponse(); }
            return ObjectMapper.MapProperties(entity, new RDSBusinessProposalResponse());
        }

        public ResponseEntityModel UpdateApproveRejectRdsBusinessProposal(FilterSST2ApproveRejectRdsBusinessProposal data)
        {
            ResponseEntityModel responseEntityModel = new ResponseEntityModel();

            responseEntityModel.LastCallData = _iRDSOnboardingRepository.UpdateApproveRejectRdsBusinessProposal(data);
            if (responseEntityModel?.LastCallData?.ToString() == "Success")
            {
                Task.Run(async () =>
                {
                    //await sendBusinessApprovalNotification(data);
                    //await sendSuperProfileApprovalNotification(data);
                  
                    var rdsNotificationRequest = new RdsNotificationRequest()
                    {
                        Configuration = "",
                        User_Group_ID = data.USP_USER_ID == "VP" ? "SYSADMIN" : data.USP_USER_ID,
                        UserID = data.USP_USER_IDN,
                        PageType = "RDSBusinessProposal",
                        RDS_Super_ID = Convert.ToInt32(data.ID).ToString(),
                        New_RDS_Mail_ID = "",
                        Action = data.APPROVED ? "Approve" : "Reject"
                    };

                    try
                    {
                        if (Convert.ToInt32(data.USP_USER_IDN) > 0)
                        {

                            _iEmailService.SendMailNotificationAsync(rdsNotificationRequest);
                        }
                    }
                    catch (Exception exc)
                    {

                    }
                });
            }
            return responseEntityModel ?? new ResponseEntityModel(); ;
        }

        public ResponseEntityModel UpdateApproveRejectRdsSuperProfile(FilterSST2ApproveRejectRdsSuperProfile data)
        {
            ResponseEntityModel responseEntityModel = new ResponseEntityModel();
            responseEntityModel.LastCallData = _iRDSOnboardingRepository.UpdateApproveRejectRdsSuperProfile(data);

            var channel_type = "";
            if (data.channel_Type == 1) { channel_type = "Super-Stockist"; }
            else if (data.channel_Type == 2) { channel_type = "RDS"; }
            else if (data.channel_Type == 3) { channel_type = "MT"; }

            if (responseEntityModel?.LastCallData?.ToString() == "Success")
            {
                Task.Run(async () =>
                {
                    //await sendSuperProfileApprovalNotification(data);
                    var rdsNotificationRequest = new RdsNotificationRequest()
                    {
                        Configuration = "",
                        User_Group_ID = data.USP_USER_ID =="VP"? "SYSADMIN":data.USP_USER_ID,
                        UserID = data.USP_USER_IDN,
                        PageType = "RDSuperProfile",
                        RDS_Super_ID = Convert.ToInt32( data.ID).ToString(),
                        New_RDS_Mail_ID = "",
                        Action= data.APPROVED ? "Approve" : "Reject",
                        _channel_Type = channel_type
                    };

                    try
                    {
                        if (Convert.ToInt32( data.USP_USER_IDN) > 0)
                        {

                            _iEmailService.SendMailNotificationAsync(rdsNotificationRequest);
                        }
                    }
                    catch (Exception exc)
                    {

                    }

                });
            }
            return responseEntityModel ?? new ResponseEntityModel();
        }



        private async Task sendSuperProfileApprovalNotification(FilterSST2ApproveRejectRdsSuperProfile data, int actionType = 1)
        {
            NotificationDataResponse commData = _iRDSOnboardingRepository.sendSuperProfileApprovalNotification(data);
            if (commData != null)
            {
                string? emailSubject = string.Empty;
                emailSubject = actionType == 0 ? "RDS Super Profile Submission Notification" : "RDS Super Profile Approval Notification";

                bool other = false;

                if (commData.IsbEmail1Send == true)
                {
                    var EmailRequest = new EmailRequest()
                    {
                        To = "saikat.mondal@biskfarm.com",
                        IsHtml = true,
                        Body = commData.HTMLContent1,
                        Subject = emailSubject
                    };
                    await _iEmailService.SendEmailAsync(EmailRequest);
                }

                if (commData.IsbEmail1Send == true && other)
                {
                    var EmailRequest = new EmailRequest()
                    {
                        To = commData.ToEmail1,
                        IsHtml = true,
                        Body = commData.HTMLContent1,
                        Subject = emailSubject
                    };
                    await _iEmailService.SendEmailAsync(EmailRequest);
                }
                if (commData.IsbEmail2Send == true && other)
                {
                    var EmailRequest = new EmailRequest()
                    {
                        To = commData.ToEmail2,
                        IsHtml = true,
                        Body = commData.HTMLContent2,
                        Subject = emailSubject
                    };
                    await _iEmailService.SendEmailAsync(EmailRequest);
                }
                if (commData.IsbEmail3Send == true && other)
                {
                    var EmailRequest = new EmailRequest()
                    {
                        To = commData.ToEmail3,
                        IsHtml = true,
                        Body = commData.HTMLContent3,
                        Subject = emailSubject
                    };
                    await _iEmailService.SendEmailAsync(EmailRequest);
                }
            }
        }

        

        private async Task sendBusinessApprovalNotification(FilterSST2ApproveRejectRdsBusinessProposal data, int actionType = 1)
        {
            NotificationDataResponse commData = _iRDSOnboardingRepository.sendBusinessProposalApprovalNotification(data);
            if (commData != null)
            {
                string? emailSubject = string.Empty;
                emailSubject = actionType == 0 ? "RDS Business Proposal Submission Notification" : "RDS Business Proposal Approval Notification";
                if (commData.IsbEmail1Send == true)
                {
                    var EmailRequest = new EmailRequest()
                    {
                        To = commData.ToEmail1,
                        IsHtml = true,
                        Body = commData.HTMLContent1,
                        Subject = emailSubject
                    };
                    await _iEmailService.SendEmailAsync(EmailRequest);
                }
                if (commData.IsbEmail2Send == true)
                {
                    var EmailRequest = new EmailRequest()
                    {
                        To = commData.ToEmail2,
                        IsHtml = true,
                        Body = commData.HTMLContent2,
                        Subject = emailSubject
                    };
                    await _iEmailService.SendEmailAsync(EmailRequest);
                }
                if (commData.IsbEmail3Send == true)
                {
                    var EmailRequest = new EmailRequest()
                    {
                        To = commData.ToEmail3,
                        IsHtml = true,
                        Body = commData.HTMLContent3,
                        Subject = emailSubject
                    };
                    await _iEmailService.SendEmailAsync(EmailRequest);
                }
            }
        }

        public List<DraftListResponseModel> GetDraftList(string? userId)
        {
            return _iRDSOnboardingRepository.GetDraftList(userId);
        }


        public ResponseEntityModel DeleteDraft(int rdsSuperProfileId)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                bool isDeleted = _iRDSOnboardingRepository.DeleteDraft(rdsSuperProfileId);
                result.IsValid = isDeleted;
                result.SuccessMsg = isDeleted ? "Draft deleted successfully." : "Draft not found.";
            }
            catch (Exception ex)
            {
                result.IsValid = false;
                result.ErrorMsg = ex.Message;
            }
            return result;
        }


        public List<SuperSubDetailsDto> GetSuperSubAllData(string? soId, string? rdsId, string? chType)
        {
            return _iRDSOnboardingRepository.GetSuperSubAllData(soId, rdsId, chType);
        }

        public List<SubRouteDetailsDto> GetSuperSubAllDataRoute(int rdsId, int subId, string? soId)
        {
            return _iRDSOnboardingRepository.GetSuperSubAllDataRoute(rdsId, subId, soId);
        }

        public string? SaveSubSuperProfile(SaveSubSuperProfileRequest request, string? soId, string? userGroupCode, string? panFile, string? fssaiFile, string? bankFile, string? gstFile, string? ChangeMode = "Save")
        {
            return _iRDSOnboardingRepository.SaveSubSuperProfile(request, soId, userGroupCode, panFile, fssaiFile, bankFile, gstFile, ChangeMode);
        }
        public string UpdateSubSuperProfile(SaveSubSuperProfileRequest request, string? loggedInUserId, string? userGroupCode, string? panFile, string? fssaiFile, string? bankFile, string? gstFile)
        {
            return _iRDSOnboardingRepository.UpdateSubSuperProfile(request, loggedInUserId, userGroupCode, panFile, fssaiFile, bankFile, gstFile);
        }

        public List<SubStockistListResponseModel> GetSubStockistList(string userType, string userCode)
        {
            return _iRDSOnboardingRepository.GetSubStockistList(userType, userCode);
        }

        public List<SubStockistSysMasterDto> GetSuperDetails(int rds_id, string? soId)
        {
            return _iRDSOnboardingRepository.GetSuperDetails(rds_id, soId);
        }
        public CreateFormDataResponse GetCreateFormData(string? soId, string? zoneState)
        {
            return _iRDSOnboardingRepository.GetCreateFormData(soId, zoneState);
        }
        public string? CheckDuplicatePinCode(string? pinCode)
        {
            return _iRDSOnboardingRepository.CheckDuplicatePinCode(pinCode);
        }

        public ResponseEntityModel ApproveRejectSubStockist(ApproveRejectSubStockistRequest request)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                string? spResult = _iRDSOnboardingRepository.ApproveRejectSubStockist(
                    request.subProfileId,
                    request._approved,
                    request._remarks,
                    request.userType,
                    request.USP_USER_ID,
                    request.USP_USER_IDN
                );

                if (spResult == "Success")
                {
                    result.IsValid = true;
                    result.LastCallData = "Success";
                }
                else
                {
                    result.IsValid = false;
                    result.ErrorMsg = spResult;
                }
            }
            catch (Exception ex)
            {
                result.IsValid = false;
                result.ErrorMsg = ex.Message;
            }
            return result;
        }


        //Saikat Mondal start
        public Task<IEnumerable<dynamic>> GetRdsListBySoId(int soID)
        {
            //var RdsSuperProfileResponseModelList = _iRDSOnboardingRepository.getAllRDSSuperProfileList(data);
            return _iRDSOnboardingRepository.GetRdsListBySoId(soID);
        }

        public Task<SaveDSResponse> taggedRDSTrasnferReplacement(
            int profile_rds_id, int tagged_RDS_ID)
        {
            //var RdsSuperProfileResponseModelList = _iRDSOnboardingRepository.getAllRDSSuperProfileList(data);
            return _iRDSOnboardingRepository.taggedRDSTrasnferReplacement(profile_rds_id, tagged_RDS_ID);
        }
        //Saikat Mondal end

        //New
        public string GenerateInfraRoiExcel(InfraRoiGenerateRequestModel request)
        {
            try
            {
                DataTable dt = _iRDSOnboardingRepository.GetInfraRoiData(
                    request.Month_No ?? "",
                    request.Year_No ?? "",
                    request.USERTYPE ?? "",
                    request.USER_CODE ?? "");

                string userType = (request.USERTYPE ?? "").Trim().ToUpper();   // replaces Session["USP_GROUP_CODE"]
                var inv = CultureInfo.InvariantCulture;
                int colCount = dt.Columns.Count;

                // Columns that must always show 2 decimals
                var twoDecimalColumns = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        {
            "APPROVED_SUBSIDY_VAN_OTHER"
        };

                using (var package = new ExcelPackage())
                {
                    var ws = package.Workbook.Worksheets.Add("Data");
                    package.Workbook.Protection.LockStructure = true;
                    package.Workbook.Protection.SetPassword("infra123");
                    ws.View.FreezePanes(2, 6);

                    // ---------- Header ----------
                    for (int c = 0; c < colCount; c++)
                        ws.Cells[1, c + 1].Value = dt.Columns[c].ColumnName;

                    if (colCount > 0)
                    {
                        using (var range = ws.Cells[1, 1, 1, colCount])
                        {
                            range.Style.WrapText = true;
                            range.Style.Font.Bold = true;
                            range.Style.Fill.PatternType = ExcelFillStyle.Solid;
                            range.Style.Fill.BackgroundColor.SetColor(Color.LightSteelBlue);
                            range.Style.HorizontalAlignment = ExcelHorizontalAlignment.Center;
                        }
                    }

                    // ---------- Data rows ----------
                    int rowIndex = 2;
                    foreach (DataRow row in dt.Rows)
                    {
                        for (int i = 0; i < colCount; i++)
                        {
                            var cell = ws.Cells[rowIndex, i + 1];
                            object value = row[i];
                            string colName = dt.Columns[i].ColumnName;

                            // Always 0.00 (NULL -> 0.00)
                            if (twoDecimalColumns.Contains(colName))
                            {
                                cell.Value = (double)ToDecimal(value);
                                cell.Style.Numberformat.Format = "0.00";
                                continue;
                            }

                            if (value == null || value == DBNull.Value)
                            {
                                cell.Value = "";
                                continue;
                            }

                            if (value is DateTime dtVal)
                            {
                                cell.Value = dtVal.ToString("M/d/yyyy h:mm:ss tt", inv);   // 4/23/2021 12:00:00 AM
                            }
                            else if (value is int)
                            {
                                cell.Value = value.ToString();          // same as old code
                            }
                            else if (value is decimal dec)
                            {
                                cell.Value = (double)dec;
                                cell.Style.Numberformat.Format = "0.00";
                            }
                            else
                            {
                                cell.Value = Convert.ToString(value, inv)?.Trim();
                            }
                        }

                        // AE (31) – ASM proposed amount
                        if (colCount >= 31)
                            ws.Cells[rowIndex, 31].Style.Numberformat.Format = "0.00";

                        // AF (32) – final approved amount formula
                        if (colCount >= 32)
                        {
                            ws.Cells[rowIndex, 32].Formula = string.Format(
                                "IF(AD{0}=0,MIN(AB{0},AE{0})-MIN(AB{0},AE{0})*AC{0}%,IF(AE{0}<=AD{0},AE{0},AD{0}))", rowIndex);
                            ws.Cells[rowIndex, 32].Style.Numberformat.Format = "0.00";
                        }

                        rowIndex++;
                    }

                    int lastRow = Math.Max(rowIndex - 1, 1);
                    bool hasData = lastRow >= 2;

                    // Red highlight on AF when AD = 0 and AE > 0
                    if (hasData && colCount >= 32)
                    {
                        var cond = ws.ConditionalFormatting.AddExpression(ws.Cells[2, 32, lastRow, 32]);
                        cond.Formula = "AND(AD2=0,AE2>0)";
                        cond.Style.Fill.PatternType = ExcelFillStyle.Solid;
                        cond.Style.Fill.BackgroundColor.Color = Color.Red;
                        cond.Style.Font.Color.Color = Color.White;
                    }

                    // Borders
                    if (colCount > 0)
                    {
                        using (var range = ws.Cells[1, 1, lastRow, colCount])
                        {
                            range.Style.Border.Top.Style = ExcelBorderStyle.Thin;
                            range.Style.Border.Left.Style = ExcelBorderStyle.Thin;
                            range.Style.Border.Right.Style = ExcelBorderStyle.Thin;
                            range.Style.Border.Bottom.Style = ExcelBorderStyle.Thin;
                        }
                    }

                    // ---------- Locking (same result as old code) ----------
                    ws.Cells.Style.Locked = false;
                    ws.Cells[1, 1, lastRow, Math.Min(30, Math.Max(colCount, 1))].Style.Locked = true;   // A..AD

                    bool isSysAdmin = userType == "SYSADMIN";
                    bool isRSM = userType == "RSM";
                    bool lockBmCols = userType == "ASM" || userType == "RSM" || isSysAdmin;

                    // AE (31) ASM proposed – editable except RSM
                    SetColumn(ws, colCount, 31, lastRow, locked: isRSM, fill: Color.LightYellow);
                    if (hasData && colCount >= 31)
                        AddDecimalValidation(ws, "AE2:AE" + lastRow);

                    // AF (32) final approved – editable only for SYSADMIN
                    SetColumn(ws, colCount, 32, lastRow, locked: !isSysAdmin, fill: Color.LightBlue);
                    if (hasData && isSysAdmin && colCount >= 32)
                        AddDecimalValidation(ws, "AF2:AF" + lastRow);

                    // AG (33)
                    SetColumn(ws, colCount, 33, lastRow, locked: true, fill: Color.LightGray);

                    // AH (34) BM status / AI (35) BM remarks – BM can edit, others locked
                    if (lockBmCols)
                    {
                        SetColumn(ws, colCount, 34, lastRow, locked: true, fill: Color.LightYellow);
                        SetColumn(ws, colCount, 35, lastRow, locked: true, fill: Color.LightGray);
                    }

                    // AJ (36) HOS remarks – editable only for SYSADMIN
                    SetColumn(ws, colCount, 36, lastRow, locked: !isSysAdmin, fill: Color.LightCoral);

                    // AH dropdown: Y / N / Not Attended
                    var listVal = ws.DataValidations.AddListValidation("AH2:AH10000");
                    listVal.Formula.Values.Add("Y");
                    listVal.Formula.Values.Add("N");
                    listVal.Formula.Values.Add("Not Attended");
                    listVal.ShowErrorMessage = true;
                    listVal.ErrorStyle = ExcelDataValidationWarningStyle.stop;
                    listVal.ErrorTitle = "Invalid Choice";
                    listVal.Error = "Please select Y, N, or Not Attended only.";
                    listVal.ShowInputMessage = true;
                    listVal.PromptTitle = "Select Status";
                    listVal.Prompt = "Choose Y, N, or Not Attended.";

                    // Default blank AH -> "Not Attended"
                    if (colCount >= 34)
                    {
                        for (int r = 2; r <= lastRow; r++)
                        {
                            if (string.IsNullOrWhiteSpace(ws.Cells[r, 34].GetValue<string>()))
                                ws.Cells[r, 34].Value = "Not Attended";
                        }
                    }

                    // AI remarks allowed only when AH = Y/N
                    if (hasData && colCount >= 35)
                    {
                        //var remarkVal = ws.DataValidations.AddCustomValidation("AI2:AI" + lastRow);
                        //remarkVal.Formula.ExcelFormula = "OR(AH2=\"Y\",AH2=\"N\")";
                        //remarkVal.ShowErrorMessage = true;
                        //remarkVal.ErrorStyle = ExcelDataValidationWarningStyle.stop;
                        //remarkVal.ErrorTitle = "Input Not Allowed";
                        //remarkVal.Error = "Remarks (AI) allowed only when AH = 'Y' or 'N'.";
                        var remarkVal = ws.DataValidations.AddCustomValidation("AI2:AI" + lastRow);
                        remarkVal.Operator = ExcelDataValidationOperator.equal;   // fix for EPPlus 4.5.3.3
                        remarkVal.Formula.ExcelFormula = "OR(AH2=\"Y\",AH2=\"N\")";
                        remarkVal.ShowErrorMessage = true;
                        remarkVal.ErrorStyle = ExcelDataValidationWarningStyle.stop;
                        remarkVal.ErrorTitle = "Input Not Allowed";
                        remarkVal.Error = "Remarks (AI) allowed only when AH = 'Y' or 'N'.";


                        var cfEditable = ws.ConditionalFormatting.AddExpression(ws.Cells[2, 35, lastRow, 35]);
                        cfEditable.Formula = "OR($AH2=\"Y\",$AH2=\"N\")";
                        cfEditable.Style.Fill.PatternType = ExcelFillStyle.Solid;
                        cfEditable.Style.Fill.BackgroundColor.Color = Color.LightYellow;

                        var cfGray = ws.ConditionalFormatting.AddExpression(ws.Cells[2, 35, lastRow, 35]);
                        cfGray.Formula = "$AH2=\"Not Attended\"";
                        cfGray.Style.Fill.PatternType = ExcelFillStyle.Solid;
                        cfGray.Style.Fill.BackgroundColor.Color = Color.LightGray;
                    }

                    // Header cells always locked
                    foreach (int c in new[] { 31, 34, 35, 36 })
                        if (colCount >= c) ws.Cells[1, c].Style.Locked = true;

                    // ---------- Sheet protection ----------
                    ws.Protection.IsProtected = true;
                    ws.Protection.SetPassword("infra123");
                    ws.Protection.AllowSelectLockedCells = true;
                    ws.Protection.AllowSelectUnlockedCells = true;
                    ws.Protection.AllowInsertColumns = false;
                    ws.Protection.AllowDeleteColumns = false;
                    ws.Protection.AllowInsertRows = false;
                    ws.Protection.AllowDeleteRows = false;
                    ws.Protection.AllowFormatCells = false;
                    ws.Protection.AllowFormatColumns = false;
                    ws.Protection.AllowFormatRows = false;
                    ws.Protection.AllowSort = false;
                    ws.Protection.AllowPivotTables = false;
                    ws.Protection.AllowAutoFilter = true;
                    if (colCount > 0)
                        ws.Cells[1, 1, 1, colCount].AutoFilter = true;

                    // ---------- Column widths ----------
                    try { ws.Cells.AutoFitColumns(); } catch { /* needs GDI; ignore if unavailable */ }

                    int[] widths = { 7, 7, 15, 10, 30, 10, 10, 10, 10, 7, 7, 7, 7, 7, 7, 23, 7 };
                    for (int j = 0; j < widths.Length; j++) ws.Column(j + 1).Width = widths[j];
                    for (int j = 18; j <= 33; j++) ws.Column(j).Width = 11;
                    ws.Column(34).Width = 14;
                    ws.Column(35).Width = 50;
                    ws.Column(36).Width = 50;

                    // ---------- Hidden check sheet ----------
                    var ws2 = package.Workbook.Worksheets.Add("HiddenSheet");

                    int totalRows = dt.Rows.Count;

                    int distinctRdsCount = dt.Columns.Contains("RDS_ID")
                        ? dt.AsEnumerable().Select(r => ToNullableInt(r["RDS_ID"]) ?? 0)
                                           .Where(x => x > 0).Distinct().Count()
                        : 0;

                    string distinctMonNo = dt.Columns.Contains("MON_NO")
                        ? string.Join(",", dt.AsEnumerable().Select(r => ToNullableInt(r["MON_NO"]))
                                             .Where(x => x.HasValue).Select(x => x.Value)
                                             .Distinct().OrderBy(x => x))
                        : "";

                    decimal totalClaimable = dt.Columns.Contains("CLAIMABLE_AMOUNT")
                        ? dt.AsEnumerable().Sum(r => ToDecimal(r["CLAIMABLE_AMOUNT"])) : 0m;

                    decimal totalRdsSubsidyApproved = dt.Columns.Contains("RDSSUBSIDYAPPROVED")
                        ? dt.AsEnumerable().Sum(r => ToDecimal(r["RDSSUBSIDYAPPROVED"])) : 0m;

                    ws2.Cells[1, 1].Value = totalRows + "~" + distinctMonNo + "~" + distinctRdsCount + "~" +
                                            totalClaimable.ToString("0.00", inv) + "~" +
                                            totalRdsSubsidyApproved.ToString("0.00", inv);

                    ws2.Protection.IsProtected = true;
                    ws2.Protection.SetPassword("9999");
                    ws2.Protection.AllowInsertColumns = false;
                    ws2.Protection.AllowDeleteColumns = false;
                    ws2.Protection.AllowInsertRows = false;
                    ws2.Protection.AllowDeleteRows = false;
                    ws2.Protection.AllowFormatCells = false;
                    ws2.Protection.AllowSort = false;
                    ws2.Hidden = eWorkSheetHidden.Hidden;

                    // Calculate formulas so AF shows values
                    try { package.Workbook.Calculate(); } catch { /* Excel will calculate on open */ }

                    return Convert.ToBase64String(package.GetAsByteArray());
                }
            }
            catch (Exception ex)
            {
                throw new Exception("Excel generate error: " + ex.Message, ex);
            }
        }

        //Saikat start
        public async Task<IEnumerable<dynamic>> GetProcPageConfigInfraSubsidy(string PAGE_CODE)
        {
           return await _iRDSOnboardingRepository.GetProcPageConfigInfraSubsidy(PAGE_CODE);
        }
        //Saikat end


        // ---------- Helpers ----------
        private static void SetColumn(ExcelWorksheet ws, int colCount, int col, int lastRow, bool locked, Color fill)
        {
            if (colCount < col) return;
            var range = ws.Cells[1, col, lastRow, col];
            range.Style.Locked = locked;
            range.Style.Fill.PatternType = ExcelFillStyle.Solid;
            range.Style.Fill.BackgroundColor.SetColor(fill);
        }

        private static void AddDecimalValidation(ExcelWorksheet ws, string address)
        {
            var v = ws.DataValidations.AddDecimalValidation(address);
            v.ShowErrorMessage = true;
            v.ErrorStyle = ExcelDataValidationWarningStyle.stop;
            v.ErrorTitle = "Invalid Input";
            v.Error = "Please enter a numeric value only.";
            v.Formula.Value = -999999999;
            v.Formula2.Value = 999999999;
        }
        private static decimal ToDecimal(object val)
        {
            if (val == null || val == DBNull.Value) return 0m;
            if (val is decimal d) return d;
            return decimal.TryParse(Convert.ToString(val, CultureInfo.InvariantCulture),
                NumberStyles.Any, CultureInfo.InvariantCulture, out decimal r) ? r : 0m;
        }

        private static int? ToNullableInt(object val)
        {
            if (val == null || val == DBNull.Value) return null;
            return int.TryParse(Convert.ToString(val, CultureInfo.InvariantCulture), out int n) ? n : (int?)null;
        }
        //Olde
        //public string GenerateInfraRoiExcel(InfraRoiGenerateRequestModel request)
        //{
        //    try
        //    {
        //        DataTable DataTbl1 = _iRDSOnboardingRepository.GetInfraRoiData(
        //            request.Month_No ?? "",
        //            request.Year_No ?? "",
        //            request.USERTYPE ?? "",
        //            request.USER_CODE ?? "");

        //        StringBuilder sb = new StringBuilder();

        //        var headers = DataTbl1.Columns.Cast<DataColumn>()
        //                              .Select(c => EscapeCsvField(c.ColumnName));
        //        sb.AppendLine(string.Join(",", headers));

        //        foreach (DataRow row in DataTbl1.Rows)
        //        {
        //            var fields = row.ItemArray
        //                            .Select(f => EscapeCsvField(f?.ToString() ?? ""));
        //            sb.AppendLine(string.Join(",", fields));
        //        }

        //        byte[] fileBytes = System.Text.Encoding.UTF8.GetBytes(sb.ToString());
        //        return Convert.ToBase64String(fileBytes);
        //    }
        //    catch (Exception ex)
        //    {
        //        throw new Exception("CSV generate error: " + ex.Message);
        //    }
        //}

        private string EscapeCsvField(string field)
        {
            if (string.IsNullOrEmpty(field)) return "";
            if (field.Contains(",") || field.Contains("\"") ||
                field.Contains("\n") || field.Contains("\r"))
            {
                return "\"" + field.Replace("\"", "\"\"") + "\"";
            }
            return field;
        }

        private string NormalizeMonth(string val)
        {
            val = (val ?? "").Trim();
            if (string.IsNullOrEmpty(val)) return val;

            if (decimal.TryParse(val, System.Globalization.NumberStyles.Any, System.Globalization.CultureInfo.InvariantCulture, out decimal d))
                return d.ToString("0");
            var dtf = System.Globalization.CultureInfo.InvariantCulture.DateTimeFormat;
            for (int m = 1; m <= 12; m++)
            {
                if (string.Equals(dtf.GetMonthName(m), val, StringComparison.OrdinalIgnoreCase) ||
                    string.Equals(dtf.GetAbbreviatedMonthName(m), val, StringComparison.OrdinalIgnoreCase))
                    return m.ToString();
            }
            return val;
        }


        public ResponseEntityModel UploadInfraRoiData(byte[] fileBytes, string fileName, string monthNo, string yearNo, string userCode, string userType)
        {
            var result = new ResponseEntityModel();

            try
            {
                if (fileBytes == null || fileBytes.Length == 0)
                {
                    result.IsValid = false;
                    result.ErrorMsg = "Empty file.";
                    return result;
                }

                if (userType != "BM" && userType != "ASM" && userType != "SYSADMIN")
                {
                    result.IsValid = false;
                    result.ErrorMsg = "Upload not allowed for " + userType;
                    return result;
                }

                DataTable dt = new DataTable();
                dt.Columns.Add("MON_NO", typeof(int));
                dt.Columns.Add("YEAR_NO", typeof(int));
                dt.Columns.Add("RDS_ID", typeof(int));
                dt.Columns.Add("DS_ID", typeof(int));
                dt.Columns.Add("ASM_PROPOSED_AMT", typeof(decimal));
                dt.Columns.Add("FINAL_APPROVED_AMT", typeof(decimal));
                dt.Columns.Add("BM_APPROVED_NOT", typeof(string));
                dt.Columns.Add("BM_REMARKS", typeof(string));
                dt.Columns.Add("HOS_REMARKS", typeof(string));

                string[][] synonyms = {
            new[] { "MON_NO", "MONTH", "MONTH_NAME" },
            new[] { "YEAR_NO", "YEAR" },
            new[] { "RDS_ID" },
            new[] { "DS_ID" },
            new[] { "ASM_PROPOSED_AMT" },
            new[] { "FINAL_APPROVED_AMT", "FINAL APPROVAL AMT" },
            new[] { "BM_APPROVED_NOT", "BM APPROVAL STATUS", "BM_APPROVAL_STATUS" },
            new[] { "BM_REMARKS" },
            new[] { "HOS_REMARKS" }
        };

                int[] fallbackIdx = { 0, 1, 7, 18, 33, 36, 34, 35, 37 };

                using (var reader = new StreamReader(new MemoryStream(fileBytes), System.Text.Encoding.UTF8))
                {
                    string headerLine = (reader.ReadLine() ?? "").TrimStart('\uFEFF');
                    if (string.IsNullOrWhiteSpace(headerLine)) throw new Exception("File is empty.");

                    string[] csvHeaders = ParseCsvLine(headerLine);
                    int[] colIndices = new int[9];

                    for (int i = 0; i < 9; i++)
                    {
                        colIndices[i] = -1;
                        foreach (var name in synonyms[i])
                        {
                            colIndices[i] = Array.FindIndex(csvHeaders, h => h.Trim().Trim('"').TrimStart('\uFEFF').Equals(name, StringComparison.OrdinalIgnoreCase));
                            if (colIndices[i] >= 0) break;
                        }
                        if (colIndices[i] < 0 && fallbackIdx[i] < csvHeaders.Length)
                        {
                            colIndices[i] = fallbackIdx[i];
                        }
                    }

                    int rowNum = 1;
                    while (!reader.EndOfStream)
                    {
                        string line = reader.ReadLine() ?? "";
                        if (string.IsNullOrWhiteSpace(line)) continue;
                        rowNum++;

                        string[] values = ParseCsvLine(line);

                        bool allEmpty = true;
                        foreach (var v in values)
                        {
                            if (!string.IsNullOrWhiteSpace(v)) { allEmpty = false; break; }
                        }
                        if (allEmpty) continue;

                        string rMonth = NormalizeMonth(GetVal(values, colIndices[0]));
                        string rRdsId = GetVal(values, colIndices[2]);

                        if (string.IsNullOrWhiteSpace(rMonth) && string.IsNullOrWhiteSpace(rRdsId)) continue;

                        if (rMonth != monthNo)
                        {
                            result.IsValid = false;
                            result.ErrorMsg = $"Month mismatch. Expected: '{monthNo}', Found: '{rMonth}'. RDS- {rRdsId}, Row- {rowNum - 1}";
                            return result;
                        }

                        string rBmApp = GetVal(values, colIndices[6]);
                        string rBmRem = GetVal(values, colIndices[7]);

                        if (userType == "BM")
                        if (userType == "BM")
                        {
                            if (string.IsNullOrWhiteSpace(rBmApp))
                            {
                                result.IsValid = false;
                                result.ErrorMsg = $"BM status missing. RDS- {rRdsId}, Row- {rowNum - 1}";
                                return result;
                            }
                            if (rBmApp != "Not Attended" && string.IsNullOrWhiteSpace(rBmRem))
                            {
                                result.IsValid = false;
                                result.ErrorMsg = $"BM remarks missing. RDS- {rRdsId}, Row- {rowNum - 1}";
                                return result;
                            }
                        }

                        DataRow dr = dt.NewRow();
                        for (int i = 0; i < 9; i++)
                        {
                            string val = GetVal(values, colIndices[i]);
                            if (i == 0) val = NormalizeMonth(val);

                            if (string.IsNullOrWhiteSpace(val))
                            {
                                dr[i] = DBNull.Value;
                            }
                            else if (i <= 3)
                            {
                                dr[i] = int.TryParse(val.Replace(",", ""), out int iv) ? (object)iv : DBNull.Value;
                            }
                            else if (i <= 5)
                            {
                                dr[i] = decimal.TryParse(val.Replace(",", ""), System.Globalization.NumberStyles.Any,
                                        System.Globalization.CultureInfo.InvariantCulture, out decimal dv) ? (object)dv : DBNull.Value;
                            }
                            else
                            {
                                dr[i] = val;
                            }
                        }

                        dt.Rows.Add(dr);
                    }
                }

                if (dt.Rows.Count == 0)
                {
                    result.IsValid = false;
                    result.ErrorMsg = "No valid data rows found to upload.";
                    return result;
                }

                string dbResult = _iRDSOnboardingRepository.SaveInfraRoiData(dt, userType, userCode);

                if (dbResult.Contains("sucess", StringComparison.OrdinalIgnoreCase) ||
                    dbResult.Contains("success", StringComparison.OrdinalIgnoreCase))
                {
                    result.IsValid = true;
                    result.SuccessMsg = "Excel file uploaded and processed successfully!";
                }
                else
                {
                    result.IsValid = false;
                    result.ErrorMsg = "Error: " + dbResult;
                }
            }
            catch (Exception ex)
            {
                result.IsValid = false;
                result.ErrorMsg = "Server Error: " + ex.Message;
            }

            return result;
        }
        //Saikat start

        private static readonly (int Col, string Name)[] ColumnMap =
   {
        (1,  "MON_NO"),
        (2,  "YEAR_NO"),
        (4,  "RDS_ID"),
        (15, "DS_ID"),
        (25, "RDSSUBSIDYAPPROVED"),
        (30, "CLAIMABLE_AMOUNT"),
        (31, "ASM_PROPOSED_AMT"),
        (32, "FINAL_APPROVED_AMT"),
        (34, "BM_APPROVED_NOT"),
        (35, "BM_REMARKS"),
        (36, "HOS_REMARKS")
    };

        private const int ColMonth = 1;
        private const int ColRdsId = 4;
        private const int ColBmApproved = 34;
        private const int ColBmRemarks = 35;

        public async Task<ParseResult> ParseAndValidateAsync(IFormFile file, string monthNo, string groupCode)
        {
            try
            {
                // ---- 1. File type checks (extension + XLSX/ZIP signature "PK") ----
                if (!string.Equals(Path.GetExtension(file.FileName), ".xlsx", StringComparison.OrdinalIgnoreCase))
                    return ParseResult.Bad("❌ Please upload an Excel file in .xlsx format. (.xls is not supported.)");

                using var ms = new MemoryStream();
                await file.CopyToAsync(ms);

                byte[] buffer = ms.GetBuffer();
                if (ms.Length < 2 || buffer[0] != 0x50 || buffer[1] != 0x4B)
                    return ParseResult.Bad("❌ Invalid File! Please upload ONLY .xlsx file (not .xls).");

                ms.Position = 0;
                using var package = new ExcelPackage(ms);

                // ---- 2. Hidden sheet checksum ----
                ExcelWorksheet? hiddenSheet = package.Workbook.Worksheets["HiddenSheet"];
                if (hiddenSheet?.Dimension is null)
                    return ParseResult.Bad("❌ Error: Unknown File receiving.. Please upload the actual downloaded excel (#HiddenSheet)..");

                // The old code looped over every cell and kept the last value = the bottom-right cell.
                string hiddenValue = hiddenSheet.Cells[hiddenSheet.Dimension.End.Row, hiddenSheet.Dimension.End.Column].Text;

                // ---- 3. Data sheet ----
                ExcelWorksheet? ws = package.Workbook.Worksheets.FirstOrDefault();
                if (ws?.Dimension is null)
                    return ParseResult.Bad("❌ No worksheet found in Excel.");

                foreach (var (col, name) in ColumnMap)
                {
                    string header = ws.Cells[1, col].Text.Trim();
                    if (!string.Equals(header, name, StringComparison.Ordinal))
                        return ParseResult.Bad($"❌ Column {ExcelCellAddress.GetColumnLetter(col)} header should be '{name}' but found '{header}'.");
                }

                var dt = new DataTable();
                foreach (var (_, name) in ColumnMap)
                    dt.Columns.Add(name, typeof(string));

                bool isBm = groupCode == "BM";
                int lastRow = ws.Dimension.End.Row;

                for (int r = 2; r <= lastRow; r++) // row 1 = header
                {
                    string[] values = ColumnMap.Select(m => CellText(ws, r, m.Col)).ToArray();

                    if (values.All(string.IsNullOrWhiteSpace))
                        continue; // skip blank rows

                    string rdsId = CellText(ws, r, ColRdsId);
                    int displayRow = r - 1;

                    if (CellText(ws, r, ColMonth) != monthNo)
                        return ParseResult.Bad($"❌ Month No mismatched with Excel. RDS- {rdsId}, Row No. -{displayRow}");

                    if (isBm)
                    {
                        if (CellText(ws, r, ColBmApproved) == "Not Attended")
                            return ParseResult.Bad($"❌ Error from User Upload.\n BM_APPROVED_NOT(AH) column value not found. RDS- {rdsId}, Row No. -{displayRow}");

                        if (string.IsNullOrWhiteSpace(CellText(ws, r, ColBmRemarks)))
                            return ParseResult.Bad($"❌ Error from User Upload.\n BM_REMARKS(AI) column value not found. RDS- {rdsId}, Row No. -{displayRow}");
                    }

                    DataRow dr = dt.NewRow();
                    for (int i = 0; i < values.Length; i++)
                        dr[i] = string.IsNullOrEmpty(values[i]) ? DBNull.Value : values[i];
                    dt.Rows.Add(dr);
                }

                // ---- 4. Compare with hidden sheet: rows~months~distinctRds~claimable~subsidy ----
                var rows = dt.AsEnumerable().ToList();

                string months = string.Join(",", rows
                    .Select(x => int.TryParse(x.Field<string>("MON_NO"), out int m) ? m : (int?)null)
                    .Where(m => m.HasValue)
                    .Select(m => m!.Value)
                    .Distinct()
                    .OrderBy(m => m));

                int distinctRds = rows
                    .Select(x => x.Field<string>("RDS_ID"))
                    .Where(x => !string.IsNullOrWhiteSpace(x))
                    .Distinct()
                    .Count();

                decimal totalClaimable = rows.Sum(x => ToDecimal(x.Field<string>("CLAIMABLE_AMOUNT")));
                decimal totalSubsidy = rows.Sum(x => ToDecimal(x.Field<string>("RDSSUBSIDYAPPROVED")));

                string computed = string.Join("~",
                    rows.Count,
                    months,
                    distinctRds,
                    totalClaimable.ToString("0.00", CultureInfo.InvariantCulture),
                    totalSubsidy.ToString("0.00", CultureInfo.InvariantCulture));

                if (hiddenValue != computed)
                    return ParseResult.Bad("Error: Unknown File receiving.. Please upload the actual downloaded excel..");

                dt.Columns.Remove("CLAIMABLE_AMOUNT");
                dt.Columns.Remove("RDSSUBSIDYAPPROVED");

                return ParseResult.Ok(dt);
            }
            catch (OperationCanceledException)
            {
                throw;
            }
            catch (Exception ex)
            {
                //_logger.LogError(ex, "Infra ROI Excel parsing failed. Group {GroupCode}", groupCode);
                return ParseResult.Error("❌ Error: " + ex.Message);
            }
        }

        //Saikat end


        private string GetVal(string[] values, int idx)
        {
            return (idx >= 0 && idx < values.Length) ? (values[idx] ?? "").Trim() : "";
        }

        private string[] ParseCsvLine(string line)
        {
            List<string> result = new List<string>();
            StringBuilder current = new StringBuilder();
            bool inQuotes = false;
            for (int i = 0; i < line.Length; i++)
            {
                char c = line[i];
                if (c == '"')
                {
                    if (inQuotes && i + 1 < line.Length && line[i + 1] == '"')
                    {
                        current.Append('"');
                        i++;
                    }
                    else
                    {
                        inQuotes = !inQuotes;
                    }
                }
                else if (c == ',' && !inQuotes)
                {
                    result.Add(current.ToString());
                    current.Clear();
                }
                else
                {
                    current.Append(c);
                }
            }
            result.Add(current.ToString());
            return result.ToArray();
        }

        private static string CellText(ExcelWorksheet ws, int row, int col) =>
       Convert.ToString(ws.Cells[row, col].Value, CultureInfo.InvariantCulture)?.Trim() ?? string.Empty;

        private static decimal ToDecimal(string? value) =>
            decimal.TryParse(value, NumberStyles.Number, CultureInfo.InvariantCulture, out decimal d) ? d : 0m;

    }

}
