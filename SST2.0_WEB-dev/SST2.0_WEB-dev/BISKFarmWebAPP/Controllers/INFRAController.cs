using Microsoft.AspNetCore.Mvc;

namespace BISKFarmWebAPP.Controllers
{
    public class INFRAController : Controller
    {
        public IActionResult Index()
        {
            return View();
        }


        public IActionResult MasterData(){
            return View();
        }
    }
}
