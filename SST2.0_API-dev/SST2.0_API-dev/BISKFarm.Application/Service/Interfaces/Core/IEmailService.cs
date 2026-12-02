using BISKFarm.Contracts.DTOs.Common;
using BISKFarm.Contracts.DTOs.Request.Common;
using BISKFarm.Contracts.DTOs.Request.DSOnboarding;
using BISKFarm.Contracts.DTOs.Request.ISR_SIOnboarding;
using BISKFarm.Contracts.DTOs.Request.RdsOrderSave;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Application.Service.Interfaces.Core
{
    public interface IEmailService
    {
        Task SendEmailAsync(EmailRequest request);
        Task<string> SendMailNotificationAsync(RdsNotificationRequest request);
        Task<string> SendMailNotificationAsyncDsApproveReject(ApproveRejectResult request);
        Task<string> IsrOnboardingFinalSubmit(IsrSiOnboardingSubmitResult request);
        Task<string> IsrSiMdmApprovalMail(IsrSiOnboardingSubmitResult request);
        Task<string> IsrSiRouteRequestMail(IsrSiRouteRequestMailModel request);
        Task<string> IsrSiRouteRequestActionMail(RouteRequestActionResult request);
        Task<string> RdsOrderSubmitMail(RdsOrderSaveRequest request, RdsOrderSubmitResult result);
        Task<string> RdsOrderSubmitMail(RdsOrderSaveRequest request, RdsOrderSubmitResult result, bool isResend = false);
    }

}