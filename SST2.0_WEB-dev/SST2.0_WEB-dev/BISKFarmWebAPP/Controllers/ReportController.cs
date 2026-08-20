using Microsoft.AspNetCore.Mvc;

namespace BISKFarmWebAPP.Controllers
{
    public class ReportController : Controller
    {
        public IActionResult Index(string ReportType , string ReportTitle)
        {
            TempData["ReportType"] = ReportType;
            TempData["ReportTitle"] = ReportTitle;
            return View();
        }
        public IActionResult ReportPanel(string ReportType, string ReportTitle)
        {
            TempData["ReportType"] = ReportType;
            TempData["ReportTitle"] = ReportTitle;
            return View();
        }
        public IActionResult MasterPanel(string ReportType, string ReportTitle)
        {
            TempData["ReportType"] = ReportType;
            TempData["ReportTitle"] = ReportTitle;
            return View();
        }
    }
}
