using BISKFarm.Application.Service.Interfaces;
using BISKFarm.Application.Service.Interfaces.Core;
using BISKFarm.Contracts.Constants;
using BISKFarm.Contracts.DTOs.Request;
using BISKFarm.Contracts.DTOs.Request.Common;
using BISKFarm.Contracts.DTOs.Response;
using BISKFarm.Contracts.DTOs.Response.Common;
using BISKFarm.Contracts.Services;
using BISKFarm.Domain.Entities;
using BISKFarm.Domain.Entities.RDSOnboarding;
using BISKFarm.Domain.Interfaces.Repositories;
using BISKFarm.Contracts.DTOs.Common;

using static System.Runtime.InteropServices.JavaScript.JSType;
    

namespace BISKFarm.Application.Service.Implementation
{
    public class RDSOnboardingService : IRDSOnboardingService
    {
        private readonly IRDSOnboardingRepository _iRDSOnboardingRepository;
        private readonly IEmailTeplateRepository _iEmailTemplate;
        private readonly IEmailService _iEmailService;
        public RDSOnboardingService(IRDSOnboardingRepository iRDSOnboardingRepository, IEmailTeplateRepository iEmailTemplate, IEmailService iEmailService)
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

        public SUB_SuperProfileVM GetProfileById(int id, string soId, string userName, string zoneState)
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
                            RDS_ID = item.RDS_ID,
                            ROUTE_ID = item.ROUTE_ID,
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

            if (Data.formStatus == 1 && rdsSuperProfileId > 0)
            {
                Task.Run(async () =>
                {
                    FilterSST2ApproveRejectRdsSuperProfile filterSST2ApproveRejectRdsSuperProfile = new FilterSST2ApproveRejectRdsSuperProfile();
                    filterSST2ApproveRejectRdsSuperProfile.ID = rdsSuperProfileId;
                    filterSST2ApproveRejectRdsSuperProfile.USP_USER_ID = RDS_SuperProfileFormData.soId ?? string.Empty;
                    filterSST2ApproveRejectRdsSuperProfile.USP_USER_IDN = RDS_SuperProfileFormData.soId ?? string.Empty;
                    filterSST2ApproveRejectRdsSuperProfile.APPROVER_LEVEL = 0;
                    filterSST2ApproveRejectRdsSuperProfile.APPROVED = true;
                    filterSST2ApproveRejectRdsSuperProfile.REMARKS = "Submitted";
                    await sendSuperProfileApprovalNotification(filterSST2ApproveRejectRdsSuperProfile, 0);
                });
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
                isFormSubmited = entity.isFormSubmited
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

        public List<DropDownReturnBase> GetAllCensusTown()
        {
            var data = _iRDSOnboardingRepository.GetAllCensusTown();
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
                    break;
                case 2:
                    proposal = ObjectMapper.MapProperties(data.step2_RdsBussinessProposalForm, proposal);
                    break;
                case 3:
                    proposal = ObjectMapper.MapProperties(data.step3_RdsBussinessProposalForm, proposal);
                    break;
                case 4:
                    proposal = ObjectMapper.MapProperties(data.step4_RdsBussinessProposalForm, proposal);
                    break;
                case 5:
                    proposal = ObjectMapper.MapProperties(data.step5_RdsBussinessProposalForm, proposal);
                    break;
                case 6:
                    proposal = ObjectMapper.MapProperties(data.step6_RdsBussinessProposalForm, proposal);
                    break;
                case 7:
                    proposal = ObjectMapper.MapProperties(data.step7_RdsBussinessProposalForm, proposal);
                    proposal.isFormSubmited = 1;
                    break;
                default:
                    break;
            }
            if (data != null && data.rdsBusinessProposalId > 0)
            {
                proposal.rdsBusinessProposalId = data.rdsBusinessProposalId;
                if (data.step1_RdsBussinessProposalForm.Usercode.ToLower() == "SO".ToLower())
                {
                    proposal.UserCode = data.step1_RdsBussinessProposalForm.Usercode;
                    proposal.soId = data.step1_RdsBussinessProposalForm.UserId;
                }
                proposal.rdsBusinessProposalId = data.rdsBusinessProposalId;
            }
            isSaved = _iRDSOnboardingRepository.SaveBusinessProposalData(proposal);
            if (isSaved)
            {
                responseData.SuccessMsg = SysMessage.RecordSavedMessage;
                if (data?.formNo == 7)
                {
                    Task.Run(async () =>
                    {
                        FilterSST2ApproveRejectRdsBusinessProposal filterSST2ApproveRejectRdsBusinessProposal = new FilterSST2ApproveRejectRdsBusinessProposal();
                        filterSST2ApproveRejectRdsBusinessProposal.ID = proposal.rdsBusinessProposalId;
                        filterSST2ApproveRejectRdsBusinessProposal.USP_USER_ID = data.step1_RdsBussinessProposalForm.UserId ?? string.Empty;
                        filterSST2ApproveRejectRdsBusinessProposal.USP_USER_IDN = data.step1_RdsBussinessProposalForm.UserId ?? string.Empty;
                        filterSST2ApproveRejectRdsBusinessProposal.APPROVER_LEVEL = 0;
                        filterSST2ApproveRejectRdsBusinessProposal.APPROVED = false;
                        filterSST2ApproveRejectRdsBusinessProposal.REMARKS = "Submitted";
                        await sendBusinessApprovalNotification(filterSST2ApproveRejectRdsBusinessProposal, 0);
                    });
                }
            }
            responseData.IsValid = isSaved;
            return responseData;
        }

        public RDSBusinessProposalResponse GetBusinessProposalById(int id)
        {
            var entity = _iRDSOnboardingRepository.GetBusinessProposalById(id);
            if (entity == null) return null;
            return ObjectMapper.MapProperties(entity, new RDSBusinessProposalResponse());
        }

        public ResponseEntityModel UpdateApproveRejectRdsBusinessProposal(FilterSST2ApproveRejectRdsBusinessProposal data)
        {
            ResponseEntityModel responseEntityModel = new ResponseEntityModel();
            responseEntityModel.LastCallData = _iRDSOnboardingRepository.UpdateApproveRejectRdsBusinessProposal(data);
            if (responseEntityModel.LastCallData.ToString() == "Success")
            {
                Task.Run(async () =>
                {
                    await sendBusinessApprovalNotification(data);
                });
            }
            return responseEntityModel;
        }

        public ResponseEntityModel UpdateApproveRejectRdsSuperProfile(FilterSST2ApproveRejectRdsSuperProfile data)
        {
            ResponseEntityModel responseEntityModel = new ResponseEntityModel();
            responseEntityModel.LastCallData = _iRDSOnboardingRepository.UpdateApproveRejectRdsSuperProfile(data);
            if (responseEntityModel.LastCallData.ToString() == "Success")
            {
                Task.Run(async () =>
                {
                    await sendSuperProfileApprovalNotification(data);
                });
            }
            return responseEntityModel;
        }

        private async Task sendSuperProfileApprovalNotification(FilterSST2ApproveRejectRdsSuperProfile data, int actionType = 1)
        {
            NotificationDataResponse commData = _iRDSOnboardingRepository.sendSuperProfileApprovalNotification(data);
            if (commData != null)
            {
                string emailSubject = string.Empty;
                emailSubject = actionType == 0 ? "RDS Super Profile Submission Notification" : "RDS Super Profile Approval Notification";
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

        private async Task sendBusinessApprovalNotification(FilterSST2ApproveRejectRdsBusinessProposal data, int actionType = 1)
        {
            NotificationDataResponse commData = _iRDSOnboardingRepository.sendBusinessProposalApprovalNotification(data);
            if (commData != null)
            {
                string emailSubject = string.Empty;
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

        public List<DraftListResponseModel> GetDraftList(string userId)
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


        public List<SuperSubDetailsDto> GetSuperSubAllData(string soId, string rdsId, string chType)
        {
            return _iRDSOnboardingRepository.GetSuperSubAllData(soId, rdsId, chType);
        }

        public List<SubRouteDetailsDto> GetSuperSubAllDataRoute(int rdsId, int subId, string soId)
        {
            return _iRDSOnboardingRepository.GetSuperSubAllDataRoute(rdsId, subId, soId);
        }

        public string SaveSubSuperProfile(SaveSubSuperProfileRequest request, string soId, string userGroupCode, string panFile, string fssaiFile, string bankFile, string gstFile, string ChangeMode = "Save")
        {
            return _iRDSOnboardingRepository.SaveSubSuperProfile(request, soId, userGroupCode, panFile, fssaiFile, bankFile, gstFile, ChangeMode);
        }
        public List<SubStockistListResponseModel> GetSubStockistList(string userType, string userCode)
        {
            return _iRDSOnboardingRepository.GetSubStockistList(userType, userCode);
        }

        public List<SubStockistSysMasterDto> GetSuperDetails(int rds_id, string soId)
        {
            return _iRDSOnboardingRepository.GetSuperDetails(rds_id, soId);
        }
        public CreateFormDataResponse GetCreateFormData(string soId, string zoneState)
        {
            return _iRDSOnboardingRepository.GetCreateFormData(soId, zoneState);
        }
        public string CheckDuplicatePinCode(string pinCode)
        {
            return _iRDSOnboardingRepository.CheckDuplicatePinCode(pinCode);
        }

        public ResponseEntityModel ApproveRejectSubStockist(ApproveRejectSubStockistRequest request)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                string spResult = _iRDSOnboardingRepository.ApproveRejectSubStockist(
                    request.subProfileId,
                    request._approved,
                    request._remarks,
                    request.userType,
                    request.userCode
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

    }
}