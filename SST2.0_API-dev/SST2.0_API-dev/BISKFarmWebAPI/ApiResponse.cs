namespace BISKFarm.WebApi
{
    internal class ApiResponse
    {
        public bool IsValid { get; set; }
        public string? ErrorMsg { get; set; }
        public int StatusCode { get; set; }
        public object? StackTrace { get; set; }
    }
}