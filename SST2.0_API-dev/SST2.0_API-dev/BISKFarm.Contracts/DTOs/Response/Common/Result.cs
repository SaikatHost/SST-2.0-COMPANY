using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Response.Common
{
    public class ResultWithData<T>
    {
        public T? Data { get; set; }
        public List<T>? List { get; set; }
        public bool IsValid { get; set; }
        public string? SuccessMsg { get; set; }
        public string? ErrorMsg { get; set; }
        public string? StackTrace { get; set; }
        public object? LastCallData { get; set; }
    }

    public class ResultWithoutData
    {
        public bool IsValid { get; set; }
        public string? SuccessMsg { get; set; }
        public string? ErrorMsg { get; set; }
        public int StatusCode { get; set; }
        public string? StackTrace { get; set; }
    }
    public class ResponseEntityModel
    {
        public bool IsValid { get; set; } = false;
        public string? SuccessMsg { get; set; }
        public string? ErrorMsg { get; set; }
        public string? StackTrace { get; set; }
        public object? LastCallData { get; set; }
        public object? LastCallSecondData { get; set; }
        public object? LastCallThirdData { get; set; }
    }
}
