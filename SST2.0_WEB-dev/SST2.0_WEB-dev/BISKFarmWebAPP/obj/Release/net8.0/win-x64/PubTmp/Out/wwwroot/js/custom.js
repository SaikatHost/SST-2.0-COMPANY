// Sidebar Collapse
$(document).on('click', '.sidebar-toggle', function() {
    $('.app-container.new-look').toggleClass('sidebar-collapsed');
    $(this).toggleClass('active');
});
// Section Collapse
$(document).on('click', '.section-custom .btn-collapse', function() {
    const section = $(this).closest('.section-custom');
    $(this).addClass('active');
    $(this).html('<i class="fas fa-chevron-down"></i><span>Expand</span>');
    const body = section.find('.section-custom-body');
    body.slideUp();
});
$(document).on('click', '.section-custom .btn-collapse.active', function() {
    const section = $(this).closest('.section-custom');
    $(this).removeClass('active');
    $(this).html('<i class="fas fa-chevron-up"></i><span>Collapse</span>');
    const body = section.find('.section-custom-body');
    body.slideDown();
});

// Pagination
$(document).on('click', '.pagination-custom .page-btn', function() {
    
    $(this).removeClass('btn-outline');
    $(this).addClass('btn-primary');
    $(this).siblings().removeClass('btn-primary');
    $(this).siblings().addClass('btn-outline');
});
$(document).on('click', '.pagination-custom .page-next', function() {
    const pagiinationParent = $(this).closest('.pagination-custom');
    const pageBtn = pagiinationParent.find('.page-btn');
    const activeBtn = pagiinationParent.find('.btn-primary');
    const nextBtn = pagiinationParent.find('.page-next');
    const prevBtn = pagiinationParent.find('.page-prev');
    if(activeBtn.nextAll('.page-btn').length > 0) {
        activeBtn.removeClass('btn-primary');
        activeBtn.addClass('btn-outline');
        activeBtn.next().removeClass('btn-outline');
        activeBtn.next().addClass('btn-primary');
    }
    
    
});
$('.pagination-custom .page-prev').on('click', function() {
    const pagiinationParent = $(this).closest('.pagination-custom');
    const pageBtn = pagiinationParent.find('.page-btn');
    const activeBtn = pagiinationParent.find('.btn-primary');
    const nextBtn = pagiinationParent.find('.page-next');
    const prevBtn = pagiinationParent.find('.page-prev');
    if(activeBtn.prevAll('.page-btn').length > 0) {
        activeBtn.removeClass('btn-primary');
        activeBtn.addClass('btn-outline');
        activeBtn.prev().removeClass('btn-outline');
        activeBtn.prev().addClass('btn-primary');
    }
    
});

