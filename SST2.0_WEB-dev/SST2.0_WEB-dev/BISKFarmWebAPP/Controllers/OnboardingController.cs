using Microsoft.AspNetCore.Mvc;

namespace BISKFarmWebAPP.Controllers
{
    public class OnboardingController : Controller
    {
        public IActionResult Index()
        {
            return View();
        }
        public IActionResult OnboardingCreate()
        {
            return View();
        }
        public IActionResult RDSBusinessProposal()
        {
            return View();
        }

        public IActionResult Draft()
        {
            return View();
        }

        public IActionResult DraftEdit()
        {
            return View();
        }

        public IActionResult DsOnboardingCreate()
        {
            return View();
        }
    }
}
