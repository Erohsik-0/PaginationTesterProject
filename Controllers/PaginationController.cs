using Microsoft.AspNetCore.Mvc;
using PaginationApplication.Models;
using PaginationApplication.Service;

namespace PaginationApplication.Controllers
{
    public class PaginationController : Controller
    {

        private readonly IEventService _eventService;

        public PaginationController(IEventService eventService)
        {
            _eventService = eventService;
        }

        // GET: Event/Index
        public IActionResult Index()
        {
            var events = _eventService.GetAllEvents();
            return View(events);
        }

        // API endpoint for AJAX requests
        [HttpGet]
        public JsonResult GetEvents(string searchTerm = "", int page = 0, int chunkSize = 3)
        {
            var events = _eventService.GetEvents(searchTerm, page, chunkSize);
            return Json(new
            {
                events = events,
                totalCount = _eventService.GetEventsCount(searchTerm),
                success = true
            });
        }

        // API endpoint for filtered events
        [HttpPost]
        public JsonResult FilterEvents([FromBody] EventFilterRequest request)
        {
            var filteredEvents = _eventService.FilterEvents(request);
            return Json(new
            {
                events = filteredEvents,
                totalCount = filteredEvents.Count(),
                success = true
            });
        }
    }
}
