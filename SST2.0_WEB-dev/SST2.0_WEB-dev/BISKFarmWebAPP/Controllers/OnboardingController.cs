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
        public IActionResult DraftUpdate()
        {
            return View();
        }
        public IActionResult DsOnboardingCreate()
        {
            return View();
        }
        public IActionResult ISR_SIOnboardingCreate()
        {
            return View();
        }
        public IActionResult DsApproveUnapprovedMis()
        {
            return View();
        }
        public IActionResult DsApproveUnapprovedMDM()
        {
            return View();
        }

        public IActionResult IsrSiApproveUnapprovedMIS()
        {
            return View();
        }
        public IActionResult IsrSiApproveUnapprovedMDM()
        {
            return View();
        }

        public IActionResult IsrSiRouteRequest()
        {
            return View();
        }
    }
}
