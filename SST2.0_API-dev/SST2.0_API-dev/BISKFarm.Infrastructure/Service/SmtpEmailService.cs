using Azure.Core;
using BISKFarm.Application.Service.Interfaces.Core;
using BISKFarm.Contracts.Constants;
using BISKFarm.Contracts.DTOs.Common;
using BISKFarm.Contracts.DTOs.Request.Common;
using BISKFarm.Contracts.DTOs.Request.DSOnboarding;
using BISKFarm.Contracts.DTOs.Request.ISR_SIOnboarding;
using BISKFarm.Contracts.DTOs.Request.RdsOrderSave;
using BISKFarm.Domain.Entities;
using BISKFarm.Domain.Interfaces.Repositories;
using ClosedXML.Excel;
using Dapper;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Options;
using System;
using System.Collections.Generic;
using System.Data;
using System.Drawing;
using System.Globalization;
using System.Linq;
using System.Net;
using System.Net.Mail;
using System.Net.Mime;
using System.Net.Security;
using System.Security.Cryptography.X509Certificates;
using System.Text;
using System.Threading.Tasks;
using static System.Collections.Specialized.BitVector32;
namespace BISKFarm.Infrastructure.Service
{
    internal class SmtpEmailService : IEmailService
    {
        private readonly SmtpSettings _smtpSettings;
        private readonly ICommonRepository _commonRepository;
        private readonly IConfiguration _configuration;

        private readonly string _connectionString;

        private readonly string approvalBaseUrl = "http://localhost:5219/Login/Index";

        public SmtpEmailService(IOptions<SmtpSettings> smtpSettings, ICommonRepository commonRepository, IConfiguration configuration)
        {
            _smtpSettings = smtpSettings.Value;
            _commonRepository = commonRepository;
            _connectionString = configuration.GetConnectionString("DefaultConnection");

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

        private static string BuildDsPendingMailTestBodyAsync()
        {
            return "<div style='background-color:#fef3c7; border:1px solid #f59e0b; color:#92400e; padding:10px; margin-bottom:16px; font-weight:bold;'>⚠ Please don't panic. This is a test email for development purposes only. Please ignore this mail.</div>";
        }
        private async Task<string?> BuildDsPendingMailBodyAsync(string asmId)
        {
            using var con = new SqlConnection(_connectionString);
            var p = new { AsmId = asmId };

            var dsRows = (await con.QueryAsync(@"
        SELECT expr16 ZONE_STATE, bm.bm_name, bm.asm_name, bm.so_name, bm.rds_id, bm.rds_name,
               ds.DS_ID, ds.DS_NAME,
               CASE WHEN ds.crg_tkn_date = CAST(GETDATE() AS date) THEN 'NEW DS' ELSE 'DS DATA UPDATE' END AS TYPE,
               ds.STATUS AS APPROVE_STATUS
        FROM DS_MAST_UNAPPROVE ds (NOLOCK)
        INNER JOIN bm_asm_so_rds_mast bm (NOLOCK) ON ds.rds_id = bm.rds_id
        WHERE ds.STATUS = 'PENDING' AND bm.asm_id = @AsmId", p)).ToList();

            var routeRows = (await con.QueryAsync(@"
        SELECT ZONE_STATE, bm_name, asm_name, so_name, rds_id, rds_name,
               COUNT(*) AS ROUTE_COUNT, TYPE, APPROVE_STATUS
        FROM (
            SELECT expr16 ZONE_STATE, bm.bm_name, bm.asm_name, bm.so_name, bm.rds_id, bm.rds_name,
                   CASE WHEN ds.RT_START_DATE = CAST(ds.ENTRY_DATETIME AS date) THEN 'NEW ROUTE' ELSE 'ROUTE DATA UPDATE' END AS TYPE,
                   ds.STATUS AS APPROVE_STATUS
            FROM ROUTE_MAST_UNAPPROVE ds (NOLOCK)
            INNER JOIN bm_asm_so_rds_mast bm (NOLOCK) ON ds.rds_code = bm.rds_id
            WHERE ds.STATUS = 'PENDING' AND bm.asm_id = @AsmId
        ) x
        GROUP BY ZONE_STATE, bm_name, asm_name, so_name, rds_id, rds_name, TYPE, APPROVE_STATUS", p)).ToList();

            var visitRows = (await con.QueryAsync(@"
        SELECT DISTINCT expr16 ZONE_STATE, bm.bm_name, bm.asm_name, bm.so_name, bm.rds_id, bm.rds_name,
               ds.DS_CODE, 'ROUTE VISIT MASTER UPDATE' AS TYPE, ds.STATUS AS APPROVE_STATUS
        FROM DS_ROUTE_VISIT_MAST_UNAPPROVE ds (NOLOCK)
        INNER JOIN bm_asm_so_rds_mast bm (NOLOCK) ON ds.rds_code = bm.rds_id
        WHERE ds.STATUS = 'PENDING' AND bm.asm_id = @AsmId", p)).ToList();

            if (dsRows.Count == 0 && routeRows.Count == 0 && visitRows.Count == 0)
                return null;   // nothing pending -> don't send

            var sb = new StringBuilder();
            sb.Append(BuildDsPendingMailTestBodyAsync());
            sb.Append("<html><body style='font-family:Arial; font-size:12px;'>");
            sb.Append("Dear Sir,<br><br>The following request(s) are pending for your approval.<br><br>");

            AppendTable(sb, "DS Onboarding / Update", dsRows,
                new[] { "Zone", "BM", "ASM", "SO", "RDS", "DS ID", "DS Name", "Type", "Status" },
                new[] { "ZONE_STATE", "bm_name", "asm_name", "so_name", "rds_name", "DS_ID", "DS_NAME", "TYPE", "APPROVE_STATUS" });

            AppendTable(sb, "Route Master", routeRows,
                new[] { "Zone", "BM", "ASM", "SO", "RDS", "No Of Route", "Type", "Status" },
                new[] { "ZONE_STATE", "bm_name", "asm_name", "so_name", "rds_name", "ROUTE_COUNT", "TYPE", "APPROVE_STATUS" });

            AppendTable(sb, "Route Visit Master", visitRows,
                new[] { "Zone", "BM", "ASM", "SO", "RDS", "DS Code", "Type", "Status" },
                new[] { "ZONE_STATE", "bm_name", "asm_name", "so_name", "rds_name", "DS_CODE", "TYPE", "APPROVE_STATUS" });

            sb.Append("<span style='color:red; background-color:yellow; font-weight:bold;'>N.B: This is a system generated mail, Please do not reply.</span><br><br>");
            sb.Append("Regards,<br>Automated Notification System");
            sb.Append("</body></html>");

            return sb.ToString();
        }


        private async Task<string?> BuildDsPendingMailIsrSiBodyAsync(string asmId, string action)
        {
            //if (!string.Equals(action, "ISR", StringComparison.OrdinalIgnoreCase))
            //    return await BuildDsPendingMailBodyAsync(asmId);
            var sb = new StringBuilder();
            if (action == "ISR")
            {
                using var con = new SqlConnection(_connectionString);
                var p = new { AsmId = asmId };

                var isrRows = (await con.QueryAsync(@"
                SELECT DISTINCT expr16 ZONE_STATE, bm.bm_name, bm.asm_name, isr.ISR_ID, isr.ISR_NAME,
                       CASE WHEN isr.DOJ = CAST(GETDATE() AS date) THEN 'NEW ISR' ELSE 'ISR DATA UPDATE' END AS TYPE,
                       isr.STATUS AS APPROVE_STATUS
                FROM ISR_MAST_UNAPPROVE isr (NOLOCK)
                INNER JOIN bm_asm_so_rds_mast bm (NOLOCK) ON isr.asm_id = bm.asm_id
                WHERE isr.STATUS = 'PENDING' AND bm.asm_id = @AsmId", p)).ToList();

                var routeRows = (await con.QueryAsync(@"
                SELECT ZONE_STATE, bm_name, asm_name, so_name, rds_id, rds_name,
                       COUNT(*) AS ROUTE_COUNT, TYPE, APPROVE_STATUS
                FROM (
                    SELECT expr16 ZONE_STATE, bm.bm_name, bm.asm_name, bm.so_name, bm.rds_id, bm.rds_name,
                           CASE WHEN ds.RT_START_DATE = CAST(ds.ENTRY_DATETIME AS date) THEN 'NEW ROUTE' ELSE 'ROUTE DATA UPDATE' END AS TYPE,
                           ds.STATUS AS APPROVE_STATUS
                    FROM ROUTE_MAST_UNAPPROVE ds (NOLOCK)
                    INNER JOIN bm_asm_so_rds_mast bm (NOLOCK) ON ds.rds_code = bm.rds_id
                    WHERE ds.STATUS = 'PENDING' AND bm.asm_id = @AsmId
                ) x
                GROUP BY ZONE_STATE, bm_name, asm_name, so_name, rds_id, rds_name, TYPE, APPROVE_STATUS", p)).ToList();

                var visitRows = (await con.QueryAsync(@"
                SELECT DISTINCT expr16 ZONE_STATE, bm.bm_name, bm.asm_name, bm.rds_id, bm.rds_name,
                       isr.ISR_CODE, 'ROUTE VISIT MASTER UPDATE' AS TYPE, isr.STATUS AS APPROVE_STATUS
                FROM ISR_ROUTE_VISIT_MAST_UNAPPROVE isr (NOLOCK)
                INNER JOIN bm_asm_so_rds_mast bm (NOLOCK) ON isr.rds_code = bm.rds_id
                WHERE isr.STATUS = 'PENDING' AND bm.asm_id = @AsmId", p)).ToList();

                if (isrRows.Count == 0 && routeRows.Count == 0 && visitRows.Count == 0)
                    return null;   // nothing pending -> don't send

                sb.Append(BuildDsPendingMailTestBodyAsync());
                sb.Append("<html><body style='font-family:Arial; font-size:12px;'>");
                sb.Append("Dear Sir,<br><br>The following request(s) are pending for your approval.<br><br>");

                AppendTable(sb, "ISR Onboarding / Update", isrRows,
                    new[] { "Zone", "BM", "ASM", "ISR ID", "ISR Name", "Type", "Status" },
                    new[] { "ZONE_STATE", "bm_name", "asm_name", "ISR_ID", "ISR_NAME", "TYPE", "APPROVE_STATUS" });

                AppendTable(sb, "Route Master", routeRows,
                    new[] { "Zone", "BM", "ASM", "SO", "RDS", "No Of Route", "Type", "Status" },
                    new[] { "ZONE_STATE", "bm_name", "asm_name", "so_name", "rds_name", "ROUTE_COUNT", "TYPE", "APPROVE_STATUS" });

                AppendTable(sb, "Route Visit Master", visitRows,
                    new[] { "Zone", "BM", "ASM", "RDS", "ISR Code", "Type", "Status" },
                    new[] { "ZONE_STATE", "bm_name", "asm_name", "rds_name", "ISR_CODE", "TYPE", "APPROVE_STATUS" });

                sb.Append("<span style='color:red; background-color:yellow; font-weight:bold;'>N.B: This is a system generated mail, Please do not reply.</span><br><br>");
                sb.Append("Regards,<br>Automated Notification System");
                sb.Append("</body></html>");

            }
            else if (action == "SI")
            {
                using var con = new SqlConnection(_connectionString);
                var p = new { AsmId = asmId };

                var siRows = (await con.QueryAsync(@"
                SELECT DISTINCT expr16 ZONE_STATE, bm.bm_name, bm.asm_name, si.SI_ID, si.SI_NAME,
                       CASE WHEN si.DOJ = CAST(GETDATE() AS date) THEN 'NEW SI' ELSE 'SI DATA UPDATE' END AS TYPE,
                       si.STATUS AS APPROVE_STATUS
                FROM SI_MAST_UNAPPROVE si (NOLOCK)
                INNER JOIN bm_asm_so_rds_mast bm (NOLOCK) ON si.asm_id = bm.asm_id
                WHERE si.STATUS = 'PENDING' AND bm.asm_id = @AsmId", p)).ToList();

                var routeRows = (await con.QueryAsync(@"
                SELECT ZONE_STATE, bm_name, asm_name, so_name, rds_id, rds_name,
                       COUNT(*) AS ROUTE_COUNT, TYPE, APPROVE_STATUS
                FROM (
                     SELECT expr16 ZONE_STATE, bm.bm_name, bm.asm_name, bm.so_name, bm.rds_id, bm.rds_name,
                           CASE WHEN ds.RT_START_DATE = CAST(ds.ENTRY_DATETIME AS date) THEN 'NEW ROUTE' ELSE 'ROUTE DATA UPDATE' END AS TYPE,
                           ds.STATUS AS APPROVE_STATUS
                    FROM ROUTE_MAST_UNAPPROVE ds (NOLOCK)
                    INNER JOIN bm_asm_so_rds_mast bm (NOLOCK) ON ds.rds_code = bm.rds_id
                    WHERE ds.STATUS = 'PENDING' AND ds.SI_ID IS NOT NULL AND bm.asm_id = @AsmId
                ) x
                GROUP BY ZONE_STATE, bm_name, asm_name, so_name, rds_id, rds_name, TYPE, APPROVE_STATUS", p)).ToList();

                var visitRows = (await con.QueryAsync(@"
                SELECT DISTINCT expr16 ZONE_STATE, bm.bm_name, bm.asm_name, bm.rds_id, bm.rds_name,
                       si.SI_CODE, 'ROUTE VISIT MASTER UPDATE' AS TYPE, si.STATUS AS APPROVE_STATUS
                FROM SI_ROUTE_VISIT_MAST_UNAPPROVE si (NOLOCK)
                INNER JOIN bm_asm_so_rds_mast bm (NOLOCK) ON si.rds_code = bm.rds_id
                WHERE si.STATUS = 'PENDING' AND bm.asm_id = @AsmId", p)).ToList();

                if (siRows.Count == 0 && routeRows.Count == 0 && visitRows.Count == 0)
                    return null;   // nothing pending -> don't send
                sb.Append(BuildDsPendingMailTestBodyAsync());
                sb.Append("<html><body style='font-family:Arial; font-size:12px;'>");
                sb.Append("Dear Sir,<br><br>The following request(s) are pending for your approval.<br><br>");

                AppendTable(sb, "SI Onboarding / Update", siRows,
                    new[] { "Zone", "BM", "ASM", "SI ID", "SI Name", "Type", "Status" },
                    new[] { "ZONE_STATE", "bm_name", "asm_name", "SI_ID", "SI_NAME", "TYPE", "APPROVE_STATUS" });

                AppendTable(sb, "Route Master", routeRows,
                    new[] { "Zone", "BM", "ASM", "SO", "RDS", "No Of Route", "Type", "Status" },
                    new[] { "ZONE_STATE", "bm_name", "asm_name", "so_name", "rds_name", "ROUTE_COUNT", "TYPE", "APPROVE_STATUS" });

                AppendTable(sb, "Route Visit Master", visitRows,
                    new[] { "Zone", "BM", "ASM", "RDS", "SI Code", "Type", "Status" },
                    new[] { "ZONE_STATE", "bm_name", "asm_name", "rds_name", "SI_CODE", "TYPE", "APPROVE_STATUS" });

                sb.Append("<span style='color:red; background-color:yellow; font-weight:bold;'>N.B: This is a system generated mail, Please do not reply.</span><br><br>");
                sb.Append("Regards,<br>Automated Notification System");
                sb.Append("</body></html>");
            }
            else
            {
                return null;   // unknown action -> don't send an empty mail
            }
            return sb.ToString();
        }

        private static void AppendTable(StringBuilder sb, string title, List<dynamic> rows, string[] headers, string[] columns)
        {
            if (rows == null || rows.Count == 0) return;

            const string th = "border:1px solid #000; background-color:#f2f2f2; font-weight:bold; padding:6px; text-align:left;";
            const string td = "border:1px solid #000; padding:6px; text-align:left; vertical-align:middle;";

            sb.Append("<b>").Append(WebUtility.HtmlEncode(title)).Append("</b><br><br>");
            sb.Append("<table cellpadding='6' cellspacing='0' style='border-collapse:collapse;'>");

            sb.Append("<tr>");
            sb.Append($"<td style='{th}'>SL No.</td>");
            foreach (var h in headers) sb.Append($"<td style='{th}'>{h}</td>");
            sb.Append("</tr>");

            int sl = 1;
            foreach (var item in rows)
            {
                // Dapper rows are case-insensitive dictionaries
                var r = (IDictionary<string, object>)item;
                sb.Append("<tr>");
                sb.Append($"<td style='{td}'>{sl++}</td>");
                foreach (var c in columns)
                {
                    var key = r.Keys.FirstOrDefault(k => string.Equals(k, c, StringComparison.OrdinalIgnoreCase));
                    string v = key != null ? r[key]?.ToString() ?? "" : "";
                    sb.Append($"<td style='{td}'>{WebUtility.HtmlEncode(v)}</td>");
                }
                sb.Append("</tr>");
            }
            sb.Append("</table><br><br>");
        }
        private static void AppendTable(StringBuilder sb, string title, DataTable dt, string[] headers, string[] columns)
        {
            if (dt == null || dt.Rows.Count == 0) return;

            const string th = "border:1px solid #000; background-color:#f2f2f2; font-weight:bold; padding:6px; text-align:left;";
            const string td = "border:1px solid #000; padding:6px; text-align:left; vertical-align:middle;";

            sb.Append("<b>").Append(WebUtility.HtmlEncode(title)).Append("</b><br><br>");
            sb.Append("<table cellpadding='6' cellspacing='0' style='border-collapse:collapse;'>");

            sb.Append("<tr>");
            sb.Append($"<td style='{th}'>SL No.</td>");
            foreach (var h in headers) sb.Append($"<td style='{th}'>{h}</td>");
            sb.Append("</tr>");

            int sl = 1;
            foreach (DataRow r in dt.Rows)
            {
                sb.Append("<tr>");
                sb.Append($"<td style='{td}'>{sl++}</td>");
                foreach (var c in columns)
                {
                    string v = dt.Columns.Contains(c) ? r[c]?.ToString() : "";
                    sb.Append($"<td style='{td}'>{WebUtility.HtmlEncode(v)}</td>");
                }
                sb.Append("</tr>");
            }
            sb.Append("</table><br><br>");

        }
        //Saikat Mondal start
        public async Task<string> SendMailNotificationAsync(RdsNotificationRequest request)
        {
            var retValue = "";
            string rdsName = request.RDS_Name;

            try
            {
                using var connection = new SqlConnection(_connectionString);


                var parameters = new DynamicParameters();
                parameters.Add("@USER_GROUP_CODE", request.User_Group_ID);
                parameters.Add("@USER_ID", request.UserID);
                parameters.Add("@PAGETYPE", request.PageType);
                parameters.Add("@RDS_MAIL_ID", request.New_RDS_Mail_ID);
                parameters.Add("@PROFILE_ID", request.RDS_Super_ID);

                var mailDetails = (await connection.QueryAsync(
                    "SST2_GET_MAIL_DETAILS_TEST",
                    parameters,
                    commandType: CommandType.StoredProcedure
                )).FirstOrDefault();

                if (mailDetails == null)
                {
                    retValue = "No mail details found for the given request.";
                    return retValue;
                }

                var row = (IDictionary<string, object>)mailDetails;

                if (string.IsNullOrEmpty(rdsName))
                {
                    rdsName = row["RDS_NAME"]?.ToString();
                }
                else
                {
                    rdsName = rdsName.Trim();
                }

                using var mail = new MailMessage();

                if (request.PageType == "SubsidyManagement")
                {
                    if (request.User_Group_ID == "ASM")
                    {
                        if (request.Action == "Edit")
                        {
                            mail.CC.Add(new MailAddress(row["SO_MAIL_ID"]?.ToString()));
                            mail.To.Add(new MailAddress(row["BM_MAIL_ID"]?.ToString()));
                            mail.To.Add(new MailAddress("saikat.mondal@biskfarm.com"));
                            mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));


                            mail.Body =
                            "Dear Sir," +
                            "<span></span>" +
                            "<p>Mr. " + row["SO_NAME"]?.ToString() + " have edited a RDS in Subsidy Management System, for - (" + rdsName + "). You are requested to check and Approve the RDS for further processing.</p>" +
                            "<br/><p>Please find the below link:- </p>" +
                            "<a href=https://analytics.biskfarm.com target=\"_blank\" style=\"background-color: #007BFF; color: white; border: none; padding: 12px 24px; font-size: 16px; border-radius: 8px; cursor: pointer; box-shadow: 0 4px 6px rgba(0, 123, 255, 0.2); transition: background-color 0.3s ease, transform 0.2s ease;\">Click Here</a>" +
                            "<br />" +
                            "<br />" +
                            "<span style='color:red; background-color:yellow;width:50%;font-weight:bold;'><b>N.B: This is a system generated mail, Please do not reply.</b></span>";
                        }
                        else if (request.Action == "Create")
                        {
                            mail.To.Add(new MailAddress(row["BM_MAIL_ID"]?.ToString()));
                            mail.CC.Add(new MailAddress(row["SO_MAIL_ID"]?.ToString()));
                            mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));
                            mail.CC.Add(new MailAddress("saikat.mondal@biskfarm.com"));

                            mail.Body =
                            "Dear Sir," +
                            "<span></span>" +
                            "SO Mr. " + row["SO_NAME"]?.ToString() + " has onboarded a RDS Subsidy, for -  (" + rdsName + "). You are requested to check and Approve the RDS for further processing</p>." +
                            "<br><p>Please find the below link:- </p>" +
                            "<a href=https://analytics.biskfarm.com target=_blank><button style=\"background-color: #007BFF; color: white; border: none; padding: 12px 24px; font-size: 16px; border-radius: 8px; cursor: pointer; box-shadow: 0 4px 6px rgba(0, 123, 255, 0.2); transition: background-color 0.3s ease, transform 0.2s ease;\">Click Here</button></a>" +
                            "<br />" +
                            "<br />" +
                            "<span style='color:red; background-color:yellow;width:50%;font-weight:bold;'><b>N.B: This is a system generated mail, Please do not reply.</b></span>";
                        }

                    }
                    else if (request.User_Group_ID == "BM")
                    {
                        if (request.Action == "Reject")
                        {
                            mail.CC.Add(new MailAddress(row["BM_MAIL_ID"]?.ToString()));
                            mail.To.Add(new MailAddress(row["SO_MAIL_ID"]?.ToString()));
                            mail.To.Add(new MailAddress("saikat.mondal@biskfarm.com"));
                            mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));
                            mail.CC.Add(new MailAddress("saikat.mondal@biskfarm.com"));

                            mail.Body =
                            "Dear Sir," +
                            "<span></span>" +
                            "<p>Mr. " + row["BM_NAME"]?.ToString() + " has " + request.Action + "ed a RDS Subsidy, for -  (" + rdsName + "). This is a request to the concerned ASM to check and Approve the RDS for further processing.</p>" +
                            "<br/><p>Please find the below link:- </p>" +
                            "<a href=https://analytics.biskfarm.com target=_blank><button style=\"background-color: #007BFF; color: white; border: none; padding: 12px 24px; font-size: 16px; border-radius: 8px; cursor: pointer; box-shadow: 0 4px 6px rgba(0, 123, 255, 0.2); transition: background-color 0.3s ease, transform 0.2s ease;\">Click Here</button></a>" +
                            "<br />" +
                            "<br />" +
                            "<span style='color:red; background-color:yellow;width:50%;font-weight:bold;'><b>N.B: This is a system generated mail, Please do not reply.</b></span>";
                        }
                        else if (request.Action == "Approve")
                        {
                            mail.CC.Add(new MailAddress(row["BM_MAIL_ID"]?.ToString()));
                            mail.CC.Add(new MailAddress(row["SO_MAIL_ID"]?.ToString()));
                            mail.To.Add(new MailAddress(row["VP_MAIL_ID"]?.ToString()));
                            mail.To.Add(new MailAddress("saikat.mondal@biskfarm.com"));
                            mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));
                            //mail.CC.Add(new MailAddress("saikat.mondal@biskfarm.com"));

                            mail.Body =
                            "Dear Sir," +
                            "<span></span>" +
                            "<p>Mr. " + row["BM_NAME"]?.ToString() + " has " + request.Action + "d a RDS Subsidy, for -  (" + rdsName + ").  You are requested to check and Approve the RDS for further processing.</p>" +
                            "<br><p>Please find the below link:- </p>" +
                            "<a href=https://analytics.biskfarm.com target=_blank><button style=\"background-color: #007BFF; color: white; border: none; padding: 12px 24px; font-size: 16px; border-radius: 8px; cursor: pointer; box-shadow: 0 4px 6px rgba(0, 123, 255, 0.2); transition: background-color 0.3s ease, transform 0.2s ease;\">Click Here</button></a>" +
                            "<br />" +
                            "<br />" +
                            "<span style='color:red; background-color:yellow;width:50%;font-weight:bold;'><b>N.B: This is a system generated mail, Please do not reply.</b></span>";
                        }

                    }
                    else if (request.User_Group_ID == "SYSADMIN")
                    {
                        if (request.Action == "Reject")
                        {
                            mail.CC.Add(new MailAddress(row["VP_MAIL_ID"]?.ToString()));
                            mail.CC.Add(new MailAddress(row["BM_MAIL_ID"]?.ToString()));
                            mail.To.Add(new MailAddress(row["SO_MAIL_ID"]?.ToString()));

                            mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));
                            mail.CC.Add(new MailAddress("saikat.mondal@biskfarm.com"));

                            mail.Body =
                            "Dear Sir," +
                            "<span></span>" +
                            "<p>Mr. " + row["VP_NAME"]?.ToString() + " has " + request.Action + "ed a RDS (" + rdsName + ") for Subsidy. You are requested to check and Resubmit the RDS for further processing.</p>" +
                            "<br/><p>Please find the below link:- </p>" +
                            "<a href=https://analytics.biskfarm.com target=_blank><button style=\"background-color: #007BFF; color: white; border: none; padding: 12px 24px; font-size: 16px; border-radius: 8px; cursor: pointer; box-shadow: 0 4px 6px rgba(0, 123, 255, 0.2); transition: background-color 0.3s ease, transform 0.2s ease;\">Click Here</button></a>" +
                            "<br />" +
                            "<br />" +
                            "<span style='color:red; background-color:yellow;width:50%;font-weight:bold;'><b>N.B: This is a system generated mail, Please do not reply.</b></span>";
                        }
                        else if (request.Action == "Approve")
                        {
                            mail.To.Add(new MailAddress(row["BM_MAIL_ID"]?.ToString()));
                            mail.To.Add(new MailAddress(row["SO_MAIL_ID"]?.ToString()));
                            mail.CC.Add(new MailAddress(row["VP_MAIL_ID"]?.ToString()));

                            mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));
                            mail.CC.Add(new MailAddress("saikat.mondal@biskfarm.com"));

                            mail.Body =
                            "Dear Sir," +
                            "<span></span>" +
                            "<p>Mr. " + row["VP_NAME"]?.ToString() + " has " + request.Action + "d a RDS (" + rdsName + ") for Subsidy. Now, Please check the final Approval amount once.</p>" +
                            "<br><p>Please find the below link:- </p>" +
                            "<a href=https://analytics.biskfarm.com target=\"_blank\" style=\"background-color: #007BFF; color: white; border: none; padding: 12px 24px; font-size: 16px; border-radius: 8px; cursor: pointer; box-shadow: 0 4px 6px rgba(0, 123, 255, 0.2); transition: background-color 0.3s ease, transform 0.2s ease;\">Click Here</a>" +
                            "<br />" +
                            "<br />" +
                            "<span style='color:red; background-color:yellow;width:50%;font-weight:bold;'><b>N.B: This is a system generated mail, Please do not reply.</b></span>";
                        }

                    }
                    mail.From = new MailAddress(_smtpSettings.SenderEmail, "RDS Subsidy- RDS Subsidy Request", System.Text.Encoding.UTF8);
                    mail.Subject = "RDS Subsidy Auto-Mailer!!!";
                }
                else if (request.PageType == "SUBSuperProfile")
                {
                    if (request.User_Group_ID == "SO")
                    {
                        if (request.Action == "Edit")
                        {
                            //mail.CC.Add(new MailAddress(row["SO_MAIL_ID"]?.ToString()));
                            //mail.To.Add(new MailAddress(row["BM_MAIL_ID"]?.ToString()));
                            //mail.CC.Add(new MailAddress(row["ASM_MAIL_ID"]?.ToString()));

                            mail.To.Add(new MailAddress("saikat.mondal@biskfarm.com"));
                            mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));
                            //mail.CC.Add(new MailAddress("saikat.mondal@biskfarm.com"));

                            mail.Body =
                            "Dear Sir," +
                            "<span></span>" +
                            "<p>Mr. " + row["SO_NAME"]?.ToString() + " have edited a new Sub Stockist (" + rdsName + "). You are requested to check and Approve the Sub Stockist for further processing.</p>" +
                            "<br/><p>Please find the below link:- </p>" +
                            "<a href=https://analytics.biskfarm.com target=\"_blank\" style=\"background-color: #007BFF; color: white; border: none; padding: 12px 24px; font-size: 16px; border-radius: 8px; cursor: pointer; box-shadow: 0 4px 6px rgba(0, 123, 255, 0.2); transition: background-color 0.3s ease, transform 0.2s ease;\">Click Here</a>" +
                            "<br />" +
                            "<br />" +
                            "<span style='color:red; background-color:yellow;width:50%;font-weight:bold;'><b>N.B: This is a system generated mail, Please do not reply.</b></span>";
                        }
                        else if (request.Action == "Create")
                        {
                            //mail.To.Add(new MailAddress(row["BM_MAIL_ID"]?.ToString()));
                            //mail.CC.Add(new MailAddress(row["SO_MAIL_ID"]?.ToString()));
                            //mail.CC.Add(new MailAddress(row["ASM_MAIL_ID"]?.ToString()));

                            mail.To.Add(new MailAddress("saikat.mondal@biskfarm.com"));
                            mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));
                            //mail.CC.Add(new MailAddress("saikat.mondal@biskfarm.com"));

                            mail.Body =
                            "Dear Sir," +
                            "<span></span>" +
                            "SO Mr. " + row["SO_NAME"]?.ToString() + " has onboarded a Sub Stockist (" + rdsName + "). You are requested to check and Approve the Sub Stockist for further processing</p>." +
                            "<br><p>Please find the below link:- </p>" +
                            "<a href=https://analytics.biskfarm.com target=_blank><button style=\"background-color: #007BFF; color: white; border: none; padding: 12px 24px; font-size: 16px; border-radius: 8px; cursor: pointer; box-shadow: 0 4px 6px rgba(0, 123, 255, 0.2); transition: background-color 0.3s ease, transform 0.2s ease;\">Click Here</button></a>" +
                            "<br />" +
                            "<br />" +
                            "<span style='color:red; background-color:yellow;width:50%;font-weight:bold;'><b>N.B: This is a system generated mail, Please do not reply.</b></span>";
                        }

                    }
                    else if (request.User_Group_ID == "BM")
                    {
                        if (request.Action == "Reject")
                        {
                            //mail.CC.Add(new MailAddress(row["BM_MAIL_ID"]?.ToString()));
                            //mail.To.Add(new MailAddress(row["SO_MAIL_ID"]?.ToString()));
                            //mail.CC.Add(new MailAddress(row["ASM_MAIL_ID"]?.ToString()));

                            mail.To.Add(new MailAddress("saikat.mondal@biskfarm.com"));
                            mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));
                            //mail.CC.Add(new MailAddress("saikat.mondal@biskfarm.com"));

                            mail.Body =
                            "Dear Sir," +
                            "<span></span>" +
                            "<p>Mr. " + row["BM_NAME"]?.ToString() + " has " + request.Action + "ed Sub Stockist (" + rdsName + "). This is a request to the concerned SO to check and Approve the Sub Stockist for further processing.</p>" +
                            "<br/><p>Please find the below link:- </p>" +
                            "<a href=https://analytics.biskfarm.com target=_blank><button style=\"background-color: #007BFF; color: white; border: none; padding: 12px 24px; font-size: 16px; border-radius: 8px; cursor: pointer; box-shadow: 0 4px 6px rgba(0, 123, 255, 0.2); transition: background-color 0.3s ease, transform 0.2s ease;\">Click Here</button></a>" +
                            "<br />" +
                            "<br />" +
                            "<span style='color:red; background-color:yellow;width:50%;font-weight:bold;'><b>N.B: This is a system generated mail, Please do not reply.</b></span>";
                        }
                        else if (request.Action == "Approve")
                        {
                            //mail.CC.Add(new MailAddress(row["BM_MAIL_ID"]?.ToString()));
                            //mail.CC.Add(new MailAddress(row["SO_MAIL_ID"]?.ToString()));
                            //mail.To.Add(new MailAddress(row["RSM_MAIL_ID"]?.ToString()));
                            //mail.CC.Add(new MailAddress(row["ASM_MAIL_ID"]?.ToString()));

                            mail.To.Add(new MailAddress("saikat.mondal@biskfarm.com"));
                            mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));
                            //mail.CC.Add(new MailAddress("saikat.mondal@biskfarm.com"));

                            mail.Body =
                            "Dear Sir," +
                            "<span></span>" +
                            "<p>Mr. " + row["BM_NAME"]?.ToString() + " has " + request.Action + "d Sub Stockist (" + rdsName + ").  You are requested to check and Approve the Sub Stockist for further processing.</p>" +
                            "<br><p>Please find the below link:- </p>" +
                            "<a href=https://analytics.biskfarm.com target=_blank><button style=\"background-color: #007BFF; color: white; border: none; padding: 12px 24px; font-size: 16px; border-radius: 8px; cursor: pointer; box-shadow: 0 4px 6px rgba(0, 123, 255, 0.2); transition: background-color 0.3s ease, transform 0.2s ease;\">Click Here</button></a>" +
                            "<br />" +
                            "<br />" +
                            "<span style='color:red; background-color:yellow;width:50%;font-weight:bold;'><b>N.B: This is a system generated mail, Please do not reply.</b></span>";
                        }

                    }
                    else if (request.User_Group_ID == "RSM")
                    {
                        if (request.Action == "Reject")
                        {
                            //mail.CC.Add(new MailAddress(row["RSM_MAIL_ID"]?.ToString()));
                            //mail.CC.Add(new MailAddress(row["BM_MAIL_ID"]?.ToString()));
                            //mail.To.Add(new MailAddress(row["SO_MAIL_ID"]?.ToString()));
                            //mail.CC.Add(new MailAddress(row["ASM_MAIL_ID"]?.ToString()));
                            mail.To.Add(new MailAddress("saikat.mondal@biskfarm.com"));
                            mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));
                            //mail.CC.Add(new MailAddress("saikat.mondal@biskfarm.com"));

                            mail.Body =
                            "Dear Sir," +
                            "<span></span>" +
                            "<p>Mr. " + row["VP_NAME"]?.ToString() + " has " + request.Action + "ed a Sub Stockist (" + rdsName + ").  You are requested to check and Resubmit the Sub Stockist for further processing.</p>" +
                            "<br/><p>Please find the below link:- </p>" +
                            "<a href=https://analytics.biskfarm.com target=_blank><button style=\"background-color: #007BFF; color: white; border: none; padding: 12px 24px; font-size: 16px; border-radius: 8px; cursor: pointer; box-shadow: 0 4px 6px rgba(0, 123, 255, 0.2); transition: background-color 0.3s ease, transform 0.2s ease;\">Click Here</button></a>" +
                            "<br />" +
                            "<br />" +
                            "<span style='color:red; background-color:yellow;width:50%;font-weight:bold;'><b>N.B: This is a system generated mail, Please do not reply.</b></span>";
                        }
                        else if (request.Action == "Approve")
                        {
                            //mail.CC.Add(new MailAddress(row["BM_MAIL_ID"]?.ToString()));
                            //mail.To.Add(new MailAddress(row["SO_MAIL_ID"]?.ToString()));
                            //mail.CC.Add(new MailAddress(row["RSM_MAIL_ID"]?.ToString()));
                            //mail.CC.Add(new MailAddress(row["ASM_MAIL_ID"]?.ToString()));
                            mail.To.Add(new MailAddress("saikat.mondal@biskfarm.com"));
                            mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));
                            //mail.CC.Add(new MailAddress("anirban.bera@biskfarm.com"));
                            //mail.CC.Add(new MailAddress("kabirul.islam@biskfarm.com"));
                            //mail.CC.Add(new MailAddress("saikat.mondal@biskfarm.com"));
                            mail.Body =
                            "Dear Sir," +
                            "<span></span>" +
                            "<p>Mr. " + row["VP_NAME"]?.ToString() + " has " + request.Action + "d a Sub Stockist (" + rdsName + "). Data has not refeclted in Masters. Kindly wait until the MDM Team upload the details in Botree and completes the approval process.</p>" +
                            "<br><p>Please find the below link:- </p>" +
                            "<a href=https://analytics.biskfarm.com target=\"_blank\" style=\"background-color: #007BFF; color: white; border: none; padding: 12px 24px; font-size: 16px; border-radius: 8px; cursor: pointer; box-shadow: 0 4px 6px rgba(0, 123, 255, 0.2); transition: background-color 0.3s ease, transform 0.2s ease;\">Click Here</a>" +
                            "<br />" +
                            "<br />" +
                            "<span style='color:red; background-color:yellow;width:50%;font-weight:bold;'><b>N.B: This is a system generated mail, Please do not reply.</b></span>";
                        }

                    }
                    else if (request.User_Group_ID == "SYSADMIN")
                    {
                        if (request.Action == "Reject")
                        {
                            mail.CC.Add(new MailAddress(row["RSM_MAIL_ID"]?.ToString()));
                            mail.CC.Add(new MailAddress(row["BM_MAIL_ID"]?.ToString()));
                            mail.To.Add(new MailAddress(row["SO_MAIL_ID"]?.ToString()));
                            mail.CC.Add(new MailAddress(row["ASM_MAIL_ID"]?.ToString()));

                            mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));
                            mail.CC.Add(new MailAddress("saikat.mondal@biskfarm.com"));
                            //mail.CC.Add(new MailAddress("anirban.bera@biskfarm.com"));
                            //mail.CC.Add(new MailAddress("kabirul.islam@biskfarm.com"));

                            mail.Body =
                            "Dear Sir," +
                            "<span></span>" +
                            "<p>MDM Team has rejected Sub Stockist (" + rdsName + ").  You are requested to check and contact to MDM Team.</p>" +
                            "<br/><p>Please find the below link:- </p>" +
                            "<a href=https://analytics.biskfarm.com target=_blank><button style=\"background-color: #007BFF; color: white; border: none; padding: 12px 24px; font-size: 16px; border-radius: 8px; cursor: pointer; box-shadow: 0 4px 6px rgba(0, 123, 255, 0.2); transition: background-color 0.3s ease, transform 0.2s ease;\">Click Here</button></a>" +
                            "<br />" +
                            "<br />" +
                            "<span style='color:red; background-color:yellow;width:50%;font-weight:bold;'><b>N.B: This is a system generated mail, Please do not reply.</b></span>";
                        }
                        else if (request.Action == "Approve")
                        {
                            mail.CC.Add(new MailAddress(row["BM_MAIL_ID"]?.ToString()));
                            mail.To.Add(new MailAddress(row["SO_MAIL_ID"]?.ToString()));
                            mail.CC.Add(new MailAddress(row["RSM_MAIL_ID"]?.ToString()));
                            mail.CC.Add(new MailAddress(row["ASM_MAIL_ID"]?.ToString()));
                            mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));
                            mail.CC.Add(new MailAddress("saikat.mondal@biskfarm.com"));
                            //mail.CC.Add(new MailAddress("anirban.bera@biskfarm.com"));
                            //mail.CC.Add(new MailAddress("kabirul.islam@biskfarm.com"));

                            mail.Body =
                            "Dear Sir," +
                            "<span></span>" +
                            "<p>MDM Team has finally approved Sub Stockist (" + rdsName + "). Now, Go to ISR Onboarding in SST 1.0 for further process.</p>" +
                            "<br><p>Please find the below link:- </p>" +
                            "<a href=https://analytics.biskfarm.com target=\"_blank\" style=\"background-color: #007BFF; color: white; border: none; padding: 12px 24px; font-size: 16px; border-radius: 8px; cursor: pointer; box-shadow: 0 4px 6px rgba(0, 123, 255, 0.2); transition: background-color 0.3s ease, transform 0.2s ease;\">Click Here</a>" +
                            "<br />" +
                            "<br />" +
                            "<span style='color:red; background-color:yellow;width:50%;font-weight:bold;'><b>N.B: This is a system generated mail, Please do not reply.</b></span>";
                        }

                    }
                    mail.From = new MailAddress(_smtpSettings.SenderEmail, "Sub Stockist Onboarding - New Sub Stockist Appoinment Request", System.Text.Encoding.UTF8);
                    mail.Subject = "Sub Stockist Onboarding Auto-Mailer!!!";
                }
                else if (request.PageType == "RDSuperProfile")
                {
                    if (request.User_Group_ID == "SO")
                    {
                        if (request.Action == "Edit")
                        {
                            //mail.CC.Add(new MailAddress(row["SO_MAIL_ID"]?.ToString()));
                            //mail.To.Add(new MailAddress(row["BM_MAIL_ID"]?.ToString()));
                            //mail.CC.Add(new MailAddress(row["ASM_MAIL_ID"]?.ToString()));
                            mail.To.Add(new MailAddress("saikat.mondal@biskfarm.com"));
                            mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));
                            //mail.CC.Add(new MailAddress("saikat.mondal@biskfarm.com"));

                            mail.Body =
                            "Dear Sir," +
                            "<span></span>" +
                            "<p>Mr. " + row["SO_NAME"]?.ToString() + " have edited a new RDS/Super (" + rdsName + "). You are requested to check and Approve the RDS for further processing.</p>" +
                            "<br/><p>Please find the below link:- </p>" +
                            "<a href=https://analytics.biskfarm.com target=\"_blank\" style=\"background-color: #007BFF; color: white; border: none; padding: 12px 24px; font-size: 16px; border-radius: 8px; cursor: pointer; box-shadow: 0 4px 6px rgba(0, 123, 255, 0.2); transition: background-color 0.3s ease, transform 0.2s ease;\">Click Here</a>" +
                            "<br />" +
                            "<br />" +
                            "<span style='color:red; background-color:yellow;width:50%;font-weight:bold;'><b>N.B: This is a system generated mail, Please do not reply.</b></span>";
                        }
                        else if (request.Action == "Create")
                        {
                            //mail.To.Add(new MailAddress(row["BM_MAIL_ID"]?.ToString()));
                            //mail.CC.Add(new MailAddress(row["SO_MAIL_ID"]?.ToString()));
                            //mail.CC.Add(new MailAddress(row["ASM_MAIL_ID"]?.ToString()));
                            mail.To.Add(new MailAddress("saikat.mondal@biskfarm.com"));
                            mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));
                            //mail.CC.Add(new MailAddress("saikat.mondal@biskfarm.com"));

                            mail.Body =
                            "Dear Sir," +
                            "<span></span>" +
                            "SO Mr. " + row["SO_NAME"]?.ToString() + " has onboarded a RDS/Super (" + rdsName + "). You are requested to check and Approve the RDS for further processing</p>." +
                            "<br><p>Please find the below link:- </p>" +
                            "<a href=https://analytics.biskfarm.com target=_blank><button style=\"background-color: #007BFF; color: white; border: none; padding: 12px 24px; font-size: 16px; border-radius: 8px; cursor: pointer; box-shadow: 0 4px 6px rgba(0, 123, 255, 0.2); transition: background-color 0.3s ease, transform 0.2s ease;\">Click Here</button></a>" +
                            "<br />" +
                            "<br />" +
                            "<span style='color:red; background-color:yellow;width:50%;font-weight:bold;'><b>N.B: This is a system generated mail, Please do not reply.</b></span>";
                        }

                    }
                    else if (request.User_Group_ID == "BM")
                    {
                        if (request.Action == "Reject")
                        {
                            //mail.CC.Add(new MailAddress(row["BM_MAIL_ID"]?.ToString()));
                            //mail.To.Add(new MailAddress(row["SO_MAIL_ID"]?.ToString()));
                            //mail.CC.Add(new MailAddress(row["ASM_MAIL_ID"]?.ToString()));
                            mail.To.Add(new MailAddress("saikat.mondal@biskfarm.com"));
                            mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));
                            //mail.CC.Add(new MailAddress("saikat.mondal@biskfarm.com"));

                            mail.Body =
                            "Dear Sir," +
                            "<span></span>" +
                            "<p>Mr. " + row["BM_NAME"]?.ToString() + " has " + request.Action + "ed RDS/Super (" + rdsName + "). This is a request to the concerned SO to check and Approve the RDS for further processing.</p>" +
                            "<br/><p>Please find the below link:- </p>" +
                            "<a href=https://analytics.biskfarm.com target=_blank><button style=\"background-color: #007BFF; color: white; border: none; padding: 12px 24px; font-size: 16px; border-radius: 8px; cursor: pointer; box-shadow: 0 4px 6px rgba(0, 123, 255, 0.2); transition: background-color 0.3s ease, transform 0.2s ease;\">Click Here</button></a>" +
                            "<br />" +
                            "<br />" +
                            "<span style='color:red; background-color:yellow;width:50%;font-weight:bold;'><b>N.B: This is a system generated mail, Please do not reply.</b></span>";
                        }
                        else if (request.Action == "Approve")
                        {
                            //mail.CC.Add(new MailAddress(row["BM_MAIL_ID"]?.ToString()));
                            //mail.CC.Add(new MailAddress(row["SO_MAIL_ID"]?.ToString()));
                            //mail.To.Add(new MailAddress(row["VP_MAIL_ID"]?.ToString()));
                            //mail.CC.Add(new MailAddress(row["ASM_MAIL_ID"]?.ToString()));
                            mail.To.Add(new MailAddress("saikat.mondal@biskfarm.com"));
                            mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));
                            //mail.CC.Add(new MailAddress("saikat.mondal@biskfarm.com"));

                            mail.Body =
                            "Dear Sir," +
                            "<span></span>" +
                            "<p>Mr. " + row["BM_NAME"]?.ToString() + " has " + request.Action + "d RDS/Super (" + rdsName + ").  You are requested to check and Approve the RDS for further processing.</p>" +
                            "<br><p>Please find the below link:- </p>" +
                            "<a href=https://analytics.biskfarm.com target=_blank><button style=\"background-color: #007BFF; color: white; border: none; padding: 12px 24px; font-size: 16px; border-radius: 8px; cursor: pointer; box-shadow: 0 4px 6px rgba(0, 123, 255, 0.2); transition: background-color 0.3s ease, transform 0.2s ease;\">Click Here</button></a>" +
                            "<br />" +
                            "<br />" +
                            "<span style='color:red; background-color:yellow;width:50%;font-weight:bold;'><b>N.B: This is a system generated mail, Please do not reply.</b></span>";
                        }

                    }
                    else if (request.User_Group_ID == "SYSADMIN")
                    {
                        if (request.Action == "Reject")
                        {
                            mail.CC.Add(new MailAddress(row["VP_MAIL_ID"]?.ToString()));
                            mail.CC.Add(new MailAddress(row["BM_MAIL_ID"]?.ToString()));
                            mail.To.Add(new MailAddress(row["SO_MAIL_ID"]?.ToString()));
                            mail.CC.Add(new MailAddress(row["ASM_MAIL_ID"]?.ToString()));
                            mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));
                            mail.CC.Add(new MailAddress("saikat.mondal@biskfarm.com"));

                            mail.Body =
                            "Dear Sir," +
                            "<span></span>" +
                            "<p>Mr. " + row["VP_NAME"]?.ToString() + " has " + request.Action + "ed a RDS/Super (" + rdsName + ").  You are requested to check and Resubmit the RDS for further processing.</p>" +
                            "<br/><p>Please find the below link:- </p>" +
                            "<a href=https://analytics.biskfarm.com target=_blank><button style=\"background-color: #007BFF; color: white; border: none; padding: 12px 24px; font-size: 16px; border-radius: 8px; cursor: pointer; box-shadow: 0 4px 6px rgba(0, 123, 255, 0.2); transition: background-color 0.3s ease, transform 0.2s ease;\">Click Here</button></a>" +
                            "<br />" +
                            "<br />" +
                            "<span style='color:red; background-color:yellow;width:50%;font-weight:bold;'><b>N.B: This is a system generated mail, Please do not reply.</b></span>";
                        }
                        else if (request.Action == "Approve")
                        {
                            mail.To.Add(new MailAddress(row["BM_MAIL_ID"]?.ToString()));
                            mail.CC.Add(new MailAddress(row["SO_MAIL_ID"]?.ToString()));
                            mail.CC.Add(new MailAddress(row["VP_MAIL_ID"]?.ToString()));
                            mail.CC.Add(new MailAddress(row["ASM_MAIL_ID"]?.ToString()));
                            mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));
                            mail.CC.Add(new MailAddress("saikat.mondal@biskfarm.com"));
                            if (request._channel_Type == "SUPER")
                            {
                                mail.To.Add(new MailAddress("p_accounts@biskfarm.com"));
                            }

                            mail.Body =
                            "Dear Sir," +
                            "<span></span>";
                            if (request._channel_Type == "SUPER")
                            {
                                mail.Body += "<p>Mr. " + row["VP_NAME"]?.ToString() + " has " + request.Action + "d a RDS/Super (" + rdsName + "). Now, Please contact to concerned MIS Person for further Process.</p>";
                            }
                            else
                            {
                                mail.Body += "<p>Mr. " + row["VP_NAME"]?.ToString() + " has " + request.Action + "d a RDS/Super (" + rdsName + "). Now, Please wait for ROI Approval from HOS.</p>";
                            }
                            mail.Body += "<br><p>Please find the below link:- </p>" +
                                "<a href=https://analytics.biskfarm.com target=\"_blank\" style=\"background-color: #007BFF; color: white; border: none; padding: 12px 24px; font-size: 16px; border-radius: 8px; cursor: pointer; box-shadow: 0 4px 6px rgba(0, 123, 255, 0.2); transition: background-color 0.3s ease, transform 0.2s ease;\">Click Here</a>" +
                                "<br />" +
                                "<br />" +
                                "<span style='color:red; background-color:yellow;width:50%;font-weight:bold;'><b>N.B: This is a system generated mail, Please do not reply.</b></span>";
                        }
                    }
                    mail.From = new MailAddress(_smtpSettings.SenderEmail, "RDS Onboarding - New RDS Appoinment Request", System.Text.Encoding.UTF8);
                    mail.Subject = "RDS Onboarding Auto-Mailer!!!";
                }
                else if (request.PageType == "RDSBusinessProposal")
                {
                    if (request.User_Group_ID == "SO")
                    {
                        if (request.Action == "Edit")
                        {
                            mail.CC.Add(new MailAddress(row["SO_MAIL_ID"]?.ToString()));
                            mail.To.Add(new MailAddress(row["BM_MAIL_ID"]?.ToString()));
                            mail.CC.Add(new MailAddress(row["ASM_MAIL_ID"]?.ToString()));
                            //mail.To.Add(new MailAddress("saikat.mondal@biskfarm.com"));
                            mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));
                            mail.CC.Add(new MailAddress("saikat.mondal@biskfarm.com"));

                            mail.Body =
                            "Dear Sir," +
                            "<span></span>" +
                            "<p>Mr. " + row["SO_NAME"]?.ToString() + " have edited a new RDS/Super (" + rdsName + "). You are requested to check and Approve the RDS/Super for further processing.</p>" +
                            "<br/><p>Please find the below link:- </p>" +
                            "<a href=https://analytics.biskfarm.com target=\"_blank\" style=\"background-color: #007BFF; color: white; border: none; padding: 12px 24px; font-size: 16px; border-radius: 8px; cursor: pointer; box-shadow: 0 4px 6px rgba(0, 123, 255, 0.2); transition: background-color 0.3s ease, transform 0.2s ease;\">Click Here</a>" +
                            "<br />" +
                            "<br />" +
                            "<span style='color:red; background-color:yellow;width:50%;font-weight:bold;'><b>N.B: This is a system generated mail, Please do not reply.</b></span>";
                        }
                        else if (request.Action == "Create")
                        {
                            //mail.To.Add(new MailAddress(row["BM_MAIL_ID"]?.ToString()));
                            //mail.CC.Add(new MailAddress(row["SO_MAIL_ID"]?.ToString()));
                            //mail.CC.Add(new MailAddress(row["ASM_MAIL_ID"]?.ToString()));
                            mail.To.Add(new MailAddress("saikat.mondal@biskfarm.com"));
                            mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));
                            //mail.CC.Add(new MailAddress("saikat.mondal@biskfarm.com"));

                            mail.Body =
                            "Dear Sir," +
                            "<span></span>" +
                            "SO Mr. " + row["SO_NAME"]?.ToString() + " has onboarded a RDS/Super (" + rdsName + "). You are requested to check and Approve the RDS/Super for further processing</p>." +
                            "<br><p>Please find the below link:- </p>" +
                            "<a href=https://analytics.biskfarm.com target=_blank><button style=\"background-color: #007BFF; color: white; border: none; padding: 12px 24px; font-size: 16px; border-radius: 8px; cursor: pointer; box-shadow: 0 4px 6px rgba(0, 123, 255, 0.2); transition: background-color 0.3s ease, transform 0.2s ease;\">Click Here</button></a>" +
                            "<br />" +
                            "<br />" +
                            "<span style='color:red; background-color:yellow;width:50%;font-weight:bold;'><b>N.B: This is a system generated mail, Please do not reply.</b></span>";
                        }

                    }
                    else if (request.User_Group_ID == "BM")
                    {
                        if (request.Action == "Reject")
                        {
                            //mail.CC.Add(new MailAddress(row["BM_MAIL_ID"]?.ToString()));
                            //mail.To.Add(new MailAddress(row["SO_MAIL_ID"]?.ToString()));
                            //mail.CC.Add(new MailAddress(row["ASM_MAIL_ID"]?.ToString()));
                            mail.To.Add(new MailAddress("saikat.mondal@biskfarm.com"));
                            mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));
                            //mail.CC.Add(new MailAddress("saikat.mondal@biskfarm.com"));

                            mail.Body =
                            "Dear Sir," +
                            "<span></span>" +
                            "<p>Mr. " + row["BM_NAME"]?.ToString() + " has " + request.Action + "ed RDS/Super (" + rdsName + "). This is a request to the concerned SO to check and Approve the RDS/Super for further processing.</p>" +
                            "<br/><p>Please find the below link:- </p>" +
                            "<a href=https://analytics.biskfarm.com target=_blank><button style=\"background-color: #007BFF; color: white; border: none; padding: 12px 24px; font-size: 16px; border-radius: 8px; cursor: pointer; box-shadow: 0 4px 6px rgba(0, 123, 255, 0.2); transition: background-color 0.3s ease, transform 0.2s ease;\">Click Here</button></a>" +
                            "<br />" +
                            "<br />" +
                            "<span style='color:red; background-color:yellow;width:50%;font-weight:bold;'><b>N.B: This is a system generated mail, Please do not reply.</b></span>";
                        }
                        else if (request.Action == "Approve")
                        {
                            //mail.CC.Add(new MailAddress(row["BM_MAIL_ID"]?.ToString()));
                            //mail.CC.Add(new MailAddress(row["SO_MAIL_ID"]?.ToString()));
                            //mail.To.Add(new MailAddress(row["VP_MAIL_ID"]?.ToString()));
                            //mail.CC.Add(new MailAddress(row["ASM_MAIL_ID"]?.ToString()));
                            mail.To.Add(new MailAddress("saikat.mondal@biskfarm.com"));
                            mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));
                            //mail.CC.Add(new MailAddress("saikat.mondal@biskfarm.com"));

                            mail.Body =
                            "Dear Sir," +
                            "<span></span>" +
                            "<p>Mr. " + row["BM_NAME"]?.ToString() + " has " + request.Action + "d RDS/Super (" + rdsName + ").  You are requested to check and Approve the RDS/Super for further processing.</p>" +
                            "<br><p>Please find the below link:- </p>" +
                            "<a href=https://analytics.biskfarm.com target=_blank><button style=\"background-color: #007BFF; color: white; border: none; padding: 12px 24px; font-size: 16px; border-radius: 8px; cursor: pointer; box-shadow: 0 4px 6px rgba(0, 123, 255, 0.2); transition: background-color 0.3s ease, transform 0.2s ease;\">Click Here</button></a>" +
                            "<br />" +
                            "<br />" +
                            "<span style='color:red; background-color:yellow;width:50%;font-weight:bold;'><b>N.B: This is a system generated mail, Please do not reply.</b></span>";
                        }

                    }
                    else if (request.User_Group_ID == "SYSADMIN")
                    {
                        if (request.Action == "Reject")
                        {
                            //mail.CC.Add(new MailAddress(row["VP_MAIL_ID"]?.ToString()));
                            //mail.CC.Add(new MailAddress(row["BM_MAIL_ID"]?.ToString()));
                            //mail.To.Add(new MailAddress(row["SO_MAIL_ID"]?.ToString()));
                            //mail.CC.Add(new MailAddress(row["ASM_MAIL_ID"]?.ToString()));
                            mail.To.Add(new MailAddress("saikat.mondal@biskfarm.com"));
                            mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));
                            //mail.CC.Add(new MailAddress("saikat.mondal@biskfarm.com"));

                            mail.Body =
                            "Dear Sir," +
                            "<span></span>" +
                            "<p>Mr. " + row["VP_NAME"]?.ToString() + " has " + request.Action + "ed a RDS/Super (" + rdsName + ").  You are requested to check and Resubmit the RDS/Super for further processing.</p>" +
                            "<br/><p>Please find the below link:- </p>" +
                            "<a href=https://analytics.biskfarm.com target=_blank><button style=\"background-color: #007BFF; color: white; border: none; padding: 12px 24px; font-size: 16px; border-radius: 8px; cursor: pointer; box-shadow: 0 4px 6px rgba(0, 123, 255, 0.2); transition: background-color 0.3s ease, transform 0.2s ease;\">Click Here</button></a>" +
                            "<br />" +
                            "<br />" +
                            "<span style='color:red; background-color:yellow;width:50%;font-weight:bold;'><b>N.B: This is a system generated mail, Please do not reply.</b></span>";
                        }
                        else if (request.Action == "Approve")
                        {
                            mail.CC.Add(new MailAddress(row["BM_MAIL_ID"]?.ToString()));
                            mail.To.Add(new MailAddress(row["SO_MAIL_ID"]?.ToString()));
                            mail.CC.Add(new MailAddress(row["VP_MAIL_ID"]?.ToString()));
                            mail.CC.Add(new MailAddress(row["ASM_MAIL_ID"]?.ToString()));
                            //mail.To.Add(new MailAddress("saikat.mondal@biskfarm.com"));
                            mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));
                            mail.CC.Add(new MailAddress("saikat.mondal@biskfarm.com"));
                            mail.To.Add(new MailAddress("p_accounts@biskfarm.com"));

                            mail.Body =
                            "Dear Sir," +
                            "<span></span>" +
                            "<p>Mr. " + row["VP_NAME"]?.ToString() + " has " + request.Action + "d a RDS/Super (" + rdsName + "). Now, Please contact to concerned MIS Person for further Process.</p>" +
                            "<br><p>Please find the below link:- </p>" +
                            "<a href=https://analytics.biskfarm.com target=\"_blank\" style=\"background-color: #007BFF; color: white; border: none; padding: 12px 24px; font-size: 16px; border-radius: 8px; cursor: pointer; box-shadow: 0 4px 6px rgba(0, 123, 255, 0.2); transition: background-color 0.3s ease, transform 0.2s ease;\">Click Here</a>" +
                            "<br />" +
                            "<br />" +
                            "<span style='color:red; background-color:yellow;width:50%;font-weight:bold;'><b>N.B: This is a system generated mail, Please do not reply.</b></span>";
                        }

                    }
                    mail.From = new MailAddress(_smtpSettings.SenderEmail, "RDS Onboarding - New RDS Appoinment Request", System.Text.Encoding.UTF8);
                    mail.Subject = "RDS Onboarding Auto-Mailer!!!";
                }
                else if (request.PageType == "DSProfile")
                {
                    if (request.Action == "Create")
                    {
                        string asmId = row["ASM_ID"]?.ToString();

                        var body = await BuildDsPendingMailBodyAsync(asmId);
                        if (body == null)
                            return "No pending requests for this ASM.";

                        mail.CC.Add(new MailAddress(row["ASM_MAIL_ID"]?.ToString()));
                        mail.To.Add(new MailAddress("shaili.mitra@biskfarm.com"));
                        mail.To.Add(new MailAddress("aloke.bera@biskfarm.com"));
                        mail.CC.Add(new MailAddress("saikat.mondal@biskfarm.com"));
                        mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));
                        mail.CC.Add(new MailAddress("sougata.das@biskfarm.com"));

                        //mail.To.Add(new MailAddress("saikat.mondal@biskfarm.com"));

                        //mail.To.Add(new MailAddress("saikat.mondal@biskfarm.com"));
                        //mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));

                        mail.Body = body;
                        mail.From = new MailAddress(_smtpSettings.SenderEmail, "DS Onboarding - Approval Request", Encoding.UTF8);
                        mail.Subject = "Action Required: Approval Pending (ASM ID - " + asmId + ") (DS Onboarding)";
                    }
                    else if (request.Action == "Edit")
                    {
                        // same as Create for now — reuse the same body
                    }
                }

                else if (request.PageType == "ISRProfile")
                {
                    if (request.Action == "Create")
                    {
                        string asmId = row["ASM_ID"]?.ToString();

                        var body = await BuildDsPendingMailIsrSiBodyAsync(asmId, "ISR");
                        if (body == null)
                            return "No pending requests for this ASM.";

                        mail.To.Add(new MailAddress("aloke.bera@biskfarm.com"));
                        mail.To.Add(new MailAddress("shaili.mitra@biskfarm.com"));
                        mail.CC.Add(new MailAddress(row["ASM_MAIL_ID"]?.ToString()));
                        mail.CC.Add(new MailAddress("saikat.mondal@biskfarm.com"));
                        mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));
                        mail.CC.Add(new MailAddress("sougata.das@biskfarm.com"));

                        mail.To.Add(new MailAddress("saikat.mondal@biskfarm.com"));
                        mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));

                        mail.Body = body;
                        mail.From = new MailAddress(_smtpSettings.SenderEmail, "ISR Onboarding - Approval Request", Encoding.UTF8);
                        mail.Subject = "Action Required: Approval Pending (ASM ID - " + asmId + ") (ISR Onboarding)";
                    }
                    else if (request.Action == "Edit")
                    {
                        // same as Create for now — reuse the same body
                    }
                }

                else if (request.PageType == "SIProfile")
                {
                    if (request.Action == "Create")
                    {
                        string asmId = row["ASM_ID"]?.ToString();

                        var body = await BuildDsPendingMailIsrSiBodyAsync(asmId, "SI");
                        if (body == null)
                            return "No pending requests for this ASM.";
                        //mail.To.Add(new MailAddress(row["MIS_MAIL_ID"]?.ToString()));
                        mail.To.Add(new MailAddress("aloke.bera@biskfarm.com"));
                        mail.To.Add(new MailAddress("shaili.mitra@biskfarm.com"));
                        mail.CC.Add(new MailAddress(row["ASM_MAIL_ID"]?.ToString()));
                        mail.CC.Add(new MailAddress("saikat.mondal@biskfarm.com"));
                        mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));
                        mail.CC.Add(new MailAddress("sougata.das@biskfarm.com"));

                        //mail.To.Add(new MailAddress("saikat.mondal@biskfarm.com"));
                        //mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));

                        mail.Body = body;
                        mail.From = new MailAddress(_smtpSettings.SenderEmail, "SI Onboarding - Approval Request", Encoding.UTF8);
                        mail.Subject = "Action Required: Approval Pending (ASM ID - " + asmId + ") (SI Onboarding)";
                    }
                    else if (request.Action == "Edit")
                    {
                        // same as Create for now — reuse the same body
                    }
                }



                mail.SubjectEncoding = Encoding.UTF8;
                mail.IsBodyHtml = true;
                mail.Priority = MailPriority.High;

                using var client = new SmtpClient(_smtpSettings.Host, _smtpSettings.Port)
                {
                    UseDefaultCredentials = false,
                    Credentials = new NetworkCredential(_smtpSettings.Username, _smtpSettings.Password),
                    EnableSsl = _smtpSettings.EnableSsl,
                    DeliveryMethod = SmtpDeliveryMethod.Network,
                    Timeout = 100000
                };
                Disable_CertificateValidation();

                await client.SendMailAsync(mail);
                retValue = "OK";
            }
            catch (Exception ex)
            {
                _commonRepository.addSysLog(new SST2_sysLog()
                {
                    Message = ex.Message,
                    StackTrace = ex.StackTrace
                });
                retValue = ex.Message;
            }

            return retValue;
        }
        //APPROVE_REJECT
        public async Task<string> SendMailNotificationAsyncDsApproveReject(ApproveRejectResult request)
        {
            var retValue = "";

            try
            {
                if (request == null ||
                    (request.DsRows.Count == 0 && request.RouteRows.Count == 0 && request.VisitRows.Count == 0))
                    return "No data to send";

                // ---------------- User type (MIS / MDM) ----------------
                // Read AFTER the null check, otherwise request.UserType throws when request is null
                string usrType = (request.UserType ?? "").Trim().ToUpperInvariant();

                string actionBy = usrType switch
                {
                    "MIS" => "MIS",
                    "MDM" => "MDM",
                    _ => ""
                };

                if (actionBy == "")
                    return "Invalid user type. Expected MIS or MDM";

                // ---------------- Approve / Reject ----------------
                // Approve / Reject is the same for every row in one call
                string rawStatus = request.DsRows.Select(r => r.ApproveStatus)
                    .Concat(request.RouteRows.Select(r => r.ApproveStatus))
                    .Concat(request.VisitRows.Select(r => r.ApproveStatus))
                    .FirstOrDefault(s => !string.IsNullOrWhiteSpace(s)) ?? "";

                bool isApproved = rawStatus.Trim().Equals("APPROVED", StringComparison.OrdinalIgnoreCase);

                string statusText = isApproved ? "Approved" : "Rejected";
                string statusIcon = isApproved ? "&#10004;" : "&#10006;";   // ✔ / ✖
                string statusColor = isApproved ? "#16a34a" : "#dc2626";     // text / border
                string statusBg = isApproved ? "#dcfce7" : "#fee2e2";     // light background

                // e.g. "Approved by MIS", "Rejected by MDM"
                string statusWithUser = $"{statusText} by {actionBy}";
                string actionDate = DateTime.Now.ToString("dd-MMM-yyyy hh:mm tt");

                // ---------------- ASM mail DataTable (no null/empty, no duplicates) ----------------
                var asmMailTable = new DataTable("AsmMails") { CaseSensitive = false };
                var mailCol = asmMailTable.Columns.Add("MailId", typeof(string));
                mailCol.AllowDBNull = false;
                asmMailTable.PrimaryKey = new[] { mailCol };

                void AddMailId(string? mailId)
                {
                    if (string.IsNullOrWhiteSpace(mailId)) return;

                    foreach (var part in mailId.Split(new[] { ',', ';' }, StringSplitOptions.RemoveEmptyEntries))
                    {
                        var id = part.Trim();
                        if (id.Length == 0) continue;
                        if (!MailAddress.TryCreate(id, out _)) continue;      // skip invalid format
                        if (asmMailTable.Rows.Find(id) != null) continue;     // skip duplicate

                        asmMailTable.Rows.Add(id);
                    }
                }

                foreach (var r in request.DsRows) AddMailId(r.ASM_MAIL);
                foreach (var r in request.RouteRows) AddMailId(r.ASM_MAIL);
                foreach (var r in request.VisitRows) AddMailId(r.ASM_MAIL);

                var masterNames = new List<string>();
                if (request.DsRows.Count > 0) masterNames.Add("DS MASTER");
                if (request.RouteRows.Count > 0) masterNames.Add("ROUTE MASTER");
                if (request.VisitRows.Count > 0) masterNames.Add("ROUTE VISIT MASTER");

                string masterText = string.Join(" / ", masterNames);

                // ---------------- Sections: title, headers, rows ----------------
                // "Action By" and "Status" are always the last two columns
                var sections = new List<(string Title, string[] Headers, List<object?[]> Rows)>
                {
                    ("DS Master",
                        new[] { "Zone/State", "BM", "ASM", "SO", "RDS ID", "RDS Name", "DS ID", "DS Name", "Type", "Action By", "Status" },
                        request.DsRows.Select(r => new object?[]
                            { r.ZoneState, r.BmName, r.AsmName, r.SoName, r.RdsId, r.RdsName, r.DsId, r.DsName, r.Type, actionBy, statusText }).ToList()),

                    ("Route Master",
                        new[] { "Zone/State", "BM", "ASM", "SO", "RDS ID", "RDS Name", "Route ID", "Route Name", "Type", "Action By", "Status" },
                        request.RouteRows.Select(r => new object?[]
                            { r.ZoneState, r.BmName, r.AsmName, r.SoName, r.RdsId, r.RdsName, r.RouteId, r.RouteName, r.Type, actionBy, statusText }).ToList()),

                    ("Route Visit Master",
                        new[] { "Zone/State", "BM", "ASM", "SO", "RDS ID", "RDS Name", "DS Code", "Type", "Action By", "Status" },
                        request.VisitRows.Select(r => new object?[]
                            { r.ZoneState, r.BmName, r.AsmName, r.SoName, r.RdsId, r.RdsName, r.DsCode, r.Type, actionBy, statusText }).ToList())
                };

                var sb = new StringBuilder();
                sb.Append("<html><body style='font-family:Arial; font-size:12px;'>");

                // ---------- Test mail notice (remove before going live) ----------
                //sb.Append("<div style='background-color:#fef3c7; border:1px solid #f59e0b; color:#92400e; padding:10px; margin-bottom:16px; font-weight:bold;'>");
                //sb.Append("⚠ Please don't panic. This is a test email for development purposes only. Please ignore this mail.");
                //sb.Append("</div>");
                sb.Append(BuildDsPendingMailTestBodyAsync());

                // ---------------- Remarks (optional) ----------------
                string remarks = request.Remarks?.Trim() ?? "";
                bool hasRemarks = remarks.Length > 0;

                sb.Append("Dear Sir,<br><br>");
                if (isApproved)
                {
                    sb.Append($"The following request(s) have been <b style='color:{statusColor};'>{statusWithUser}</b> in DS Onboarding" +
                              (actionBy == "MDM" ? " and the data has been <b>updated in the master</b>." : ".") + "<br><br>");
                }
                else
                {
                    sb.Append($"The following request(s) have been <b style='color:{statusColor};'>{statusWithUser}</b> in DS Onboarding. " +
                              (hasRemarks ? "Please refer to the remarks below, " : "Please ") +
                              "review the details and resubmit if required.<br><br>");
                }

                // ---------- Status banner: Approved / Rejected + MIS / MDM ----------
                sb.Append($"<table cellpadding='8' cellspacing='0' style='border-collapse:collapse; margin-bottom:16px; " +
                          $"background-color:{statusBg}; border-left:5px solid {statusColor}; font-size:13px;'>");
                sb.Append($"<tr><td style='color:{statusColor}; font-size:16px; font-weight:bold;'>{statusIcon} {statusText.ToUpper()}</td></tr>");
                sb.Append($"<tr><td><b>Action Taken By:</b> {WebUtility.HtmlEncode(actionBy)} Team</td></tr>");
                sb.Append($"<tr><td><b>Action Date:</b> {actionDate}</td></tr>");
                sb.Append("</table>");

                // ---------- MIS / MDM Remarks (only if provided) ----------
                if (hasRemarks)
                {
                    // Encode for safety, keep the user's line breaks
                    string remarksHtml = WebUtility.HtmlEncode(remarks)
                        .Replace("\r\n", "<br>")
                        .Replace("\n", "<br>");

                    sb.Append("<table cellpadding='8' cellspacing='0' style='border-collapse:collapse; margin-bottom:16px; " +
                              "background-color:#f1f5f9; border-left:5px solid #475569; font-size:13px; max-width:800px;'>");
                    sb.Append($"<tr><td style='font-weight:bold; color:#334155;'>{actionBy} Remarks:</td></tr>");
                    sb.Append($"<tr><td style='color:#0f172a;'>{remarksHtml}</td></tr>");
                    sb.Append("</table>");
                }

                // ---------- DS Login details (MDM approve + DS Master rows only) ----------
                // User ID  = "DS" + DS_ID   (e.g. DS1234)
                // Password = DS_ID          (e.g. 1234)
                // DsRows is filled only when DataType = 0, so a non-empty list means DS Master
                var dsLogins = (isApproved && actionBy == "MDM" && request.DsRows.Count > 0)
                    ? request.DsRows
                        .Where(r => r.DsId != null && !string.IsNullOrWhiteSpace(r.DsId.ToString()))
                        .GroupBy(r => r.DsId!.ToString()!.Trim())
                        .Select(g => g.First())
                        .ToList()
                    : new();

                if (dsLogins.Count > 0)
                {
                    sb.Append("<table cellpadding='8' cellspacing='0' style='border-collapse:collapse; margin-bottom:16px; " +
                              "background-color:#eff6ff; border-left:5px solid #2563eb; font-size:13px; max-width:800px;'>");
                    sb.Append("<tr><td style='font-weight:bold; color:#1d4ed8;'>&#128273; DS LOGIN DETAILS</td></tr>");
                    sb.Append("<tr><td>");
                    sb.Append("<table border='1' cellpadding='5' cellspacing='0' style='border-collapse:collapse; font-size:12px; background-color:#ffffff;'>");
                    sb.Append("<tr style='background-color:#bfdbfe;'>" +
                              "<th style='text-align:left;'>DS ID</th>" +
                              "<th style='text-align:left;'>DS Name</th>" +
                              "<th style='text-align:left;'>User ID</th>" +
                              "<th style='text-align:left;'>Password</th></tr>");

                    foreach (var r in dsLogins)
                    {
                        string dsId = r.DsId!.ToString()!.Trim();   // e.g. 1234
                        string rdsId = r.RdsId!.ToString()!.Trim();   // e.g. 1234
                        string loginId = $"DS{rdsId}{dsId}";               // e.g. DS1234
                        string password = "12345";                     // e.g. 1234

                        sb.Append("<tr>" +
                                  $"<td>{WebUtility.HtmlEncode(dsId)}</td>" +
                                  $"<td>{WebUtility.HtmlEncode(r.DsName ?? "")}</td>" +
                                  $"<td><b>{WebUtility.HtmlEncode(loginId)}</b></td>" +
                                  $"<td><b>{WebUtility.HtmlEncode(password)}</b></td>" +
                                  "</tr>");
                    }

                    sb.Append("</table>");
                    sb.Append("</td></tr>");
                    sb.Append("<tr><td style='color:#b91c1c;'>Please change the password after the first login.</td></tr>");
                    sb.Append("</table>");
                }

                // ---------- Edit window message (reject only, from SP AllowRows result set) ----------
                var allowRows = request.AllowRows ?? new List<DsAllowRow>();
                if (!isApproved && allowRows.Count > 0)
                {
                    var fromTime = allowRows.Where(a => a.ALLOW_DT_TIME_FROM.HasValue).Select(a => a.ALLOW_DT_TIME_FROM!.Value).DefaultIfEmpty(DateTime.Now).Min();
                    var toTime = allowRows.Where(a => a.ALLOW_DT_TIME_TO.HasValue).Select(a => a.ALLOW_DT_TIME_TO!.Value).DefaultIfEmpty(DateTime.Now.AddHours(48)).Max();

                    // What the ASM can do again (matches the flags set in ds_isr_allow_update; Route Visit is always opened)
                    var editTypes = new List<string>();
                    if (allowRows.Any(a => a.ALLOW_EDIT_PROFILE == true)) editTypes.Add("DS Profile / Information");
                    if (allowRows.Any(a => a.ALLOW_EDIT_ROUTE == true)) editTypes.Add("Route (edit or add new)");
                    if (allowRows.Any(a => a.ALLOW_EDIT_VISIT == true)) editTypes.Add("Route Visit");
                    string editText = editTypes.Count > 0 ? string.Join(", ", editTypes) : "the rejected data";

                    sb.Append("<table cellpadding='8' cellspacing='0' style='border-collapse:collapse; margin-bottom:16px; " +
                              "background-color:#fef3c7; border-left:5px solid #d97706; font-size:13px; max-width:800px;'>");
                    sb.Append($"<tr><td>&#9998; You can edit <b>{WebUtility.HtmlEncode(editText)}</b> and resubmit between " +
                              $"<b>{fromTime:dd-MMM-yyyy hh:mm tt}</b> and <b>{toTime:dd-MMM-yyyy hh:mm tt}</b> (48 hours). " +
                              "After this time editing will be closed.</td></tr>");
                    sb.Append("</table>");
                }

                foreach (var section in sections)
                {
                    if (section.Rows.Count == 0) continue;

                    sb.Append($"<b>{WebUtility.HtmlEncode(section.Title)}</b> ({section.Rows.Count})<br>");
                    sb.Append("<table border='1' cellpadding='5' cellspacing='0' style='border-collapse:collapse; font-size:12px; margin-bottom:16px;'>");

                    sb.Append("<tr style='background-color:#facc15;'>");
                    foreach (var header in section.Headers)
                        sb.Append($"<th style='text-align:left;'>{WebUtility.HtmlEncode(header)}</th>");
                    sb.Append("</tr>");

                    foreach (var row in section.Rows)
                    {
                        sb.Append("<tr>");
                        for (int i = 0; i < row.Length; i++)
                        {
                            string value = WebUtility.HtmlEncode(row[i]?.ToString() ?? "");

                            if (i == row.Length - 1)
                            {
                                // Status column: coloured badge with icon
                                sb.Append($"<td style='background-color:{statusBg}; color:{statusColor}; font-weight:bold;'>{statusIcon} {value}</td>");
                            }
                            else if (i == row.Length - 2)
                            {
                                // Action By column (MIS / MDM)
                                sb.Append($"<td style='font-weight:bold;'>{value}</td>");
                            }
                            else
                            {
                                sb.Append($"<td>{value}</td>");
                            }
                        }
                        sb.Append("</tr>");
                    }

                    sb.Append("</table>");
                }

                sb.Append("<p>Please find the below link:- </p>");
                sb.Append("<a href=https://analytics.biskfarm.com target=\"_blank\" style=\"background-color: #007BFF; color: white; border: none; padding: 12px 24px; font-size: 16px; border-radius: 8px; cursor: pointer; box-shadow: 0 4px 6px rgba(0, 123, 255, 0.2); transition: background-color 0.3s ease, transform 0.2s ease;\">Click Here</a>");
                sb.Append("<br /><br />");
                sb.Append("<span style='color:red; background-color:yellow;width:50%;font-weight:bold;'><b>N.B: This is a system generated mail, Please do not reply.</b></span>");
                sb.Append("</body></html>");

                using var mail = new MailMessage();

                // ---------------- Recipients from DataTable ----------------
                //Live
                foreach (DataRow row in asmMailTable.Rows)
                    mail.To.Add(new MailAddress(row["MailId"].ToString()!));

                if (mail.To.Count == 0)
                    return "No valid ASM mail id found";
                mail.To.Add("anirban.bera@biskfarm.com");
                mail.To.Add("kabirul.islam@biskfarm.com");
                mail.To.Add("sougata.das@biskfarm.com");
                //live

                // Testing recipients
                //mail.To.Add(new MailAddress("saikat.mondal@biskfarm.com"));
                //mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));

                // e.g. "DS ONBOARDING || DS MASTER || APPROVED || MDM"
                mail.From = new MailAddress(_smtpSettings.SenderEmail, "DS ONBOARDING || " + masterText + " || " + statusText.ToUpper() + " || " + actionBy, Encoding.UTF8);
                mail.Subject = $"DS ONBOARDING || {masterText} || {statusText.ToUpper()} || {actionBy}";
                mail.Body = sb.ToString();

                mail.BodyEncoding = Encoding.UTF8;
                mail.SubjectEncoding = Encoding.UTF8;
                mail.IsBodyHtml = true;
                mail.Priority = MailPriority.High;

                using var client = new SmtpClient(_smtpSettings.Host, _smtpSettings.Port)
                {
                    UseDefaultCredentials = false,
                    Credentials = new NetworkCredential(_smtpSettings.Username, _smtpSettings.Password),
                    EnableSsl = _smtpSettings.EnableSsl,
                    DeliveryMethod = SmtpDeliveryMethod.Network,
                    Timeout = 100000
                };
                Disable_CertificateValidation();

                await client.SendMailAsync(mail);
                retValue = "OK";
            }
            catch (Exception ex)
            {
                _commonRepository.addSysLog(new SST2_sysLog()
                {
                    Message = ex.Message,
                    StackTrace = ex.StackTrace
                });
                retValue = ex.Message;
            }

            return retValue;
        }
        //ISR MIS
        public async Task<string> IsrOnboardingFinalSubmit(IsrSiOnboardingSubmitResult request)
        {
            var retValue = "";
            try
            {
                if (request == null ||
                    (request.IsrRows.Count == 0 && request.RouteRows.Count == 0 && request.VisitRows.Count == 0))
                    return "No data to send";

                // ---------------- Remarks (optional) ----------------
                string remarks = request.Remarks?.Trim() ?? "";
                bool hasRemarks = remarks.Length > 0;

                // ---------------- User type: ISR or SI ----------------
                string userType = string.Equals(request.UserType?.Trim(), "ISR", StringComparison.OrdinalIgnoreCase)
                    ? "ISR"
                    : "SI";

                // ---------------- Status by action ----------------
                // null = submitted by ASM (pending), 1 = approved by MIS, 2 = rejected by MIS
                byte? action = request.Action;

                var (statusText, statusIcon, statusColor, statusBg) = action switch
                {
                    1 => ("Approved", "&#9989;", "#15803d", "#dcfce7"),   // ✅ green
                    2 => ("Rejected", "&#10060;", "#b91c1c", "#fee2e2"),  // ❌ red
                    _ => ("Pending Approval", "&#9203;", "#b45309", "#fef3c7") // ⏳ amber
                };

                bool isSubmit = action is not (1 or 2);
                string actionBy = isSubmit ? "ASM" : "MIS";
                string actionByHeader = isSubmit ? "Submitted By" : $"{statusText} By";
                string actionDate = DateTime.Now.ToString("dd-MMM-yyyy hh:mm tt");

                // ASM ID from any section, not only the master rows
                int? asmIdValue = request.IsrRows.Select(r => r.ASM_ID)
                     .Concat(request.RouteRows.Select(r => r.ASM_ID))
                     .Concat(request.VisitRows.Select(r => r.ASM_ID))
                     .FirstOrDefault(id => id.HasValue && id > 0);

                string asmId = asmIdValue?.ToString() ?? "";
                string asmIdHtml = WebUtility.HtmlEncode(asmId);

                // ---------------- ASM mail DataTable (no null/empty, no duplicates) ----------------
                var asmMailTable = new DataTable("AsmMails") { CaseSensitive = false };
                var mailCol = asmMailTable.Columns.Add("MailId", typeof(string));
                mailCol.AllowDBNull = false;
                asmMailTable.PrimaryKey = new[] { mailCol };

                void AddMailId(string? mailId)
                {
                    if (string.IsNullOrWhiteSpace(mailId)) return;

                    foreach (var part in mailId.Split(new[] { ',', ';' }, StringSplitOptions.RemoveEmptyEntries))
                    {
                        var id = part.Trim();
                        if (id.Length == 0) continue;
                        if (!MailAddress.TryCreate(id, out _)) continue;      // skip invalid format
                        if (asmMailTable.Rows.Find(id) != null) continue;     // skip duplicate

                        asmMailTable.Rows.Add(id);
                    }
                }

                foreach (var r in request.IsrRows) AddMailId(r.ASM_MAIL);
                foreach (var r in request.RouteRows) AddMailId(r.ASM_MAIL);
                foreach (var r in request.VisitRows) AddMailId(r.ASM_MAIL);

                var masterNames = new List<string>();
                if (request.IsrRows.Count > 0) masterNames.Add($"{userType} MASTER");
                if (request.RouteRows.Count > 0) masterNames.Add("ROUTE MASTER");
                if (request.VisitRows.Count > 0) masterNames.Add($"{userType} VISIT MASTER");

                string masterText = string.Join(" / ", masterNames);

                // ---------------- Sections: title, headers, rows ----------------
                // "Submitted By / Approved By / Rejected By" and "Status" are always the last two columns
                var sections = new List<(string Title, string[] Headers, List<object?[]> Rows)>
{
    ($"{userType} Master",
        new[] { "Zone/State", "BM", "ASM", $"{userType} ID", $"{userType} Name", "Type", actionByHeader, "Status" },
        request.IsrRows.Select(r => new object?[]
            { r.ZoneState, r.BmName, r.AsmName, r.IsrId, r.IsrName, r.Type, actionBy, statusText }).ToList()),

    ("Route Master",
        new[] { "Zone/State", "BM", "ASM", "SO", "RDS ID", "RDS Name", "Route ID", "Route Name", "Type", actionByHeader, "Status" },
        request.RouteRows.Select(r => new object?[]
            { r.ZoneState, r.BmName, r.AsmName, r.SoName, r.RdsId, r.RdsName, r.RouteId, r.RouteName, r.Type, actionBy, statusText }).ToList()),

    ($"{userType} Visit Master",
        new[] { "Zone/State", "BM", "ASM", "SO", "RDS ID", "RDS Name", $"{userType} Code", "Week 1", "Week 2", "Week 3", "Week 4", "Type", actionByHeader, "Status" },
        request.VisitRows.Select(r => new object?[]
            { r.ZoneState, r.BmName, r.AsmName, r.SoName, r.RdsId, r.RdsName, r.IsrCode, r.ROUTE_CODE_W1, r.ROUTE_CODE_W2, r.ROUTE_CODE_W3, r.ROUTE_CODE_W4, r.Type, actionBy, statusText }).ToList())
};

                var sb = new StringBuilder();

                //sb.Append("<div style='background-color:#fef3c7; border:1px solid #f59e0b; color:#92400e; padding:10px; margin-bottom:16px; font-weight:bold;'>");
                //sb.Append("⚠ Please don't panic. This is a test email for development purposes only. Please ignore this mail.");
                //sb.Append("</div>");
                sb.Append(BuildDsPendingMailTestBodyAsync());

                sb.Append("<html><body style='font-family:Arial; font-size:12px;'>");

                sb.Append("Dear Sir,<br><br>");

                // ---------- Body text by action ----------
                switch (action)
                {
                    case 1:
                        sb.Append($"The following {userType} Onboarding request(s) submitted by ASM (ID - {asmIdHtml}) " +
                                  $"have been <b style='color:{statusColor};'>Approved by MIS</b>.<br><br>");
                        break;

                    case 2:
                        sb.Append($"The following {userType} Onboarding request(s) submitted by ASM (ID - {asmIdHtml}) " +
                                  $"have been <b style='color:{statusColor};'>Rejected by MIS</b>. " +
                                  (hasRemarks ? "Please refer to the remarks below, " : "Please ") +
                                  "review the details and resubmit if required.<br><br>");
                        break;

                    default:
                        sb.Append($"The following {userType} Onboarding request(s) have been <b>submitted by ASM (ID - {asmIdHtml})</b> " +
                                  $"and are <b style='color:{statusColor};'>{statusText}</b>. You are requested to check and Approve for further processing.<br><br>");
                        break;
                }

                // ---------- Status banner ----------
                sb.Append($"<table cellpadding='8' cellspacing='0' style='border-collapse:collapse; margin-bottom:16px; " +
                          $"background-color:{statusBg}; border-left:5px solid {statusColor}; font-size:13px;'>");
                sb.Append($"<tr><td style='color:{statusColor}; font-size:16px; font-weight:bold;'>{statusIcon} {statusText.ToUpper()}</td></tr>");
                sb.Append($"<tr><td><b>Submitted By:</b> ASM (ID - {asmIdHtml})</td></tr>");
                if (!isSubmit)
                    sb.Append($"<tr><td><b>{actionByHeader}:</b> MIS</td></tr>");
                sb.Append($"<tr><td><b>{(isSubmit ? "Submitted On" : $"{statusText} On")}:</b> {actionDate}</td></tr>");
                sb.Append("</table>");

                // ---------- Remarks (only if provided) ----------
                if (hasRemarks)
                {
                    // Encode for safety, keep the user's line breaks
                    string remarksHtml = WebUtility.HtmlEncode(remarks)
                        .Replace("\r\n", "<br>")
                        .Replace("\n", "<br>");

                    sb.Append("<table cellpadding='8' cellspacing='0' style='border-collapse:collapse; margin-bottom:16px; " +
                              "background-color:#f1f5f9; border-left:5px solid #475569; font-size:13px; max-width:800px;'>");
                    sb.Append($"<tr><td style='font-weight:bold; color:#334155;'>{actionBy} Remarks:</td></tr>");
                    sb.Append($"<tr><td style='color:#0f172a;'>{remarksHtml}</td></tr>");
                    sb.Append("</table>");
                }

                // ---------- Edit window message (MIS reject only, from SP result set 4) ----------
                var allowRows = request.AllowRows ?? new List<IsrSiAllowRow>();
                if (action == 2 && allowRows.Count > 0)
                {
                    var fromTime = allowRows.Where(a => a.ALLOW_DT_TIME_FROM.HasValue).Select(a => a.ALLOW_DT_TIME_FROM!.Value).DefaultIfEmpty(DateTime.Now).Min();
                    var toTime = allowRows.Where(a => a.ALLOW_DT_TIME_TO.HasValue).Select(a => a.ALLOW_DT_TIME_TO!.Value).DefaultIfEmpty(DateTime.Now.AddHours(48)).Max();

                    // What the ASM can do again (matches the flags set in ds_isr_allow_update)
                    var editTypes = new List<string>();
                    if (allowRows.Any(a => a.ALLOW_EDIT_PROFILE == true)) editTypes.Add($"{userType} Profile / Information");
                    if (allowRows.Any(a => a.ALLOW_EDIT_ROUTE == true)) editTypes.Add("Route (edit or add new)");
                    if (allowRows.Any(a => a.ALLOW_EDIT_VISIT == true)) editTypes.Add("Route Visit");
                    string editText = editTypes.Count > 0 ? string.Join(", ", editTypes) : "the rejected data";

                    sb.Append("<table cellpadding='8' cellspacing='0' style='border-collapse:collapse; margin-bottom:16px; " +
                              "background-color:#fef3c7; border-left:5px solid #d97706; font-size:13px; max-width:800px;'>");
                    sb.Append($"<tr><td>&#9998; You can edit <b>{WebUtility.HtmlEncode(editText)}</b> and resubmit between " +
                              $"<b>{fromTime:dd-MMM-yyyy hh:mm tt}</b> and <b>{toTime:dd-MMM-yyyy hh:mm tt}</b> (48 hours). " +
                              "After this time editing will be closed.</td></tr>");
                    sb.Append("</table>");
                }

                // ---------- Data sections ----------
                foreach (var section in sections)
                {
                    if (section.Rows.Count == 0) continue;

                    sb.Append($"<b>{WebUtility.HtmlEncode(section.Title)}</b> ({section.Rows.Count})<br>");
                    sb.Append("<table border='1' cellpadding='5' cellspacing='0' style='border-collapse:collapse; font-size:12px; margin-bottom:16px;'>");

                    sb.Append("<tr style='background-color:#facc15;'>");
                    foreach (var header in section.Headers)
                        sb.Append($"<th style='text-align:left;'>{WebUtility.HtmlEncode(header)}</th>");
                    sb.Append("</tr>");

                    foreach (var row in section.Rows)
                    {
                        sb.Append("<tr>");
                        for (int i = 0; i < row.Length; i++)
                        {
                            string value = WebUtility.HtmlEncode(row[i]?.ToString() ?? "");

                            if (i == row.Length - 1)
                                sb.Append($"<td style='background-color:{statusBg}; color:{statusColor}; font-weight:bold;'>{statusIcon} {value}</td>");
                            else if (i == row.Length - 2)
                                sb.Append($"<td style='font-weight:bold;'>{value}</td>");
                            else
                                sb.Append($"<td>{value}</td>");
                        }
                        sb.Append("</tr>");
                    }

                    sb.Append("</table>");
                }

                sb.Append("<p>Please find the below link:- </p>");
                sb.Append("<a href=https://analytics.biskfarm.com target=\"_blank\" style=\"background-color: #007BFF; color: white; border: none; padding: 12px 24px; font-size: 16px; border-radius: 8px; text-decoration:none;\">Click Here</a>");
                sb.Append("<br /><br />");
                sb.Append("<span style='color:red; background-color:yellow;width:50%;font-weight:bold;'><b>N.B: This is a system generated mail, Please do not reply.</b></span>");
                sb.Append("</body></html>");

                using var mail = new MailMessage();

                // ---------------- Recipients ----------------
                // Live:
                //   Submit          → To = MIS team, CC = ASM
                //   Approve/Reject  → To = ASM,      CC = MIS team
                var misMails = new[] { "aloke.bera@biskfarm.com", "shaili.mitra@biskfarm.com", "sougata.das@biskfarm.com" , "saikat.mondal@biskfarm.com", "imman.bhattacharya@biskfarm.com" };
                if (isSubmit)
                {
                    foreach (var m in misMails) mail.To.Add(m);
                    foreach (DataRow row in asmMailTable.Rows) mail.CC.Add(row["MailId"].ToString()!);
                }
                else
                {
                    foreach (DataRow row in asmMailTable.Rows) mail.To.Add(row["MailId"].ToString()!);
                    foreach (var m in misMails) mail.CC.Add(m);
                }

                // Testing recipients
                //mail.To.Add(new MailAddress("saikat.mondal@biskfarm.com"));
                //mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));

                mail.From = new MailAddress(_smtpSettings.SenderEmail,
                    $"{userType} ONBOARDING || {masterText} || {statusText.ToUpper()}", Encoding.UTF8);

                mail.Subject = action switch
                {
                    1 => $"Approved (ASM ID - {asmId}) || {userType} ONBOARDING || {masterText}",
                    2 => $"Rejected (ASM ID - {asmId}) || {userType} ONBOARDING || {masterText}",
                    _ => $"Action Required: Approval Pending (ASM ID - {asmId}) || {userType} ONBOARDING || {masterText}"
                };

                mail.Body = sb.ToString();
                mail.BodyEncoding = Encoding.UTF8;
                mail.SubjectEncoding = Encoding.UTF8;
                mail.IsBodyHtml = true;
                mail.Priority = isSubmit ? MailPriority.High : MailPriority.Normal;

                using var client = new SmtpClient(_smtpSettings.Host, _smtpSettings.Port)
                {
                    UseDefaultCredentials = false,
                    Credentials = new NetworkCredential(_smtpSettings.Username, _smtpSettings.Password),
                    EnableSsl = _smtpSettings.EnableSsl,
                    DeliveryMethod = SmtpDeliveryMethod.Network,
                    Timeout = 100000
                };

                await client.SendMailAsync(mail);
                retValue = "OK";
            }
            catch (Exception ex)
            {
                _commonRepository.addSysLog(new SST2_sysLog()
                {
                    Message = ex.Message,
                    StackTrace = ex.StackTrace
                });
                retValue = ex.Message;
            }

            return retValue;
        }

        //ISR MDM
        public async Task<string> IsrSiMdmApprovalMail(IsrSiOnboardingSubmitResult request)
        {
            var retValue = "";
            try
            {
                if (request == null ||
                    (request.IsrRows.Count == 0 && request.RouteRows.Count == 0 && request.VisitRows.Count == 0))
                    return "No data to send";

                // ---------------- Remarks (optional) ----------------
                string remarks = request.Remarks?.Trim() ?? "";
                bool hasRemarks = remarks.Length > 0;

                // ---------------- Action: only approve / reject from MDM ----------------
                byte? action = request.Action;
                if (action is not (1 or 2))
                    return "Invalid action for MDM approval mail";

                // ---------------- User type: ISR or SI ----------------
                string userType = string.Equals(request.UserType?.Trim(), "ISR", StringComparison.OrdinalIgnoreCase)
                    ? "ISR"
                    : "SI";

                bool isApprove = action == 1;

                var (statusText, statusIcon, statusColor, statusBg) = isApprove
                    ? ("Approved", "&#9989;", "#15803d", "#dcfce7")    // ✅ green
                    : ("Rejected", "&#10060;", "#b91c1c", "#fee2e2");  // ❌ red

                const string actionBy = "MDM";
                string actionByHeader = $"{statusText} By";
                string actionDate = DateTime.Now.ToString("dd-MMM-yyyy hh:mm tt");

                // ASM ID from any section
                int? asmIdValue = request.IsrRows.Select(r => r.ASM_ID)
                     .Concat(request.RouteRows.Select(r => r.ASM_ID))
                     .Concat(request.VisitRows.Select(r => r.ASM_ID))
                     .FirstOrDefault(id => id.HasValue && id > 0);

                string asmId = asmIdValue?.ToString() ?? "";
                string asmIdHtml = WebUtility.HtmlEncode(asmId);

                // ---------------- ASM mail list (valid, no duplicates) ----------------
                var asmMails = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

                void AddMailId(string? mailId)
                {
                    if (string.IsNullOrWhiteSpace(mailId)) return;

                    foreach (var part in mailId.Split(new[] { ',', ';' }, StringSplitOptions.RemoveEmptyEntries))
                    {
                        var id = part.Trim();
                        if (id.Length > 0 && MailAddress.TryCreate(id, out _))
                            asmMails.Add(id);
                    }
                }

                foreach (var r in request.IsrRows) AddMailId(r.ASM_MAIL);
                foreach (var r in request.RouteRows) AddMailId(r.ASM_MAIL);
                foreach (var r in request.VisitRows) AddMailId(r.ASM_MAIL);

                var masterNames = new List<string>();
                if (request.IsrRows.Count > 0) masterNames.Add($"{userType} MASTER");
                if (request.RouteRows.Count > 0) masterNames.Add("ROUTE MASTER");
                if (request.VisitRows.Count > 0) masterNames.Add($"{userType} VISIT MASTER");

                string masterText = string.Join(" / ", masterNames);

                // ---------------- Sections: title, headers, rows ----------------
                // "Approved By / Rejected By" and "Status" are always the last two columns
                var sections = new List<(string Title, string[] Headers, List<object?[]> Rows)>
        {
            ($"{userType} Master",
                new[] { "Zone/State", "BM", "ASM", $"{userType} ID", $"{userType} Name", "Type", actionByHeader, "Status" },
                request.IsrRows.Select(r => new object?[]
                    { r.ZoneState, r.BmName, r.AsmName, r.IsrId, r.IsrName, r.Type, actionBy, statusText }).ToList()),

            ("Route Master",
                new[] { "Zone/State", "BM", "ASM", "SO", "RDS ID", "RDS Name", "Route ID", "Route Name", "Type", actionByHeader, "Status" },
                request.RouteRows.Select(r => new object?[]
                    { r.ZoneState, r.BmName, r.AsmName, r.SoName, r.RdsId, r.RdsName, r.RouteId, r.RouteName, r.Type, actionBy, statusText }).ToList()),

            ($"{userType} Visit Master",
                new[] { "Zone/State", "BM", "ASM", "SO", "RDS ID", "RDS Name", $"{userType} Code", "Week 1", "Week 2", "Week 3", "Week 4", "Type", actionByHeader, "Status" },
                request.VisitRows.Select(r => new object?[]
                    { r.ZoneState, r.BmName, r.AsmName, r.SoName, r.RdsId, r.RdsName, r.IsrCode, r.ROUTE_CODE_W1, r.ROUTE_CODE_W2, r.ROUTE_CODE_W3, r.ROUTE_CODE_W4, r.Type, actionBy, statusText }).ToList())
        };

                var sb = new StringBuilder();

                sb.Append(BuildDsPendingMailTestBodyAsync());
                sb.Append("<html><body style='font-family:Arial; font-size:12px;'>");
                sb.Append("Dear Sir,<br><br>");


                // ---------- Body text ----------
                if (isApprove)
                {
                    sb.Append($"The following {userType} Onboarding request(s) submitted by ASM (ID - {asmIdHtml}) " +
                              $"have been <b style='color:{statusColor};'>Approved by MDM</b> " +
                              $"and the data has been <b>updated in the master</b>. " +
                              $"New {userType} login(s), where applicable, are now active.<br><br>");
                }
                else
                {
                    sb.Append($"The following {userType} Onboarding request(s) submitted by ASM (ID - {asmIdHtml}) " +
                              $"have been <b style='color:{statusColor};'>Rejected by MDM</b>. " +
                              (hasRemarks ? "Please refer to the remarks below, " : "Please ") +
                              "review the details and resubmit if required.<br><br>");
                }

                // ---------- Status banner ----------
                sb.Append($"<table cellpadding='8' cellspacing='0' style='border-collapse:collapse; margin-bottom:16px; " +
                          $"background-color:{statusBg}; border-left:5px solid {statusColor}; font-size:13px;'>");
                sb.Append($"<tr><td style='color:{statusColor}; font-size:16px; font-weight:bold;'>{statusIcon} {statusText.ToUpper()} BY MDM</td></tr>");
                sb.Append($"<tr><td><b>Submitted By:</b> ASM (ID - {asmIdHtml})</td></tr>");
                sb.Append($"<tr><td><b>{actionByHeader}:</b> MDM</td></tr>");
                sb.Append($"<tr><td><b>{statusText} On:</b> {actionDate}</td></tr>");
                sb.Append("</table>");

                // ---------- MDM Remarks (only if provided) ----------
                if (hasRemarks)
                {
                    // Encode for safety, keep the user's line breaks
                    string remarksHtml = WebUtility.HtmlEncode(remarks)
                        .Replace("\r\n", "<br>")
                        .Replace("\n", "<br>");

                    sb.Append("<table cellpadding='8' cellspacing='0' style='border-collapse:collapse; margin-bottom:16px; " +
                              "background-color:#f1f5f9; border-left:5px solid #475569; font-size:13px; max-width:800px;'>");
                    sb.Append($"<tr><td style='font-weight:bold; color:#334155;'>{actionBy} Remarks:</td></tr>");
                    sb.Append($"<tr><td style='color:#0f172a;'>{remarksHtml}</td></tr>");
                    sb.Append("</table>");
                }

                // ---------- Login details for NEW ISR / SI (approve only) ----------
                // The SP creates the login as <ISR|SI><ID> with the default password, only for new ISR / SI
                const string defaultPassword = "9999";
                var newLogins = isApprove
                    ? request.IsrRows
                        .Where(r => r.IsrId != null &&
                                    (r.Type ?? "").StartsWith("NEW", StringComparison.OrdinalIgnoreCase))
                        .GroupBy(r => r.IsrId!.ToString())
                        .Select(g => g.First())
                        .ToList()
                    : new();

                if (newLogins.Count > 0)
                {
                    sb.Append("<table cellpadding='8' cellspacing='0' style='border-collapse:collapse; margin-bottom:16px; " +
                              "background-color:#eff6ff; border-left:5px solid #2563eb; font-size:13px; max-width:800px;'>");
                    sb.Append($"<tr><td style='font-weight:bold; color:#1d4ed8;'>&#128273; {userType} LOGIN DETAILS</td></tr>");
                    sb.Append("<tr><td>");
                    sb.Append("<table border='1' cellpadding='5' cellspacing='0' style='border-collapse:collapse; font-size:12px; background-color:#ffffff;'>");
                    sb.Append($"<tr style='background-color:#bfdbfe;'><th style='text-align:left;'>{userType} Name</th>" +
                              "<th style='text-align:left;'>User ID</th><th style='text-align:left;'>Password</th></tr>");
                    foreach (var r in newLogins)
                    {
                        string loginId = $"{userType}{r.IsrId}";            // e.g. ISR100971 / SI5084
                        sb.Append($"<tr><td>{WebUtility.HtmlEncode(r.IsrName ?? "")}</td>" +
                                  $"<td><b>{WebUtility.HtmlEncode(loginId)}</b></td>" +
                                  $"<td><b>{defaultPassword}</b></td></tr>");
                    }
                    sb.Append("</table>");
                    sb.Append("</td></tr>");
                    sb.Append("<tr><td style='color:#b91c1c;'>Please change the password after the first login.</td></tr>");
                    sb.Append("</table>");
                }

                // ---------- Edit window message (reject only, from SP result set 4) ----------
                var allowRows = request.AllowRows ?? new List<IsrSiAllowRow>();
                if (!isApprove && allowRows.Count > 0)
                {
                    var fromTime = allowRows.Where(a => a.ALLOW_DT_TIME_FROM.HasValue).Select(a => a.ALLOW_DT_TIME_FROM!.Value).DefaultIfEmpty(DateTime.Now).Min();
                    var toTime = allowRows.Where(a => a.ALLOW_DT_TIME_TO.HasValue).Select(a => a.ALLOW_DT_TIME_TO!.Value).DefaultIfEmpty(DateTime.Now.AddHours(48)).Max();

                    var editTypes = new List<string>();
                    if (allowRows.Any(a => a.ALLOW_EDIT_PROFILE == true)) editTypes.Add($"{userType} Profile");
                    if (allowRows.Any(a => a.ALLOW_EDIT_ROUTE == true)) editTypes.Add("Route");
                    if (allowRows.Any(a => a.ALLOW_EDIT_VISIT == true)) editTypes.Add("Route Visit");
                    string editText = editTypes.Count > 0 ? string.Join(", ", editTypes) : "the rejected data";

                    sb.Append("<table cellpadding='8' cellspacing='0' style='border-collapse:collapse; margin-bottom:16px; " +
                              "background-color:#fef3c7; border-left:5px solid #d97706; font-size:13px; max-width:800px;'>");
                    sb.Append($"<tr><td>&#9998; You can edit <b>{WebUtility.HtmlEncode(editText)}</b> and resubmit between " +
                              $"<b>{fromTime:dd-MMM-yyyy hh:mm tt}</b> and <b>{toTime:dd-MMM-yyyy hh:mm tt}</b> (48 hours).</td></tr>");
                    sb.Append("</table>");
                }

                // ---------- Data sections ----------
                foreach (var section in sections)
                {
                    if (section.Rows.Count == 0) continue;

                    sb.Append($"<b>{WebUtility.HtmlEncode(section.Title)}</b> ({section.Rows.Count})<br>");
                    sb.Append("<table border='1' cellpadding='5' cellspacing='0' style='border-collapse:collapse; font-size:12px; margin-bottom:16px;'>");

                    sb.Append("<tr style='background-color:#facc15;'>");
                    foreach (var header in section.Headers)
                        sb.Append($"<th style='text-align:left;'>{WebUtility.HtmlEncode(header)}</th>");
                    sb.Append("</tr>");

                    foreach (var row in section.Rows)
                    {
                        sb.Append("<tr>");
                        for (int i = 0; i < row.Length; i++)
                        {
                            string value = WebUtility.HtmlEncode(row[i]?.ToString() ?? "");

                            if (i == row.Length - 1)
                                sb.Append($"<td style='background-color:{statusBg}; color:{statusColor}; font-weight:bold;'>{statusIcon} {value}</td>");
                            else if (i == row.Length - 2)
                                sb.Append($"<td style='font-weight:bold;'>{value}</td>");
                            else
                                sb.Append($"<td>{value}</td>");
                        }
                        sb.Append("</tr>");
                    }

                    sb.Append("</table>");
                }

                sb.Append("<p>Please find the below link:- </p>");
                sb.Append("<a href=https://analytics.biskfarm.com target=\"_blank\" style=\"background-color: #007BFF; color: white; border: none; padding: 12px 24px; font-size: 16px; border-radius: 8px; text-decoration:none;\">Click Here</a>");
                sb.Append("<br /><br />");
                sb.Append("<span style='color:red; background-color:yellow;width:50%;font-weight:bold;'><b>N.B: This is a system generated mail, Please do not reply.</b></span>");
                sb.Append("</body></html>");

                using var mail = new MailMessage();

                // ---------------- Recipients ----------------
                // Live: To = ASM, CC = MIS team (+ MDM team)
                var misMails = new[] { "aloke.bera@biskfarm.com", "shaili.mitra@biskfarm.com", "sougata.das@biskfarm.com", "saikat.mondal@biskfarm.com", "imman.bhattacharya@biskfarm.com" };
                var mdmMails = new[] { "mdm@biskfarm.com" };   // TODO: real MDM ids
                foreach (var m in asmMails) mail.To.Add(m);
                foreach (var m in misMails.Concat(mdmMails)) mail.CC.Add(m);

                // Testing recipients
                //mail.To.Add(new MailAddress("saikat.mondal@biskfarm.com"));
                //mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));

                mail.From = new MailAddress(_smtpSettings.SenderEmail,
                    $"{userType} ONBOARDING || MDM {statusText.ToUpper()} || {masterText}", Encoding.UTF8);

                mail.Subject = isApprove
                    ? $"MDM Approved (ASM ID - {asmId}) || {userType} ONBOARDING || {masterText}"
                    : $"MDM Rejected (ASM ID - {asmId}) || {userType} ONBOARDING || {masterText}";

                mail.Body = sb.ToString();
                mail.BodyEncoding = Encoding.UTF8;
                mail.SubjectEncoding = Encoding.UTF8;
                mail.IsBodyHtml = true;
                mail.Priority = MailPriority.Normal;

                using var client = new SmtpClient(_smtpSettings.Host, _smtpSettings.Port)
                {
                    UseDefaultCredentials = false,
                    Credentials = new NetworkCredential(_smtpSettings.Username, _smtpSettings.Password),
                    EnableSsl = _smtpSettings.EnableSsl,
                    DeliveryMethod = SmtpDeliveryMethod.Network,
                    Timeout = 100000
                };

                await client.SendMailAsync(mail);
                retValue = "OK";
            }
            catch (Exception ex)
            {
                _commonRepository.addSysLog(new SST2_sysLog()
                {
                    Message = ex.Message,
                    StackTrace = ex.StackTrace
                });
                retValue = ex.Message;
            }

            return retValue;
        }
        //Saikat Mondal end
        //Route Request
        public async Task<string> IsrSiRouteRequestMail(IsrSiRouteRequestMailModel request)
        {
            var retValue = "";
            try
            {
                if (request == null || request.Routes == null || request.Routes.Count == 0)
                    return "No data to send";

                // ---------------- User type: ISR or SI ----------------
                string userType = string.Equals(request.UserType?.Trim(), "ISR", StringComparison.OrdinalIgnoreCase)
                    ? "ISR"
                    : "SI";

                // ---------------- Remarks (optional) ----------------
                string remarks = request.Remarks?.Trim() ?? "";
                bool hasRemarks = remarks.Length > 0;

                string requestedBy = string.IsNullOrWhiteSpace(request.RequestedBy) ? "System" : request.RequestedBy.Trim();
                string requestDate = DateTime.Now.ToString("dd-MMM-yyyy hh:mm tt");

                // ASM ID: from the model, else from the route rows
                int? asmIdValue = request.AsmId is > 0
                    ? request.AsmId
                    : request.Routes.Select(r => r.ASM_ID).FirstOrDefault(id => id.HasValue && id > 0);

                string asmId = asmIdValue?.ToString() ?? "";
                string asmIdHtml = WebUtility.HtmlEncode(asmId);

                const string statusColor = "#b45309";   // amber
                const string statusBg = "#fef3c7";
                const string statusIcon = "&#9888;";    // ⚠

                // ---------------- ASM mail list (valid, no duplicates) ----------------
                var asmMails = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

                foreach (var mailId in request.AsmMailIds ?? new List<string>())
                {
                    if (string.IsNullOrWhiteSpace(mailId)) continue;

                    foreach (var part in mailId.Split(new[] { ',', ';' }, StringSplitOptions.RemoveEmptyEntries))
                    {
                        var id = part.Trim();
                        if (id.Length > 0 && MailAddress.TryCreate(id, out _))
                            asmMails.Add(id);
                    }
                }

                // ---------------- Summary: one row per ISR / SI ----------------
                var summary = request.Routes
                    .Where(r => r.ISR_SI_ID != null)
                    .GroupBy(r => r.ISR_SI_ID!.Value)
                    .Select(g =>
                    {
                        var f = g.First();
                        int current = f.ROUTE_COUNT ?? 0;
                        int required = f.REQUIRED_COUNT ?? 0;
                        return new
                        {
                            Id = g.Key,
                            Name = f.ISR_SI_NAME,
                            So = string.Join(", ", g.Select(x => x.SO_NAME)
                                                     .Where(x => !string.IsNullOrWhiteSpace(x))
                                                     .Distinct(StringComparer.OrdinalIgnoreCase)),
                            Asm = f.ASM_NAME,
                            Current = current,
                            Required = required,
                            Shortfall = Math.Max(0, required - current)
                        };
                    })
                    .OrderBy(x => x.Id)
                    .ToList();

                if (summary.Count == 0)
                    return "No ISR / SI data to send";

                int requiredCount = summary.Select(s => s.Required).DefaultIfEmpty(0).Max();

                // ---------------- Existing route details ----------------
                var routeRows = request.Routes
                    .Where(r => r.ISR_SI_ID != null && !string.IsNullOrWhiteSpace(r.ROUTE_NAME))
                    .OrderBy(r => r.ISR_SI_ID)
                    .ThenBy(r => r.ROUTE_NAME)
                    .ToList();

                // ---------------- Approval link (MIS mail only) ----------------
                // TODO: move the base URL to appsettings.json before going live
             
                string approvalUrl = $"{approvalBaseUrl}?Url=/Onboarding/IsrSiRouteRequest" +
                                     $"?IS_ISR_SI={Uri.EscapeDataString(userType)}" +
                                     $"&ASM_ID={Uri.EscapeDataString(asmId)}";

                // ---------------- Body builder (shared by both mails) ----------------
                string BuildBody(bool forMis)
                {
                    var sb = new StringBuilder();

                    sb.Append("<html><body style='font-family:Arial; font-size:12px;'>");
                    sb.Append("Dear Sir,<br><br>");

                    // ---------- Body text ----------
                    if (forMis)
                    {
                        sb.Append($"A route request has been raised for the following {userType}(s) under ASM (ID - {asmIdHtml}). " +
                                  $"These {userType}(s) do not have the <b style='color:{statusColor};'>minimum required routes</b> " +
                                  $"(minimum <b>{requiredCount}</b> routes per {userType}). " +
                                  "Please review the request and approve it using the link below.<br><br>");
                    }
                    else
                    {
                        sb.Append($"<b>This mail is for your information only.</b><br><br>" +
                                  $"The following {userType}(s) under your ASM (ID - {asmIdHtml}) do not have the " +
                                  $"<b style='color:{statusColor};'>minimum required routes</b>. " +
                                  $"For one {userType}, minimum <b>{requiredCount}</b> routes are required. " +
                                  "The route request has been sent to the MIS team for approval.<br><br>");
                    }

                    // ---------- Status banner ----------
                    sb.Append($"<table cellpadding='8' cellspacing='0' style='border-collapse:collapse; margin-bottom:16px; " +
                              $"background-color:{statusBg}; border-left:5px solid {statusColor}; font-size:13px;'>");
                    sb.Append($"<tr><td style='color:{statusColor}; font-size:16px; font-weight:bold;'>{statusIcon} {userType} ROUTE REQUEST</td></tr>");
                    sb.Append($"<tr><td><b>ASM:</b> ID - {asmIdHtml}</td></tr>");
                    sb.Append($"<tr><td><b>Requested By:</b> {WebUtility.HtmlEncode(requestedBy)}</td></tr>");
                    sb.Append($"<tr><td><b>Requested On:</b> {requestDate}</td></tr>");
                    sb.Append("</table>");

                    // ---------- Remarks (only if provided) ----------
                    if (hasRemarks)
                    {
                        string remarksHtml = WebUtility.HtmlEncode(remarks)
                            .Replace("\r\n", "<br>")
                            .Replace("\n", "<br>");

                        sb.Append("<table cellpadding='8' cellspacing='0' style='border-collapse:collapse; margin-bottom:16px; " +
                                  "background-color:#f1f5f9; border-left:5px solid #475569; font-size:13px; max-width:800px;'>");
                        sb.Append("<tr><td style='font-weight:bold; color:#334155;'>Remarks:</td></tr>");
                        sb.Append($"<tr><td style='color:#0f172a;'>{remarksHtml}</td></tr>");
                        sb.Append("</table>");
                    }

                    // ---------- Summary table ----------
                    sb.Append($"<b>{userType} Route Shortfall</b> ({summary.Count})<br>");
                    sb.Append("<table border='1' cellpadding='5' cellspacing='0' style='border-collapse:collapse; font-size:12px; margin-bottom:16px;'>");
                    sb.Append("<tr style='background-color:#facc15;'>");
                    foreach (var h in new[] { $"{userType} ID", $"{userType} Name", "SO", "ASM", "Current Routes" })
                        sb.Append($"<th style='text-align:left;'>{WebUtility.HtmlEncode(h)}</th>");
                    sb.Append("</tr>");

                    foreach (var s in summary)
                    {
                        sb.Append("<tr>");
                        sb.Append($"<td>{s.Id}</td>");
                        sb.Append($"<td>{WebUtility.HtmlEncode(s.Name ?? "")}</td>");
                        sb.Append($"<td>{WebUtility.HtmlEncode(s.So)}</td>");
                        sb.Append($"<td>{WebUtility.HtmlEncode(s.Asm ?? "")}</td>");
                        sb.Append($"<td>{s.Current}</td>");
                        sb.Append("</tr>");
                    }
                    sb.Append("</table>");

                    // ---------- Existing routes ----------
                    if (routeRows.Count > 0)
                    {
                        sb.Append($"<b>Existing Routes</b> ({routeRows.Count})<br>");
                        sb.Append("<table border='1' cellpadding='5' cellspacing='0' style='border-collapse:collapse; font-size:12px; margin-bottom:16px;'>");
                        sb.Append("<tr style='background-color:#facc15;'>");
                        foreach (var h in new[] { $"{userType} ID", $"{userType} Name", "SO", "Route Name" })
                            sb.Append($"<th style='text-align:left;'>{WebUtility.HtmlEncode(h)}</th>");
                        sb.Append("</tr>");

                        foreach (var r in routeRows)
                        {
                            sb.Append("<tr>");
                            sb.Append($"<td>{r.ISR_SI_ID}</td>");
                            sb.Append($"<td>{WebUtility.HtmlEncode(r.ISR_SI_NAME ?? "")}</td>");
                            sb.Append($"<td>{WebUtility.HtmlEncode(r.SO_NAME ?? "")}</td>");
                            sb.Append($"<td>{WebUtility.HtmlEncode(r.ROUTE_NAME ?? "")}</td>");
                            sb.Append("</tr>");
                        }
                        sb.Append("</table>");
                    }

                    // ---------- Approval button: MIS mail only ----------
                    if (forMis)
                    {
                        sb.Append("<p>Please click the button below to review and approve the request:</p>");
                        sb.Append($"<a href=\"{WebUtility.HtmlEncode(approvalUrl)}\" target=\"_blank\" " +
                                  "style=\"background-color:#16a34a; color:white; border:none; padding:12px 24px; " +
                                  "font-size:16px; border-radius:8px; text-decoration:none; display:inline-block;\">" +
                                  "Review &amp; Approve</a>");
                        sb.Append("<br /><br />");
                    }

                    sb.Append("<span style='color:red; background-color:yellow;width:50%;font-weight:bold;'><b>N.B: This is a system generated mail, Please do not reply.</b></span>");
                    sb.Append("</body></html>");

                    return sb.ToString();
                }

                // ---------------- Recipients ----------------
                bool isTesting = true;   // set to false for live

                var misMails = new[] {"aloke.bera@biskfarm.com", "shaili.mitra@biskfarm.com", "sougata.das@biskfarm.com", "saikat.mondal@biskfarm.com", "imman.bhattacharya@biskfarm.com" ,};
                //var misMails = new[] { "saikat.mondal@biskfarm.com"};
                //var testTo = new[] { "saikat.mondal@biskfarm.com" };
                var testCc = new[] { "imman.bhattacharya@biskfarm.com" };

                string senderName = $"{userType} ROUTE REQUEST || ROUTE MASTER";
                string subjectBase = $"Route Request (ASM ID - {asmId}) || {userType} ROUTE MASTER || Minimum {requiredCount} Routes";

                using var client = new SmtpClient(_smtpSettings.Host, _smtpSettings.Port)
                {
                    UseDefaultCredentials = false,
                    Credentials = new NetworkCredential(_smtpSettings.Username, _smtpSettings.Password),
                    EnableSsl = _smtpSettings.EnableSsl,
                    DeliveryMethod = SmtpDeliveryMethod.Network,
                    Timeout = 100000
                };

                // ---------------- Mail 1: MIS team (with approval link) ----------------
                string misResult = await SendRouteRequestMailAsync(
                    client,
                    to: misMails,
                    cc: isTesting ? testCc : Array.Empty<string>(),
                    subject: $"[Approval Required] {subjectBase}",
                    body: BuildBody(forMis: true),
                    senderName: senderName);

                // ---------------- Mail 2: ASM (information only) ----------------
                string asmResult;
                if (!isTesting && asmMails.Count == 0)
                {
                    asmResult = $"ASM mail ID not found (ASM ID - {asmId})";
                }
                else
                {
                    asmResult = await SendRouteRequestMailAsync(
                        client,
                        to: asmMails,
                        cc: isTesting ? testCc : Array.Empty<string>(),
                        subject: $"[For Information] {subjectBase}",
                        body: BuildBody(forMis: false),
                        senderName: senderName);
                }

                retValue = (misResult == "OK" && asmResult == "OK")
                    ? "OK"
                    : $"MIS mail: {misResult} | ASM mail: {asmResult}";
            }
            catch (Exception ex)
            {
                _commonRepository.addSysLog(new SST2_sysLog()
                {
                    Message = ex.Message,
                    StackTrace = ex.StackTrace
                });
                retValue = ex.Message;
            }

            return retValue;
        }

        // Sends one mail. A failure here is logged and returned, so one mail failing
        // does not stop the other one from being sent.
        private async Task<string> SendRouteRequestMailAsync(
            SmtpClient client,
            IEnumerable<string> to,
            IEnumerable<string> cc,
            string subject,
            string body,
            string senderName)
        {
            try
            {
                using var mail = new MailMessage
                {
                    From = new MailAddress(_smtpSettings.SenderEmail, senderName, Encoding.UTF8),
                    Subject = subject,
                    Body = body,
                    BodyEncoding = Encoding.UTF8,
                    SubjectEncoding = Encoding.UTF8,
                    IsBodyHtml = true,
                    Priority = MailPriority.Normal
                };

               // foreach (var m in to) mail.To.Add(new MailAddress(m));
                foreach (var m in to) mail.To.Add(new MailAddress("saikat.mondal@biskfarm.com"));
                foreach (var m in cc) mail.CC.Add(new MailAddress(m));

                if (mail.To.Count == 0)
                    return "No recipient";

                await client.SendMailAsync(mail);
                return "OK";
            }
            catch (Exception ex)
            {
                _commonRepository.addSysLog(new SST2_sysLog()
                {
                    Message = $"Route request mail failed ({subject}): {ex.Message}",
                    StackTrace = ex.StackTrace
                });
                return ex.Message;
            }
        }


        public async Task<string> IsrSiRouteRequestActionMail(RouteRequestActionResult request)
        {
            var retValue = "";
            try
            {
                if (request == null || request.ISR_SI_ID == null)
                    return "No data to send";

                // ---------------- Action: only approve / reject ----------------
                int? action = request.ROUTE_REQUEST_STATUS;
                if (action is not (1 or 2))
                    return "Invalid action for route request mail";

                bool isApprove = action == 1;

                // ---------------- User type: ISR or SI ----------------
                string userType = string.Equals(request.IS_ISR_SI?.Trim(), "ISR", StringComparison.OrdinalIgnoreCase)
                    ? "ISR"
                    : "SI";

                var (statusText, statusIcon, statusColor, statusBg) = isApprove
                    ? ("Approved", "&#9989;", "#15803d", "#dcfce7")    // ✅ green
                    : ("Rejected", "&#10060;", "#b91c1c", "#fee2e2");  // ❌ red

                const string actionBy = "HOS";
                string actionDate = DateTime.Now.ToString("dd-MMM-yyyy hh:mm tt");

                string isrSiId = request.ISR_SI_ID?.ToString() ?? "";
                string isrSiName = request.ISR_SI_NAME?.Trim() ?? "";
                string asmId = request.ASM_ID?.ToString() ?? "";
                string asmName = request.ASM_NAME?.Trim() ?? "";

                string isrSiIdHtml = WebUtility.HtmlEncode(isrSiId);
                string isrSiNameHtml = WebUtility.HtmlEncode(isrSiName);
                string asmIdHtml = WebUtility.HtmlEncode(asmId);
                string asmNameHtml = WebUtility.HtmlEncode(asmName);

                // ---------------- Remarks (optional) ----------------
                string remarks = request.REMARKS?.Trim() ?? "";
                bool hasRemarks = remarks.Length > 0;

                // ---------------- ASM mail list (valid, no duplicates) ----------------
                var asmMails = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

                if (!string.IsNullOrWhiteSpace(request.ASM_MAIL_ID))
                {
                    foreach (var part in request.ASM_MAIL_ID.Split(new[] { ',', ';' }, StringSplitOptions.RemoveEmptyEntries))
                    {
                        var id = part.Trim();
                        if (id.Length > 0 && MailAddress.TryCreate(id, out _))
                            asmMails.Add(id);
                    }
                }

                var sb = new StringBuilder();

                sb.Append(BuildDsPendingMailTestBodyAsync());
                sb.Append("<html><body style='font-family:Arial; font-size:12px;'>");
                sb.Append($"Dear {(asmName.Length > 0 ? asmNameHtml : "Sir")},<br><br>");

                // ---------- Body text ----------
                if (isApprove)
                {
                    sb.Append($"Your route request for {userType} <b>{isrSiNameHtml}</b> (ID - {isrSiIdHtml}) " +
                              $"has been <b style='color:{statusColor};'>Approved by {actionBy}</b>. " +
                              $"Approved route number: <b>{request.ROUTE_APPROVE_NUMBER_HOS}</b>. " +
                              "Please proceed with the route setup accordingly.<br><br>");
                }
                else
                {
                    sb.Append($"Your route request for {userType} <b>{isrSiNameHtml}</b> (ID - {isrSiIdHtml}) " +
                              $"has been <b style='color:{statusColor};'>Rejected by {actionBy}</b>. " +
                              (hasRemarks ? "Please refer to the remarks below, " : "Please ") +
                              $"add the minimum required routes for this {userType}.<br><br>");
                }

                // ---------- Status banner ----------
                sb.Append($"<table cellpadding='8' cellspacing='0' style='border-collapse:collapse; margin-bottom:16px; " +
                          $"background-color:{statusBg}; border-left:5px solid {statusColor}; font-size:13px;'>");
                sb.Append($"<tr><td style='color:{statusColor}; font-size:16px; font-weight:bold;'>{statusIcon} ROUTE REQUEST {statusText.ToUpper()} BY {actionBy}</td></tr>");
                sb.Append($"<tr><td><b>{statusText} By:</b> {actionBy}</td></tr>");
                sb.Append($"<tr><td><b>{statusText} On:</b> {actionDate}</td></tr>");
                sb.Append("</table>");

                // ---------- Remarks (only if provided) ----------
                if (hasRemarks)
                {
                    string remarksHtml = WebUtility.HtmlEncode(remarks)
                        .Replace("\r\n", "<br>")
                        .Replace("\n", "<br>");

                    sb.Append("<table cellpadding='8' cellspacing='0' style='border-collapse:collapse; margin-bottom:16px; " +
                              "background-color:#f1f5f9; border-left:5px solid #475569; font-size:13px; max-width:800px;'>");
                    sb.Append($"<tr><td style='font-weight:bold; color:#334155;'>{actionBy} Remarks:</td></tr>");
                    sb.Append($"<tr><td style='color:#0f172a;'>{remarksHtml}</td></tr>");
                    sb.Append("</table>");
                }

                // ---------- Details table ----------
                var headers = new List<string> { "ASM ID", "ASM Name", $"{userType} ID", $"{userType} Name" };
                var values = new List<string> { asmIdHtml, asmNameHtml, isrSiIdHtml, isrSiNameHtml };

                if (isApprove)
                {
                    headers.Add("Approved Route Number");
                    values.Add(WebUtility.HtmlEncode(request.ROUTE_APPROVE_NUMBER_HOS?.ToString() ?? ""));
                }

                headers.Add($"{statusText} By");
                values.Add(actionBy);
                headers.Add("Status");
                values.Add(statusText);

                sb.Append("<b>Route Request Details</b><br>");
                sb.Append("<table border='1' cellpadding='5' cellspacing='0' style='border-collapse:collapse; font-size:12px; margin-bottom:16px;'>");
                sb.Append("<tr style='background-color:#facc15;'>");
                foreach (var h in headers)
                    sb.Append($"<th style='text-align:left;'>{WebUtility.HtmlEncode(h)}</th>");
                sb.Append("</tr><tr>");
                for (int i = 0; i < values.Count; i++)
                {
                    if (i == values.Count - 1)
                        sb.Append($"<td style='background-color:{statusBg}; color:{statusColor}; font-weight:bold;'>{statusIcon} {values[i]}</td>");
                    else if (i == values.Count - 2)
                        sb.Append($"<td style='font-weight:bold;'>{values[i]}</td>");
                    else
                        sb.Append($"<td>{values[i]}</td>");
                }
                sb.Append("</tr></table>");

                sb.Append("<p>Please find the below link:- </p>");
                sb.Append("<a href=https://analytics.biskfarm.com target=\"_blank\" style=\"background-color: #007BFF; color: white; border: none; padding: 12px 24px; font-size: 16px; border-radius: 8px; text-decoration:none;\">Click Here</a>");
                sb.Append("<br /><br />");
                sb.Append("<span style='color:red; background-color:yellow;width:50%;font-weight:bold;'><b>N.B: This is a system generated mail, Please do not reply.</b></span>");
                sb.Append("</body></html>");

                using var mail = new MailMessage();

                // ---------------- Recipients ----------------
                // Live: To = ASM, CC = MIS team
                if (asmMails.Count == 0) return $"ASM mail ID not found (ASM ID - {asmId})";
                var misMails = new[] {"aloke.bera@biskfarm.com", "shaili.mitra@biskfarm.com", "sougata.das@biskfarm.com", "saikat.mondal@biskfarm.com", "imman.bhattacharya@biskfarm.com" };
                foreach (var m in asmMails) mail.To.Add(m);
                foreach (var m in misMails) mail.CC.Add(m);

                // Testing recipients
                //mail.To.Add(new MailAddress("saikat.mondal@biskfarm.com"));
                //mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));

                mail.From = new MailAddress(_smtpSettings.SenderEmail,
                    $"{userType} ROUTE REQUEST || {actionBy} {statusText.ToUpper()}", Encoding.UTF8);

                mail.Subject = $"Route Request {statusText} by {actionBy} ({userType} ID - {isrSiId}) || ASM ID - {asmId}";

                mail.Body = sb.ToString();
                mail.BodyEncoding = Encoding.UTF8;
                mail.SubjectEncoding = Encoding.UTF8;
                mail.IsBodyHtml = true;
                mail.Priority = MailPriority.Normal;

                using var client = new SmtpClient(_smtpSettings.Host, _smtpSettings.Port)
                {
                    UseDefaultCredentials = false,
                    Credentials = new NetworkCredential(_smtpSettings.Username, _smtpSettings.Password),
                    EnableSsl = _smtpSettings.EnableSsl,
                    DeliveryMethod = SmtpDeliveryMethod.Network,
                    Timeout = 100000
                };

                await client.SendMailAsync(mail);
                retValue = "OK";
            }
            catch (Exception ex)
            {
                _commonRepository.addSysLog(new SST2_sysLog()
                {
                    Message = ex.Message,
                    StackTrace = ex.StackTrace
                });
                retValue = ex.Message;
            }

            return retValue;
        }

        //RDS ORDER ENTRY START
        private static HashSet<string> ParseMailIds(string? raw)
        {
            var mails = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
            if (string.IsNullOrWhiteSpace(raw)) return mails;

            foreach (var part in raw.Split(new[] { ',', ';' }, StringSplitOptions.RemoveEmptyEntries))
            {
                var id = part.Trim();
                if (id.Length > 0 && MailAddress.TryCreate(id, out _))
                    mails.Add(id);
            }
            return mails;
        }
        private static string SafeFileName(string value)
        {
            // RDS_ORDER_NO looks like 20/11/2026/1023/03-14:25 -> 20-11-2026-1023-03-14-25
            var invalid = Path.GetInvalidFileNameChars().Concat(new[] { '/', '\\', ':' }).ToHashSet();
            return new string(value.Select(c => invalid.Contains(c) ? '-' : c).ToArray());
        }

        public async Task<string> RdsOrderSubmitMail(RdsOrderSaveRequest request, RdsOrderSubmitResult result)
        {
            var retValue = "";
            try
            {
                if (request == null || result == null || string.IsNullOrWhiteSpace(result.RDS_ORDER_NO))
                    return "No data to send";

                // ---------------- Only items actually ordered ----------------
                var items = (request.Items ?? new List<RdsOrderItem>())
                    .Where(i => i.ActOrder > 0)
                    .ToList();

                if (items.Count == 0)
                    return "No order items to send";

                const string statusText = "Submitted";
                const string statusIcon = "&#128230;";      // 📦
                const string statusColor = "#1d4ed8";       // blue
                const string statusBg = "#dbeafe";

                string orderDate = DateTime.Now.ToString("dd-MMM-yyyy hh:mm tt");

                string rdsOrderNo = result.RDS_ORDER_NO.Trim();
                string rdsId = request.RdsId?.Trim() ?? "";
                string rdsName = request.RdsName?.Trim() ?? "";
                string bmName = request.BmName?.Trim() ?? "";
                string asmName = request.AsmName?.Trim() ?? "";
                string soName = request.SoName?.Trim() ?? "";

                string rdsOrderNoHtml = WebUtility.HtmlEncode(rdsOrderNo);
                string rdsIdHtml = WebUtility.HtmlEncode(rdsId);
                string rdsNameHtml = WebUtility.HtmlEncode(rdsName);

                decimal totalQty = items.Sum(i => i.ActOrder);
                decimal totalValue = items.Sum(i => i.ActOrder * i.Rate);

                // ---------------- Remarks (optional) ----------------
                string remarks = request.HeaderRemarks?.Trim() ?? "";
                bool hasRemarks = remarks.Length > 0;

                // ---------------- Mail lists (valid, no duplicates) ----------------
                var depotMails = ParseMailIds(result.TO_EMAIL);
                var ccMails = ParseMailIds(result.CC_EMAIL);
                ccMails.ExceptWith(depotMails);             // don't CC someone already in To

                if (depotMails.Count == 0)
                    return $"Depot mail ID not found (RDS ID - {rdsId})";

                var sb = new StringBuilder();

                sb.Append("<html><body style='font-family:Arial; font-size:12px;'>");
                sb.Append("Dear Depot Team,<br><br>");

                // ---------- Body text ----------
                sb.Append($"A new order has been <b style='color:{statusColor};'>{statusText}</b> for RDS " +
                          $"<b>{rdsNameHtml}</b> (ID - {rdsIdHtml}). " +
                          $"Order number: <b>{rdsOrderNoHtml}</b>. " +
                          "Please find the order item details in the attached Excel file and process the dispatch accordingly.<br><br>");

                // ---------- Status banner ----------
                sb.Append($"<table cellpadding='8' cellspacing='0' style='border-collapse:collapse; margin-bottom:16px; " +
                          $"background-color:{statusBg}; border-left:5px solid {statusColor}; font-size:13px;'>");
                sb.Append($"<tr><td style='color:{statusColor}; font-size:16px; font-weight:bold;'>{statusIcon} RDS ORDER {statusText.ToUpper()}</td></tr>");
                sb.Append($"<tr><td><b>Order No:</b> {rdsOrderNoHtml}</td></tr>");
                sb.Append($"<tr><td><b>{statusText} On:</b> {orderDate}</td></tr>");
                sb.Append("</table>");

                // ---------- Remarks (only if provided) ----------
                if (hasRemarks)
                {
                    string remarksHtml = WebUtility.HtmlEncode(remarks)
                        .Replace("\r\n", "<br>")
                        .Replace("\n", "<br>");

                    sb.Append("<table cellpadding='8' cellspacing='0' style='border-collapse:collapse; margin-bottom:16px; " +
                              "background-color:#f1f5f9; border-left:5px solid #475569; font-size:13px; max-width:800px;'>");
                    sb.Append("<tr><td style='font-weight:bold; color:#334155;'>Remarks:</td></tr>");
                    sb.Append($"<tr><td style='color:#0f172a;'>{remarksHtml}</td></tr>");
                    sb.Append("</table>");
                }

                // ---------- Order summary table ----------
                var summary = new List<(string Label, string Value)>
        {
            ("Order No",       rdsOrderNo),
            ("RDS ID",         rdsId),
            ("RDS Name",       rdsName),
            ("BM",             bmName),
            ("ASM",            asmName),
            ("SO",             soName),
            ("No. of Items",   items.Count.ToString()),
            ("Total Order Qty", totalQty.ToString("0.##")),
            ("Total Order Value", totalValue.ToString("N2")),
            ("Total Volume",   result.TOTAL_VOLUME.ToString("0.###")),
            ("Vehicle",        result.VEHICLE_TYPE ?? "-"),
            ("Remittance Amt", request.RemittanceAmt.ToString("N2")),
            ("UPI No",         request.UpiNo ?? "-"),
            ("UPI Date",       request.UpiDate?.ToString("dd-MMM-yyyy") ?? "-")
        };

                if (request.CreditNoteAmt.HasValue)
                    summary.Add(("Credit Note Amt", request.CreditNoteAmt.Value.ToString("N2")));

                sb.Append("<b>Order Summary</b><br>");
                sb.Append("<table border='1' cellpadding='5' cellspacing='0' style='border-collapse:collapse; font-size:12px; margin-bottom:16px;'>");
                foreach (var (label, value) in summary)
                {
                    sb.Append($"<tr><th style='text-align:left; background-color:#facc15;'>{WebUtility.HtmlEncode(label)}</th>" +
                              $"<td>{WebUtility.HtmlEncode(value)}</td></tr>");
                }
                sb.Append($"<tr><th style='text-align:left; background-color:#facc15;'>Status</th>" +
                          $"<td style='background-color:{statusBg}; color:{statusColor}; font-weight:bold;'>{statusIcon} {statusText}</td></tr>");
                sb.Append("</table>");

                sb.Append("<p><b>Attachment:</b> Order item details (Excel).</p>");
                sb.Append("<p>Please find the below link:- </p>");
                sb.Append("<a href=https://analytics.biskfarm.com target=\"_blank\" style=\"background-color: #007BFF; color: white; border: none; padding: 12px 24px; font-size: 16px; border-radius: 8px; text-decoration:none;\">Click Here</a>");
                sb.Append("<br /><br />");
                sb.Append("<span style='color:red; background-color:yellow;width:50%;font-weight:bold;'><b>N.B: This is a system generated mail, Please do not reply.</b></span>");
                sb.Append("</body></html>");

                using var mail = new MailMessage();

                // ---------------- Recipients ----------------
                // Live: To = Depot, CC = ASM + SO
                //foreach (var m in depotMails) mail.To.Add(m);
                //foreach (var m in ccMails) mail.CC.Add(m);

                // Testing recipients
                mail.To.Add(new MailAddress("saikat.mondal@biskfarm.com"));
                //mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));
                //mail.CC.Add(new MailAddress("sougata.das@biskfarm.com"));

                mail.From = new MailAddress(_smtpSettings.SenderEmail,
                    $"RDS ORDER || {statusText.ToUpper()}", Encoding.UTF8);

                mail.Subject = $"RDS Order {statusText} - {rdsName} (RDS ID - {rdsId}) || Order No - {rdsOrderNo}";

                mail.Body = sb.ToString();
                mail.BodyEncoding = Encoding.UTF8;
                mail.SubjectEncoding = Encoding.UTF8;
                mail.IsBodyHtml = true;
                mail.Priority = MailPriority.Normal;

                // ---------------- Excel attachment ----------------
                // Same layout as the old Purnam "RDS_Order_Report_<rds>_<yyyyMMdd>_<hhmmsstt>" file
                using var excelStream = BuildRdsOrderExcel(request, result);
                string fileName = $"RDS_Order_Report_{SafeFileName(rdsId)}_{DateTime.Now.ToString("yyyyMMdd_hhmmsstt", CultureInfo.InvariantCulture)}.xlsx";
                mail.Attachments.Add(new Attachment(excelStream, fileName,
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"));

                using var client = new SmtpClient(_smtpSettings.Host, _smtpSettings.Port)
                {
                    UseDefaultCredentials = false,
                    Credentials = new NetworkCredential(_smtpSettings.Username, _smtpSettings.Password),
                    EnableSsl = _smtpSettings.EnableSsl,
                    DeliveryMethod = SmtpDeliveryMethod.Network,
                    Timeout = 100000
                };

                await client.SendMailAsync(mail);
                retValue = "OK";
            }
            catch (Exception ex)
            {
                _commonRepository.addSysLog(new SST2_sysLog()
                {
                    Message = ex.Message,
                    StackTrace = ex.StackTrace
                });
                retValue = ex.Message;
            }

            return retValue;
        }



        public async Task<string> RdsOrderSubmitMail(RdsOrderSaveRequest request, RdsOrderSubmitResult result, bool isResend = false)
        {
            var retValue = "";
            try
            {
                if (request == null || result == null || string.IsNullOrWhiteSpace(result.RDS_ORDER_NO))
                    return "No data to send";

                // ---------------- Only items actually ordered ----------------
                var items = (request.Items ?? new List<RdsOrderItem>())
                    .Where(i => i.ActOrder > 0)
                    .ToList();

                if (items.Count == 0)
                    return "No order items to send";

                const string statusText = "Submitted";
                const string statusIcon = "&#128230;";      // 📦
                const string statusColor = "#1d4ed8";       // blue
                const string statusBg = "#dbeafe";

                string orderDate = DateTime.Now.ToString("dd-MMM-yyyy hh:mm tt");
                string resendTag = isResend ? " (Resent)" : "";

                string rdsOrderNo = result.RDS_ORDER_NO.Trim();
                string rdsId = request.RdsId?.Trim() ?? "";
                string rdsName = request.RdsName?.Trim() ?? "";
                string bmName = request.BmName?.Trim() ?? "";
                string asmName = request.AsmName?.Trim() ?? "";
                string soName = request.SoName?.Trim() ?? "";

                string rdsOrderNoHtml = WebUtility.HtmlEncode(rdsOrderNo);
                string rdsIdHtml = WebUtility.HtmlEncode(rdsId);
                string rdsNameHtml = WebUtility.HtmlEncode(rdsName);

                decimal totalQty = items.Sum(i => i.ActOrder);
                decimal totalValue = items.Sum(i => i.ActOrder * i.Rate);

                // ---------------- Remarks (optional) ----------------
                string remarks = request.HeaderRemarks?.Trim() ?? "";
                bool hasRemarks = remarks.Length > 0;

                // ---------------- Mail lists (valid, no duplicates) ----------------
                var depotMails = ParseMailIds(result.TO_EMAIL);
                var ccMails = ParseMailIds(result.CC_EMAIL);
                ccMails.ExceptWith(depotMails);             // don't CC someone already in To

                if (depotMails.Count == 0)
                    return $"Depot mail ID not found (RDS ID - {rdsId})";

                var sb = new StringBuilder();

                sb.Append("<html><body style='font-family:Arial; font-size:12px;'>");
                sb.Append("Dear Depot Team,<br><br>");

                // ---------- Body text ----------
                sb.Append($"A new order has been <b style='color:{statusColor};'>{statusText}</b> for RDS " +
                          $"<b>{rdsNameHtml}</b> (ID - {rdsIdHtml}). " +
                          $"Order number: <b>{rdsOrderNoHtml}</b>. " +
                          "Please find the order item details in the attached Excel file and process the dispatch accordingly.<br><br>");

                // ---------- Status banner ----------
                sb.Append($"<table cellpadding='8' cellspacing='0' style='border-collapse:collapse; margin-bottom:16px; " +
                          $"background-color:{statusBg}; border-left:5px solid {statusColor}; font-size:13px;'>");
                sb.Append($"<tr><td style='color:{statusColor}; font-size:16px; font-weight:bold;'>{statusIcon} RDS ORDER {statusText.ToUpper()}{resendTag.ToUpper()}</td></tr>");
                sb.Append($"<tr><td><b>Order No:</b> {rdsOrderNoHtml}</td></tr>");
                sb.Append($"<tr><td><b>{(isResend ? "Mail Re-sent On" : statusText + " On")}:</b> {orderDate}</td></tr>");
                sb.Append("</table>");

                // ---------- Remarks (only if provided) ----------
                if (hasRemarks)
                {
                    string remarksHtml = WebUtility.HtmlEncode(remarks)
                        .Replace("\r\n", "<br>")
                        .Replace("\n", "<br>");

                    sb.Append("<table cellpadding='8' cellspacing='0' style='border-collapse:collapse; margin-bottom:16px; " +
                              "background-color:#f1f5f9; border-left:5px solid #475569; font-size:13px; max-width:800px;'>");
                    sb.Append("<tr><td style='font-weight:bold; color:#334155;'>Remarks:</td></tr>");
                    sb.Append($"<tr><td style='color:#0f172a;'>{remarksHtml}</td></tr>");
                    sb.Append("</table>");
                }

                // ---------- Order summary table ----------
                var summary = new List<(string Label, string Value)>
        {
            ("Order No",       rdsOrderNo),
            ("RDS ID",         rdsId),
            ("RDS Name",       rdsName),
            ("BM",             bmName),
            ("ASM",            asmName),
            ("SO",             soName),
            ("No. of Items",   items.Count.ToString()),
            ("Total Order Qty", totalQty.ToString("0.##")),
            ("Total Order Value", totalValue.ToString("N2")),
            ("Total Volume",   result.TOTAL_VOLUME.ToString("0.###")),
            ("Vehicle",        result.VEHICLE_TYPE ?? "-"),
            ("Remittance Amt", request.RemittanceAmt.ToString("N2")),
            ("UPI No",         request.UpiNo ?? "-"),
            ("UPI Date",       request.UpiDate?.ToString("dd-MMM-yyyy") ?? "-")
        };

                if (request.CreditNoteAmt.HasValue)
                    summary.Add(("Credit Note Amt", request.CreditNoteAmt.Value.ToString("N2")));

                sb.Append("<b>Order Summary</b><br>");
                sb.Append("<table border='1' cellpadding='5' cellspacing='0' style='border-collapse:collapse; font-size:12px; margin-bottom:16px;'>");
                foreach (var (label, value) in summary)
                {
                    sb.Append($"<tr><th style='text-align:left; background-color:#facc15;'>{WebUtility.HtmlEncode(label)}</th>" +
                              $"<td>{WebUtility.HtmlEncode(value)}</td></tr>");
                }
                sb.Append($"<tr><th style='text-align:left; background-color:#facc15;'>Status</th>" +
                          $"<td style='background-color:{statusBg}; color:{statusColor}; font-weight:bold;'>{statusIcon} {statusText}</td></tr>");
                sb.Append("</table>");

                sb.Append("<p><b>Attachment:</b> Order item details (Excel).</p>");
                sb.Append("<p>Please find the below link:- </p>");
                sb.Append("<a href=https://analytics.biskfarm.com target=\"_blank\" style=\"background-color: #007BFF; color: white; border: none; padding: 12px 24px; font-size: 16px; border-radius: 8px; text-decoration:none;\">Click Here</a>");
                sb.Append("<br /><br />");
                sb.Append("<span style='color:red; background-color:yellow;width:50%;font-weight:bold;'><b>N.B: This is a system generated mail, Please do not reply.</b></span>");
                sb.Append("</body></html>");

                using var mail = new MailMessage();

                // ---------------- Recipients ----------------
                // Live: To = Depot, CC = ASM + SO
                foreach (var m in depotMails) mail.To.Add(m);
                foreach (var m in ccMails) mail.CC.Add(m);

                // Testing recipients
                //mail.To.Add(new MailAddress("saikat.mondal@biskfarm.com"));
                //mail.CC.Add(new MailAddress("imman.bhattacharya@biskfarm.com"));

                mail.From = new MailAddress(_smtpSettings.SenderEmail,
                    $"RDS ORDER || {statusText.ToUpper()}", Encoding.UTF8);

                mail.Subject = $"RDS Order {statusText}{resendTag} - {rdsName} (RDS ID - {rdsId}) || Order No - {rdsOrderNo}";

                mail.Body = sb.ToString();
                mail.BodyEncoding = Encoding.UTF8;
                mail.SubjectEncoding = Encoding.UTF8;
                mail.IsBodyHtml = true;
                mail.Priority = MailPriority.Normal;

                // ---------------- Excel attachment ----------------
                // Same layout as the old Purnam "RDS_Order_Report_<rds>_<yyyyMMdd>_<hhmmsstt>" file
                using var excelStream = BuildRdsOrderExcel(request, result);
                string fileName = $"RDS_Order_Report_{SafeFileName(rdsId)}_{DateTime.Now.ToString("yyyyMMdd_hhmmsstt", CultureInfo.InvariantCulture)}.xlsx";
                mail.Attachments.Add(new Attachment(excelStream, fileName,
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"));

                using var client = new SmtpClient(_smtpSettings.Host, _smtpSettings.Port)
                {
                    UseDefaultCredentials = false,
                    Credentials = new NetworkCredential(_smtpSettings.Username, _smtpSettings.Password),
                    EnableSsl = _smtpSettings.EnableSsl,
                    DeliveryMethod = SmtpDeliveryMethod.Network,
                    Timeout = 100000
                };

                await client.SendMailAsync(mail);
                retValue = "OK";
            }
            catch (Exception ex)
            {
                _commonRepository.addSysLog(new SST2_sysLog()
                {
                    Message = ex.Message,
                    StackTrace = ex.StackTrace
                });
                retValue = ex.Message;
            }

            return retValue;
        }

        private static MemoryStream BuildRdsOrderExcel(RdsOrderSaveRequest request, RdsOrderSubmitResult result)
        {
            var inv = CultureInfo.InvariantCulture;
            var blue = XLColor.FromHtml("#ADD8E6");
            const int lastCol = 19;                                   // A..S

            using var wb = new XLWorkbook();
            var ws = wb.Worksheets.Add("Sheet1");
            ws.Style.Font.FontName = "Calibri";
            ws.Style.Font.FontSize = 11;

            // ---------- Column widths (same as original) ----------
            double[] widths = { 5, 30, 50, 8, 8, 9, 9, 7, 9, 8.86, 9, 8, 15, 10, 10, 10, 11, 20, 20 };
            for (int c = 1; c <= lastCol; c++)
                ws.Column(c).Width = widths[c - 1];

            // ---------- Row 1 : column letters ----------
            for (int c = 1; c <= lastCol; c++)
            {
                var cell = ws.Cell(1, c);
                cell.Value = ((char)('A' + c - 1)).ToString();
                cell.Style.Font.Bold = true;
                cell.Style.Alignment.Horizontal = XLAlignmentHorizontalValues.Center;
                cell.Style.Alignment.Vertical = XLAlignmentVerticalValues.Top;
            }

            // ---------- Row 2 : title ----------
            BoldText(ws.Cell("F2"), "RDS ORDER (PURNAM)  ( VERSION 8.1 DTD. 09/09/2016 )");

            // ---------- Rows 4-8 : header block ----------
            static string WithId(string? name, string? id) =>
                string.IsNullOrWhiteSpace(id) ? (name ?? "") : $"{name} - {id}";

            BoldText(ws.Cell("B4"), "BM NAME :" + WithId(request.BmName, request.BmId));
            BoldText(ws.Cell("K4"), "YEAR-MONTH :" + (result.YEAR_MONTH ?? $"{DateTime.Now.Year}-{DateTime.Now.Month}"));

            BoldText(ws.Cell("B5"), "ASM NAME :" + WithId(request.AsmName, result.ASM_ID));
            BoldText(ws.Cell("K5"), "DATE OF GENERATION : " + DateTime.Now.ToString("dd-MMM-yyyy", inv));
            BoldText(ws.Cell("R5"), "UTR NO : " + (request.UpiNo ?? ""));

            BoldText(ws.Cell("B6"), "SO NAME :" + WithId(request.SoName, result.SO_ID));
            BoldText(ws.Cell("R6"), "UTR Date : " + (request.UpiDate?.ToString("dd/MMM/yyyy", inv) ?? ""));

            BoldText(ws.Cell("B7"), "RDS NAME :" + (request.RdsName ?? ""));
            BoldText(ws.Cell("K7"), $"Remittance Amount : {request.RemittanceAmt.ToString("0.##", inv)} Rs.");
            BoldText(ws.Cell("R7"), "Vehicle Type : " + (result.VEHICLE_TYPE ?? ""));

            BoldText(ws.Cell("B8"), "Order No : ");
            BoldText(ws.Cell("C8"), result.RDS_ORDER_NO);
            BoldText(ws.Cell("R8"), "Remarks : " + (request.HeaderRemarks ?? ""));

            // ---------- Row 9 : column headers ----------
            string normDays = string.IsNullOrWhiteSpace(request.NormDays) ? "" : request.NormDays.Trim();
            string[] headers =
            {
        "Sl No", "ITEM CODE", "Item Description", "Packing", "MRP", "RDS Rate",
        "Volume (In Cb Mtr.)", "LM Primary Sale", "CM Primary Sale Till Date",
        $"Norms ({normDays} Days) on LM Sale ", "Closing Stock as on", "Requirement",
        "Order", "Remarks", "CM Sales Plan", "Balance To Match CM Sales Plan", "",
        "Order Number", "Adjustment"
    };
            for (int c = 1; c <= lastCol; c++)
            {
                var cell = ws.Cell(9, c);
                cell.Value = headers[c - 1];
                if (c == 1) continue;                                  // A9 plain (as original)
                if (c == 15) { cell.Style.Alignment.WrapText = true; continue; }   // O9 plain + wrap (as original)
                cell.Style.Font.Bold = true;
                cell.Style.Alignment.Horizontal = XLAlignmentHorizontalValues.Center;
                cell.Style.Alignment.Vertical = XLAlignmentVerticalValues.Top;
                if (c >= 7) cell.Style.Alignment.WrapText = true;
            }

            // ---------- Row 10 : blank first row (ranges start here, as original) ----------
            const int firstDataRow = 10;
            StyleBodyRow(ws, firstDataRow, blue);
            SetRowFormulas(ws, firstDataRow);
            ws.Cell(firstDataRow, 1).Style.Font.Bold = true;
            ws.Cell(firstDataRow, 15).Style.Font.Bold = true;

            // ---------- Items grouped by Sub-category (screen order kept) ----------
            static string Label(string? v) => string.IsNullOrWhiteSpace(v) ? "OTHERS" : v.Trim();

            var items = result.Items.OrderBy(i => i.SEQ_NO).ToList();
            var subCats = items.Select(i => Label(i.ITEM_SUB_CAT)).Distinct().ToList();

            string[] sumCols = { "H", "I", "J", "K", "M", "O" };       // L, P, Q are row formulas

            int row = firstDataRow + 1;
            int sl = 1;
            bool firstBlock = true;
            var allSubTotalRows = new List<int>();

            foreach (var sub in subCats)
            {
                int start = firstBlock ? firstDataRow : row;           // first block includes blank row 10
                firstBlock = false;

                foreach (var i in items.Where(x => Label(x.ITEM_SUB_CAT) == sub))
                {
                    StyleBodyRow(ws, row, blue);

                    ws.Cell(row, 1).Value = sl++;
                    ws.Cell(row, 2).Value = i.ITEM_CODE;
                    ws.Cell(row, 3).Value = i.ITEM_DESC ?? "";
                    ws.Cell(row, 4).Value = i.PACK ?? "";
                    ws.Cell(row, 5).Value = i.MRP.ToString("0.##", inv);      // text, as original
                    ws.Cell(row, 6).Value = i.RATE;
                    ws.Cell(row, 7).Value = i.VOLUME;
                    ws.Cell(row, 8).Value = i.LM_SALE;
                    ws.Cell(row, 9).Value = i.CM_SALE;
                    ws.Cell(row, 10).Value = i.NORMS;
                    ws.Cell(row, 11).Value = i.CLOSING_STOCK;
                    ws.Cell(row, 13).Value = i.ACT_ORDER;
                    ws.Cell(row, 14).Value = i.REMARKS ?? "";
                    ws.Cell(row, 15).Value = i.BM_PLAN;
                    ws.Cell(row, 18).Value = result.RDS_ORDER_NO;
                    ws.Cell(row, 19).Value = i.ADJUSTED ? "Yes" : "No";
                    SetRowFormulas(ws, row);
                    row++;
                }

                int end = row - 1;

                // Sub-category total row (e.g. SEMI SWEET)
                StyleBodyRow(ws, row, blue);
                ws.Cell(row, 3).Value = sub;
                foreach (var col in sumCols)
                    ws.Cell($"{col}{row}").FormulaA1 = $"SUM({col}{start}:{col}{end})";
                SetRowFormulas(ws, row);
                BoldTotals(ws, row, includeRemarksCol: true);

                allSubTotalRows.Add(row);
                row++;
            }

            // ---------- Total CBB ----------
            int cbbRow = row;
            StyleBodyRow(ws, cbbRow, blue);
            ws.Cell(cbbRow, 3).Value = "Total CBB";
            foreach (var col in sumCols)
                ws.Cell($"{col}{cbbRow}").FormulaA1 = string.Join("+", allSubTotalRows.Select(r => $"{col}{r}"));
            SetRowFormulas(ws, cbbRow);
            BoldTotals(ws, cbbRow, includeRemarksCol: false);

            int lastBodyRow = cbbRow - 1;   // total rows have blank F/G, so they add 0 to SUMPRODUCT

            // ---------- Total Value (qty x RDS Rate) ----------
            int valueRow = cbbRow + 1;
            BoldText(ws.Cell(valueRow, 3), "Total Value");
            foreach (var col in new[] { "H", "I", "J", "K", "L", "M", "O", "P", "Q" })
            {
                var cell = ws.Cell($"{col}{valueRow}");
                cell.FormulaA1 = $"ROUND(SUMPRODUCT({col}{firstDataRow}:{col}{lastBodyRow},$F${firstDataRow}:$F${lastBodyRow}),0)";
                CenterTopBold(cell);
            }

            // ---------- Total Volume (order x volume) ----------
            int volRow = valueRow + 1;
            BoldText(ws.Cell(volRow, 3), "Total Volume ( In Cubic Metre)");
            var volCell = ws.Cell($"M{volRow}");
            volCell.FormulaA1 = $"ROUND(SUMPRODUCT(M{firstDataRow}:M{lastBodyRow},$G${firstDataRow}:$G${lastBodyRow}),0)";
            CenterTopBold(volCell);

            // ---------- Freeze panes at C10 + protect sheet (Order / Remarks / Adjustment editable) ----------
            ws.SheetView.Freeze(9, 2);
            ws.Protect();

            var stream = new MemoryStream();
            wb.SaveAs(stream);
            stream.Position = 0;
            return stream;     // caller disposes (after mail is sent)
        }

        // ---- Excel style helpers ----

        private static void BoldText(IXLCell cell, string text)
        {
            cell.Value = text;
            cell.Style.Font.Bold = true;
        }

        private static void CenterTopBold(IXLCell cell)
        {
            cell.Style.Font.Bold = true;
            cell.Style.Alignment.Horizontal = XLAlignmentHorizontalValues.Center;
            cell.Style.Alignment.Vertical = XLAlignmentVerticalValues.Top;
        }

        /// Body row look: A, D..Q, S centred; O, P, Q light blue; M, N, S unlocked.
        private static void StyleBodyRow(IXLWorksheet ws, int row, XLColor blue)
        {
            foreach (int c in new[] { 1, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 19 })
            {
                ws.Cell(row, c).Style.Alignment.Horizontal = XLAlignmentHorizontalValues.Center;
                ws.Cell(row, c).Style.Alignment.Vertical = XLAlignmentVerticalValues.Center;
            }

            ws.Range(row, 15, row, 17).Style.Fill.BackgroundColor = blue;          // O, P, Q

            ws.Cell(row, 13).Style.Protection.Locked = false;                       // M Order
            ws.Cell(row, 14).Style.Protection.Locked = false;                       // N Remarks
            ws.Cell(row, 19).Style.Protection.Locked = false;                       // S Adjustment
        }

        /// L = Requirement (Norms - Closing), P = CM plan - CM sale, Q = LM sale - CM sale
        private static void SetRowFormulas(IXLWorksheet ws, int row)
        {
            ws.Cell($"L{row}").FormulaA1 = $"J{row}-K{row}";
            ws.Cell($"P{row}").FormulaA1 = $"O{row}-I{row}";
            ws.Cell($"Q{row}").FormulaA1 = $"H{row}-I{row}";
        }

        /// Total rows: C and H..Q bold (N only on sub-category rows, as original)
        private static void BoldTotals(IXLWorksheet ws, int row, bool includeRemarksCol)
        {
            ws.Cell(row, 3).Style.Font.Bold = true;
            for (int c = 8; c <= 17; c++)
            {
                if (c == 14 && !includeRemarksCol) continue;
                ws.Cell(row, c).Style.Font.Bold = true;
            }
        }
        //RDS ORDER ENTRY SEND

    }
}
