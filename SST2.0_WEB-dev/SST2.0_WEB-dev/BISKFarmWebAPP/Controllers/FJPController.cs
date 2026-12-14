using Microsoft.AspNetCore.Mvc;

namespace BISKFarmWebAPP.Controllers
{
    public class FJPController : Controller
    {
        public IActionResult FJPEntry()
        {
            return View();
        }
        public IActionResult MiscellaneousEntry()
        {
            return View();
        }
        public IActionResult TRReport()
        {
            return View();
        }
    }
}
