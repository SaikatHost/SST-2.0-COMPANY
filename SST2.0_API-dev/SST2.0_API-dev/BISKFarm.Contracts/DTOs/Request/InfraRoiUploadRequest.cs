using Microsoft.AspNetCore.Http;
using System.Data;

namespace BISKFarm.Contracts.DTOs.Request
{
    public class InfraRoiUploadRequest
    {
        public IFormFile? ExcelFile { get; set; }
        public string? MonthNo { get; set; }
        public string? Year_No { get; set; }
        public string? USER_CODE { get; set; }
        public string? USERTYPE { get; set; }
    }
    public record ParseResult(int StatusCode, string Message, DataTable? Data)
    {
        public bool IsValid => Data is not null;

        // Plain ints so this class library doesn't need the ASP.NET Core framework reference.
        public static ParseResult Ok(DataTable dt) => new(200, string.Empty, dt);
        public static ParseResult Bad(string message) => new(400, message, null);
        public static ParseResult Error(string message) => new(500, message, null);
    }
}
