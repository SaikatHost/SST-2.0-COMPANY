using Microsoft.AspNetCore.Mvc;

namespace BISKFarmWebAPP.Controllers
{
    public class ScoreController : Controller
    {
        
        public IActionResult Index()
        {
            return View();
        }
        public IActionResult Create()
        {
            return View();
        }
        public IActionResult Edit()
        {
            return View();
        }
        public IActionResult Card(string positionCode)
        {
            TempData["positionCode"] = positionCode;
            return View();
        }
        public IActionResult ViewScoreCard(long matrixId,long scoreUserId, string positionCode)
        {
            return View();
        }
        public IActionResult Attribute()
        {
            return View();
        }
        public IActionResult Segment()
        {
            return View();
        }
    }
}
