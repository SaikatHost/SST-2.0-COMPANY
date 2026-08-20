using Microsoft.AspNetCore.Mvc;

namespace BISKFarmWebAPP.Controllers
{
    public class FeaturePageController : Controller
    {
        public IActionResult Index()
        {
            return View();
        }
    }
}
