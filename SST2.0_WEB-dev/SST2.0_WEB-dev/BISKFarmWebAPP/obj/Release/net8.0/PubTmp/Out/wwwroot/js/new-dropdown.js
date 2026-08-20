
$(document).ready(function () {
    $(".new-dropdown-btn").click(function () {
        $(this).closest('.new-dropdown').find(".new-dropdown-content").toggle();
    });

    $(".new-dropdown-content a").click(function (e) {
        e.preventDefault();
        let value = $(this).data("value");
        $(this).closest('.new-dropdown').find(".new-dropdown-content").hide()
        //   $(this).closest('.new-dropdown').find('.new-selected-text').html(value);
    });

    // Close dropdown if clicked outside
    $(document).click(function (e) {
        if (!$(e.target).closest(".new-dropdown").length) {
            $(".new-dropdown-content").hide();
        }
    });
});
