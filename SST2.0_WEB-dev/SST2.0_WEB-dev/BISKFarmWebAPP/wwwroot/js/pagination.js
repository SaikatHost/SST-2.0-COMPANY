$(document).ready(function () {
    function updatePaginationState(currentIndex) {
      const totalPages = $(".page-num").length;
  
      // Update active class
      $(".page-num").removeClass("active");
      $(".page-num").eq(currentIndex).addClass("active");
  
      // Enable/Disable Prev and Next
      $(".prev-btn").prop("disabled", currentIndex === 0);
      $(".next-btn").prop("disabled", currentIndex === totalPages - 1);
    }
  
    // Click on page number
    $(".page-num").on("click", function () {
      const index = $(this).index(".page-num");
      updatePaginationState(index);
    });
  
    // Click on Next
    $(".next-btn").on("click", function () {
      const currentIndex = $(".page-num.active").index(".page-num");
      const totalPages = $(".page-num").length;
      if (currentIndex < totalPages - 1) {
        updatePaginationState(currentIndex + 1);
      }
    });
  
    // Click on Prev
    $(".prev-btn").on("click", function () {
      const currentIndex = $(".page-num.active").index(".page-num");
      if (currentIndex > 0) {
        updatePaginationState(currentIndex - 1);
      }
    });
  });
  