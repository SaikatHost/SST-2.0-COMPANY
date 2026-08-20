using BISKFarm.Application.Service.Interfaces.Core;

using Microsoft.Extensions.Options;

using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Mail;
using System.Net;
using System.Text;
using System.Threading.Tasks;
using Azure.Core;
using BISKFarm.Contracts.DTOs.Common;
using BISKFarm.Domain.Interfaces.Repositories;
using BISKFarm.Domain.Entities;
using System.Net.Security;
using System.Security.Cryptography.X509Certificates;

namespace BISKFarm.Infrastructure.Service
{
    internal class SmtpEmailService : IEmailService
    {
        private readonly SmtpSettings _smtpSettings;
        private readonly ICommonRepository _commonRepository;

        public SmtpEmailService(IOptions<SmtpSettings> smtpSettings, ICommonRepository commonRepository)
        {
            _smtpSettings = smtpSettings.Value;
            _commonRepository = commonRepository;
        }
        static void Disable_CertificateValidation()
        {
            ServicePointManager.ServerCertificateValidationCallback =

                delegate (
                    object s,
                    X509Certificate certificate,
                    X509Chain chain,
                    SslPolicyErrors sslPolicyErrors
                )
                {
                    return true;
                };

        }
        public async Task SendEmailAsync(EmailRequest request)
        {
            try
            {
                using var message = new MailMessage
                {
                    From = new MailAddress(_smtpSettings.SenderEmail, _smtpSettings.SenderName),
                    Subject = request.Subject,
                    Body = request.Body,
                    IsBodyHtml = request.IsHtml
                };
                message.To.Add(request.To);
                // Add CC recipients (if any)
                if (request.Cc != null)
                {
                    foreach (var cc in request.Cc)
                        message.CC.Add(cc);
                }
                // Add BCC recipients (if any)
                if (request.Bcc != null)
                {
                    foreach (var bcc in request.Bcc)
                        message.Bcc.Add(bcc);
                }
                using var client = new SmtpClient(_smtpSettings.Host, _smtpSettings.Port)
                {
                    UseDefaultCredentials = false,
                    Credentials = new NetworkCredential(_smtpSettings.Username, _smtpSettings.Password),
                    EnableSsl = _smtpSettings.EnableSsl,
                    DeliveryMethod = SmtpDeliveryMethod.Network,
                    Timeout = 100000
                };
                Disable_CertificateValidation();
                await client.SendMailAsync(message);
            }
            catch (Exception ex)
            {
                _commonRepository.addSysLog(new SST2_sysLog()
                {
                    Message = ex.Message,
                    StackTrace = ex.StackTrace
                });
            }
        }
    }
}
